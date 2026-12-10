/*
  Logika Workera za chatbot i obrazac za upit, neovisna o pravim servisima (vidi adapteri.mjs).

  POST /api/chat  { poruke: [{ uloga: 'posjetitelj'|'asistent', tekst }], jezik?: 'hr'|'en'|'de' }
    -> 200 { odgovor, prijedlogUpita?, preostaloPoruka }
    -> 200 { ograniceno: 'razgovor'|'dnevno'|'mjesecni-limit', odgovor }   (poruka s telefonom)
    -> 400 neispravan zahtjev, 403 nedopušten izvor, 503 model nedostupan (poruka s telefonom)
  POST /api/upit  JSON ili obrazac (FormData iz Obrazac.astro)
    -> 200 { ok: true } | 400 { greske: { polje: poruka } } | 403 Turnstile | 502 slanje nije uspjelo

  Privatnost (odluke 30. 11. 2026., docs/napomene-za-kasnije.md):
  - razgovori se ne spremaju; sprema se samo hash IP adrese (dnevni brojač, rok 24 h) i brojevi
    za statistiku (razgovori, upiti po izvoru) bez sadržaja;
  - upit se samo prosljeđuje e-poštom (vlasniku i potvrda gostu) i ne sprema se.
  Ograničenja: 15 poruka po razgovoru (meko, klijent šalje povijest), dnevno po IP adresi (meko:
  zajednička mreža i VPN), mjesečni limit troška (pravi limit je i kod pružatelja).
*/
import { sastaviPrompt, glavniTelefon } from '../../prompt/sastavi-prompt.mjs';

export const ZADANE_POSTAVKE = {
  dopusteniIzvori: ['http://localhost:4321', 'http://localhost:4323'],
  primateljUpita: 'info@buncic.hr',
  maxPorukaPoRazgovoru: 15,
  maxZnakovaPoruke: 1000,
  // Gornja granica duljine povijesti (15 pitanja + 15 odgovora + zalihost), da 16. poruka dobije poruku o limitu, a ne grešku
  maxStavkiPovijesti: 40,
  // Uključuje i razmišljanje modela (Haiku 5.5 ga ne može potpuno isključiti); 400 je rezalo odgovore usred rečenice (9. 12. 2026.)
  maxIzlaznihTokena: 800,
  // Meka zaštita; broj nije odlučen (prijedlog, vidi pregled koraka 4)
  dnevnoPoIp: 60,
  mjesecniLimitEUR: 20,
  // USD za 1 EUR. 1 je oprezno (limit u USD tada je niži od 20 EUR); postaviti stvarni tečaj pri aktivaciji
  usdZaEur: 1,
  // Bot se gasi malo prije limita, jer se trošak zna tek nakon odgovora
  pragLimita: 0.95,
  // USD po 1M tokena. NEPROVJERENO: postaviti prema službenoj stranici pružatelja pri odabiru modela
  cijene: { ulaz: 0, izlaz: 0, cacheCitanje: 0, cacheZapis: 0 },
};

const VRSTE_UPITA = ['dogadjaj', 'smjestaj', 'opci', 'vjencanje', 'proslava', 'catering', 'restoran'];
const JEZICI = ['hr', 'en', 'de'];

// NACRT tekstova (konačni tekstovi u koraku 6)
const PORUKE = {
  razgovor: {
    hr: (t) => `Ovaj razgovor je dosegao najveći broj poruka. Za nastavak nas nazovite na ${t} ili pošaljite upit.`,
    en: (t) => `This conversation has reached its message limit. Please call us at ${t} or send an inquiry.`,
    de: (t) => `Dieses Gespräch hat die maximale Anzahl an Nachrichten erreicht. Rufen Sie uns an unter ${t} oder senden Sie eine Anfrage.`,
  },
  dnevno: {
    hr: (t) => `Asistent je danas odgovorio na mnogo poruka s ove mreže. Nazovite nas na ${t} ili pošaljite upit.`,
    en: (t) => `The assistant has answered many messages from this network today. Please call us at ${t} or send an inquiry.`,
    de: (t) => `Der Assistent hat heute viele Nachrichten aus diesem Netzwerk beantwortet. Rufen Sie uns an unter ${t} oder senden Sie eine Anfrage.`,
  },
  limit: {
    hr: (t) => `Asistent trenutačno nije dostupan. Nazovite nas na ${t} ili pošaljite upit, rado ćemo vam pomoći.`,
    en: (t) => `The assistant is currently unavailable. Please call us at ${t} or send an inquiry.`,
    de: (t) => `Der Assistent ist derzeit nicht verfügbar. Rufen Sie uns an unter ${t} oder senden Sie eine Anfrage.`,
  },
  // Model nije dao tekst: ne nagađa se, nego se upućuje na čovjeka
  nemaPodatka: {
    hr: (t) => `Za to nemam potvrđen podatak. Nazovite nas na ${t} ili pošaljite upit.`,
    en: (t) => `I do not have confirmed information on that. Please call us at ${t} or send an inquiry.`,
    de: (t) => `Dazu habe ich keine bestätigte Information. Rufen Sie uns an unter ${t} oder senden Sie eine Anfrage.`,
  },
  upitSpreman: {
    hr: () => 'Upit je spreman. Pregledajte ga i pošaljite gumbom ispod razgovora.',
    en: () => 'Your inquiry is ready. Please review it and send it using the button below the conversation.',
    de: () => 'Ihre Anfrage ist bereit. Bitte prüfen Sie sie und senden Sie sie mit der Schaltfläche unter dem Gespräch.',
  },
};

const json = (podaci, status = 200, zaglavlja = {}) =>
  new Response(JSON.stringify(podaci), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...zaglavlja } });

/** SHA-256 hash IP adrese s dnevnom solju; sirova IP adresa se nigdje ne sprema */
export async function hashIp(ip, dan, sol) {
  const bajtovi = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${ip}|${dan}|${sol}`));
  return [...new Uint8Array(bajtovi)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Izdvaja blok <upit>{...}</upit> iz odgovora modela (posjetitelj ga ne vidi) */
export function izdvojiUpit(tekst) {
  const m = tekst.match(/<upit>([\s\S]*?)<\/upit>/);
  if (!m) return { odgovor: tekst.trim(), prijedlogUpita: null };
  const odgovor = tekst.replace(m[0], '').trim();
  try {
    const sirovo = JSON.parse(m[1]);
    const polja = ['vrsta', 'ime', 'email', 'mobitel', 'datum', 'gosti', 'lokacija', 'poruka'];
    const prijedlogUpita = Object.fromEntries(polja.map((p) => [p, String(sirovo[p] ?? '').slice(0, 2000)]));
    return { odgovor, prijedlogUpita };
  } catch {
    return { odgovor, prijedlogUpita: null };
  }
}

/**
 * Rezerva uz pravilo u promptu: widget prikazuje običan tekst, pa se uklanjaju oznake markdowna
 * (** i __, # na početku retka; "* " i "+ " na početku retka postaju "- "). Ostali znakovi ostaju.
 * Poziva se nakon izdvojiUpit, pa blok <upit> nije zahvaćen.
 */
export const ocistiMarkdown = (tekst) =>
  tekst
    .replace(/\*\*|__/g, '')
    .replace(/^[ \t]*#{1,6}[ \t]+/gm, '')
    .replace(/^([ \t]*)[*+][ \t]+/gm, '$1- ');

/** Provjera polja upita; vraća { podaci, greske } */
export function provjeriUpit(ulaz) {
  const v = (k) => String(ulaz[k] ?? '').trim();
  const podaci = {
    vrsta: v('vrsta-upita') || v('vrsta') || 'opci',
    ime: v('ime'),
    email: v('email'),
    mobitel: v('mobitel'),
    poruka: v('poruka') || v('napomena'),
    prigoda: v('prigoda'),
    datum: v('datum'),
    gosti: v('gosti'),
    lokacija: v('lokacija'),
    dolazak: v('dolazak'),
    odlazak: v('odlazak'),
    osobe: v('osobe'),
    sobe: v('sobe'),
    izvor: v('izvor') === 'chatbot' ? 'chatbot' : 'obrazac',
    jezik: JEZICI.includes(v('jezik')) ? v('jezik') : 'hr',
  };
  const greske = {};
  if (!VRSTE_UPITA.includes(podaci.vrsta)) greske.vrsta = 'Nepoznata vrsta upita.';
  if (podaci.ime.length < 2 || podaci.ime.length > 100) greske.ime = 'Upišite ime i prezime.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(podaci.email) || podaci.email.length > 200) greske.email = 'Upišite ispravnu adresu e-pošte.';
  const znamenke = podaci.mobitel.replace(/[\s()/.-]/g, '').replace(/^\+/, '');
  if (!/^\d{6,15}$/.test(znamenke)) greske.mobitel = 'Upišite ispravan broj mobitela.';
  if (!['on', 'true', '1', 'da'].includes(v('privola').toLowerCase())) greske.privola = 'Potrebna je privola za obradu podataka.';
  for (const [k, vr] of Object.entries(podaci)) if (vr.length > 2000) greske[k] = 'Tekst je predug.';
  return { podaci, greske };
}

/** Tekst e-pošte vlasniku (struktura upita; bez razgovora) */
function eposteUpita(podaci, primatelj) {
  const oznake = { ime: 'Ime i prezime', email: 'E-pošta', mobitel: 'Mobitel', prigoda: 'Prigoda', datum: 'Datum', gosti: 'Broj gostiju', lokacija: 'Lokacija', dolazak: 'Dolazak', odlazak: 'Odlazak', osobe: 'Broj osoba', sobe: 'Broj soba', poruka: 'Poruka' };
  const redovi = Object.entries(oznake).filter(([k]) => podaci[k]).map(([k, o]) => `${o}: ${podaci[k]}`);
  return [
    {
      prima: primatelj,
      odgovorNa: podaci.email,
      predmet: `Novi upit (${podaci.vrsta}, ${podaci.izvor === 'chatbot' ? 'chatbot' : 'obrazac'}): ${podaci.ime}`,
      tekst: `${redovi.join('\n')}\n\nIzvor: ${podaci.izvor}; jezik: ${podaci.jezik}.`,
    },
    // NACRT potvrde gostu (konačni tekst u koraku 6)
    {
      prima: podaci.email,
      odgovorNa: primatelj,
      predmet: { hr: 'Primili smo vaš upit', en: 'We have received your inquiry', de: 'Wir haben Ihre Anfrage erhalten' }[podaci.jezik],
      tekst: {
        hr: `Poštovani/a ${podaci.ime},\n\nprimili smo vaš upit i javit ćemo vam se uskoro. Ovo je automatska poruka; upit nije rezervacija.\n\nObitelj Bunčić`,
        en: `Dear ${podaci.ime},\n\nwe have received your inquiry and will get back to you soon. This is an automatic message; an inquiry is not a reservation.\n\nObitelj Bunčić`,
        de: `Sehr geehrte/r ${podaci.ime},\n\nwir haben Ihre Anfrage erhalten und melden uns bald. Dies ist eine automatische Nachricht; eine Anfrage ist keine Reservierung.\n\nObitelj Bunčić`,
      }[podaci.jezik],
    },
  ];
}

/**
 * @param {object} o
 * @param {object} o.znanje baza znanja (izgradi-znanje.mjs)
 * @param {string} o.predlozak sistemski prompt (sistemski-prompt.md)
 * @param {object} o.model, o.eposta, o.turnstile, o.pohrana adapteri
 * @param {object} [o.postavke] nadjačava ZADANE_POSTAVKE
 * @param {string} o.solIp tajna za hash IP adrese
 * @param {() => Date} [o.sada]
 */
export function napraviAplikaciju({ znanje, predlozak, model, eposta, turnstile, pohrana, postavke = {}, solIp, sada = () => new Date() }) {
  const p = { ...ZADANE_POSTAVKE, ...postavke, cijene: { ...ZADANE_POSTAVKE.cijene, ...postavke.cijene } };
  // Sistemski prompt se kešira, pa je većina ulaza cache čitanje ili zapis. Bez upisanih cijena cachea ti bi tokeni
  // bili besplatni i limit troška ne bi vrijedio; zato se izvode iz cijene ulaza (Anthropic: zapis 5-min cachea
  // 1,25 x ulaz, čitanje najviše 0,1 x ulaz, ovisno o modelu), što je jednako ili opreznije od stvarne cijene.
  if (!(p.cijene.cacheCitanje > 0)) p.cijene.cacheCitanje = p.cijene.ulaz * 0.1;
  if (!(p.cijene.cacheZapis > 0)) p.cijene.cacheZapis = p.cijene.ulaz * 1.25;
  if (!solIp) throw new Error('Nedostaje solIp (tajna za hash IP adrese)');
  // Uz cijene 0 mjesečni limit nikad ne bi proradio, pa pravi model bez upisanih cijena ne smije raditi
  if (!model.lazni && !(p.cijene.ulaz > 0 && p.cijene.izlaz > 0)) throw new Error('Pravi model traži upisane cijene (postavke.cijene), inače mjesečni limit ne radi');
  const telefon = glavniTelefon(znanje);
  const promptPoDanu = new Map();
  const prompt = (dan) => {
    if (!promptPoDanu.has(dan)) promptPoDanu.clear(), promptPoDanu.set(dan, sastaviPrompt(predlozak, znanje, { danas: dan }));
    return promptPoDanu.get(dan);
  };

  const povecaj = async (kljuc, za = 1, opcije) => {
    const nova = Number((await pohrana.dohvati(kljuc)) ?? 0) + za;
    await pohrana.spremi(kljuc, nova, opcije);
    return nova;
  };
  // Trošak se vodi u milijuntinkama USD (cijeli brojevi)
  const trosakMikroUsd = (u) =>
    Math.round(
      (u.ulazniTokeni ?? 0) * p.cijene.ulaz +
        (u.izlazniTokeni ?? 0) * p.cijene.izlaz +
        (u.cacheCitanjeTokeni ?? 0) * p.cijene.cacheCitanje +
        (u.cacheZapisTokeni ?? 0) * p.cijene.cacheZapis,
    );
  const limitMikroUsd = () => p.mjesecniLimitEUR * p.usdZaEur * 1_000_000 * p.pragLimita;

  async function chat(zahtjev, ip) {
    let tijelo;
    try {
      tijelo = await zahtjev.json();
    } catch {
      return json({ greska: 'Neispravan JSON.' }, 400);
    }
    const jezik = JEZICI.includes(tijelo?.jezik) ? tijelo.jezik : 'hr';
    const poruke = Array.isArray(tijelo?.poruke) ? tijelo.poruke : null;
    if (!poruke?.length || poruke.length > p.maxStavkiPovijesti) return json({ greska: 'Neispravna povijest razgovora.' }, 400);
    for (const m of poruke) {
      if (!['posjetitelj', 'asistent'].includes(m?.uloga) || typeof m.tekst !== 'string' || !m.tekst.trim()) return json({ greska: 'Neispravna poruka.' }, 400);
      if (m.tekst.length > p.maxZnakovaPoruke * (m.uloga === 'asistent' ? 4 : 1)) return json({ greska: `Poruka je dulja od ${p.maxZnakovaPoruke} znakova.` }, 400);
    }
    if (poruke.at(-1).uloga !== 'posjetitelj') return json({ greska: 'Zadnja poruka mora biti posjetiteljeva.' }, 400);

    const brojPosjetitelja = poruke.filter((m) => m.uloga === 'posjetitelj').length;
    if (brojPosjetitelja > p.maxPorukaPoRazgovoru) return json({ ograniceno: 'razgovor', odgovor: PORUKE.razgovor[jezik](telefon) });

    const d = sada();
    const dan = d.toISOString().slice(0, 10);
    const mjesec = dan.slice(0, 7);
    if (Number((await pohrana.dohvati(`trosak:${mjesec}`)) ?? 0) >= limitMikroUsd())
      return json({ ograniceno: 'mjesecni-limit', odgovor: PORUKE.limit[jezik](telefon) });
    const kljucIp = `ip:${await hashIp(ip ?? 'nepoznato', dan, solIp)}`;
    if (Number((await pohrana.dohvati(kljucIp)) ?? 0) >= p.dnevnoPoIp) return json({ ograniceno: 'dnevno', odgovor: PORUKE.dnevno[jezik](telefon) });
    await povecaj(kljucIp, 1, { ttlSekundi: 86_400 });

    let rezultat;
    try {
      rezultat = await model.odgovori({
        sustav: prompt(dan),
        poruke: poruke.map((m) => ({ role: m.uloga === 'posjetitelj' ? 'user' : 'assistant', content: m.tekst })),
        maxIzlaz: p.maxIzlaznihTokena,
      });
    } catch {
      return json({ greska: 'model', odgovor: PORUKE.limit[jezik](telefon) }, 503);
    }
    await povecaj(`trosak:${mjesec}`, trosakMikroUsd(rezultat));
    // Zapis za Cloudflare Worker logs: samo razlog završetka i broj tokena, bez sadržaja i ključa
    if (rezultat.razlogZavrsetka) {
      const zapis = JSON.stringify({ dogadaj: 'model', razlogZavrsetka: rezultat.razlogZavrsetka, izlazniTokeni: rezultat.izlazniTokeni });
      if (rezultat.razlogZavrsetka === 'max_tokens') console.warn(`${zapis} odgovor je odrezan (maxIzlaznihTokena)`);
      else console.log(zapis);
    }
    // Statistika bez sadržaja
    if (brojPosjetitelja === 1) await povecaj(`stat:${mjesec}:razgovori`);
    await povecaj(`stat:${mjesec}:poruke`);

    const { odgovor: sirovo, prijedlogUpita } = izdvojiUpit(rezultat.tekst ?? '');
    const tekst = ocistiMarkdown(sirovo).trim();
    const odgovor = tekst || PORUKE[prijedlogUpita ? 'upitSpreman' : 'nemaPodatka'][jezik](telefon);
    return json({ odgovor, ...(prijedlogUpita ? { prijedlogUpita } : {}), preostaloPoruka: p.maxPorukaPoRazgovoru - brojPosjetitelja });
  }

  async function upit(zahtjev, ip) {
    let ulaz;
    try {
      const vrsta = zahtjev.headers.get('content-type') ?? '';
      ulaz = vrsta.includes('application/json') ? await zahtjev.json() : Object.fromEntries(await zahtjev.formData());
    } catch {
      return json({ greska: 'Neispravan zahtjev.' }, 400);
    }
    const { podaci, greske } = provjeriUpit(ulaz ?? {});
    if (Object.keys(greske).length) return json({ greske }, 400);
    if (!(await turnstile.provjeri(String(ulaz['cf-turnstile-response'] ?? ''), ip))) return json({ greska: 'Provjera protiv neželjenih poruka nije uspjela. Osvježite stranicu i pokušajte ponovno.' }, 403);
    try {
      for (const poruka of eposteUpita(podaci, p.primateljUpita)) await eposta.posalji(poruka);
    } catch {
      return json({ greska: `Slanje nije uspjelo. Nazovite nas na ${telefon}.` }, 502);
    }
    await povecaj(`stat:${sada().toISOString().slice(0, 7)}:upiti:${podaci.izvor}`);
    return json({ ok: true });
  }

  return {
    async fetch(zahtjev) {
      const url = new URL(zahtjev.url);
      const izvor = zahtjev.headers.get('origin');
      const cors = izvor && p.dopusteniIzvori.includes(izvor) ? { 'access-control-allow-origin': izvor, vary: 'Origin' } : {};
      if (izvor && !cors['access-control-allow-origin']) return json({ greska: 'Nedopušten izvor.' }, 403);
      if (zahtjev.method === 'OPTIONS')
        return new Response(null, { status: 204, headers: { ...cors, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' } });
      if (zahtjev.method !== 'POST') return json({ greska: 'Dopušten je samo POST.' }, 405, cors);
      const ip = zahtjev.headers.get('cf-connecting-ip');
      let odgovor;
      if (url.pathname === '/api/chat') odgovor = await chat(zahtjev, ip);
      else if (url.pathname === '/api/upit') odgovor = await upit(zahtjev, ip);
      else return json({ greska: 'Nepoznata adresa.' }, 404, cors);
      for (const [k, v] of Object.entries(cors)) odgovor.headers.set(k, v);
      return odgovor;
    },
  };
}
