// @ts-check
/*
  Razgovor s Workerom (chatbot/worker/src/aplikacija.mjs), bez DOM-a, da se može testirati u Node.js
  (chatbot/testovi/sucelje.test.mjs). Sučelje je u src/components/Chatbot.astro.
  Stanje widgeta (otvoren ili smanjen) i razgovor čuvaju se u sessionStorage, pa prežive prelazak na drugu
  podstranicu, a nestaju kad se kartica zatvori. Bez sessionStorage-a (privatni način, iznimka) sve radi kao
  prije, samo bez pamćenja.
*/

/** Kao maxZnakovaPoruke u aplikacija.mjs */
export const MAX_ZNAKOVA = 1000;
const VRSTE = ['vjencanje', 'proslava', 'catering', 'restoran', 'smjestaj', 'opci'];
const POLJA = ['ime', 'email', 'mobitel', 'datum', 'gosti', 'lokacija', 'poruka'];

/**
 * @typedef {{ uloga: 'posjetitelj' | 'asistent', tekst: string }} Poruka
 * @typedef {{ vrsta: 'odgovor' | 'ograniceno' | 'greska', tekst: string, preostalo?: number, prijedlogUpita?: Record<string, string> }} Ishod
 * @typedef {(url: string, opcije: RequestInit) => Promise<Response>} Dohvati
 */

/** @type {Dohvati} */
const mreza = (url, opcije) => fetch(url, opcije);

/** @param {string} url @param {string} put @param {unknown} tijelo @param {Dohvati} dohvati @param {number} rokMs */
async function post(url, put, tijelo, dohvati, rokMs) {
  const odgovor = await dohvati(url.replace(/\/+$/, '') + put, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(tijelo),
    signal: AbortSignal.timeout(rokMs),
  });
  return { ok: odgovor.ok, podaci: await odgovor.json() };
}

const KLJUC = 'buncic-chatbot';
const ULOGE = ['posjetitelj', 'asistent'];
const OD = ['gost', 'bot'];

/**
 * @typedef {{ tekst: string, od: 'gost' | 'bot' }} Prikazano
 * @typedef {{ otvoren: boolean, prikaz: Prikazano[], povijest: Poruka[], zavrsen: boolean, preostalo?: number, prijedlog?: Record<string, string> }} Stanje
 * @typedef {{ getItem(k: string): string | null, setItem(k: string, v: string): void }} Spremiste
 */

/** sessionStorage ako postoji i radi, inače null */
export function sesijskoSpremiste() {
  try {
    const s = globalThis.sessionStorage;
    s.setItem(`${KLJUC}-proba`, '1');
    s.removeItem(`${KLJUC}-proba`);
    return s;
  } catch {
    return null;
  }
}

/** @param {unknown} o @returns {o is Record<string, string>} */
const tekstovi = (o) => Boolean(o) && typeof o === 'object' && Object.values(/** @type {object} */ (o)).every((v) => typeof v === 'string');

/**
 * Spremljeno stanje za ovaj Worker. Neispravan ili tuđi zapis (druga adresa Workera) se zanemaruje.
 * @param {Spremiste | null} spremiste @param {string | undefined} url @returns {Stanje | null}
 */
export function procitajStanje(spremiste, url) {
  try {
    const s = JSON.parse(spremiste?.getItem(KLJUC) ?? 'null');
    if (!s || s.verzija !== 1 || s.url !== (url ?? '')) return null;
    /** @type {Poruka[]} */
    const povijest = Array.isArray(s.povijest) ? s.povijest.filter((/** @type {any} */ p) => ULOGE.includes(p?.uloga) && typeof p.tekst === 'string' && p.tekst) : [];
    /** @type {Prikazano[]} */
    const prikaz = Array.isArray(s.prikaz) ? s.prikaz.filter((/** @type {any} */ p) => OD.includes(p?.od) && typeof p.tekst === 'string') : [];
    return {
      otvoren: s.otvoren === true,
      prikaz,
      povijest,
      zavrsen: s.zavrsen === true,
      ...(Number.isInteger(s.preostalo) ? { preostalo: s.preostalo } : {}),
      ...(tekstovi(s.prijedlog) ? { prijedlog: s.prijedlog } : {}),
    };
  } catch {
    return null;
  }
}

/** @param {Spremiste | null} spremiste @param {string | undefined} url @param {Stanje} stanje */
export function spremiStanje(spremiste, url, stanje) {
  try {
    spremiste?.setItem(KLJUC, JSON.stringify({ verzija: 1, url: url ?? '', ...stanje }));
  } catch {
    // Puno ili zabranjeno spremište: widget radi dalje, samo bez pamćenja
  }
}

/** @param {{ url: string, telefon: string, dohvati?: Dohvati, rokMs?: number, pocetno?: { povijest?: Poruka[], zavrsen?: boolean } }} o */
export function napraviRazgovor({ url, telefon, dohvati = mreza, rokMs = 30_000, pocetno = {} }) {
  /** @type {Poruka[]} */
  let povijest = [...(pocetno.povijest ?? [])];
  let ceka = false;
  let zavrsen = pocetno.zavrsen === true;
  const greska = `Asistent trenutačno nije dostupan. Pokušajte ponovno ili nas nazovite na ${telefon}.`;

  return {
    get povijest() {
      return [...povijest];
    },
    /** true = dosegnuto je ograničenje, nove poruke se ne šalju */
    get zavrsen() {
      return zavrsen;
    },
    /** @param {string} tekst @returns {Promise<Ishod | null>} null = poruka nije poslana (prazna, predugačka, čeka se odgovor ili je razgovor završen) */
    async posalji(tekst) {
      const poruka = tekst.trim();
      if (!poruka || poruka.length > MAX_ZNAKOVA || ceka || zavrsen) return null;
      ceka = true;
      /** @type {Poruka[]} */
      const nova = [...povijest, { uloga: 'posjetitelj', tekst: poruka }];
      try {
        const { ok, podaci } = await post(url, '/api/chat', { poruke: nova }, dohvati, rokMs);
        if (podaci.ograniceno) {
          zavrsen = true;
          return { vrsta: 'ograniceno', tekst: podaci.odgovor };
        }
        // Neuspjela poruka ne ostaje u povijesti, pa se može poslati ponovno
        if (!ok || !podaci.odgovor) return { vrsta: 'greska', tekst: podaci.odgovor || greska };
        povijest = [...nova, { uloga: 'asistent', tekst: podaci.odgovor }];
        zavrsen = podaci.preostaloPoruka <= 0;
        return { vrsta: 'odgovor', tekst: podaci.odgovor, preostalo: podaci.preostaloPoruka, prijedlogUpita: podaci.prijedlogUpita };
      } catch {
        return { vrsta: 'greska', tekst: greska };
      } finally {
        ceka = false;
      }
    },
  };
}

/**
 * Šalje upit tek uz privolu; ostala polja provjerava Worker (prije Turnstilea, pa token ostaje valjan).
 * @param {{ url: string, telefon: string, podaci: Record<string, string>, privola: boolean, token: string, dohvati?: Dohvati, rokMs?: number }} o
 * @returns {Promise<{ ok?: true, greske?: Record<string, string>, greska?: string }>}
 */
export async function posaljiUpit({ url, telefon, podaci, privola, token, dohvati = mreza, rokMs = 30_000 }) {
  if (!privola) return { greske: { privola: 'Potrebna je privola za obradu podataka.' } };
  if (!token) return { greska: 'Pričekajte da završi provjera protiv neželjenih poruka, pa pokušajte ponovno.' };
  const upit = Object.fromEntries(POLJA.map((p) => [p, podaci[p] ?? '']));
  const vrsta = VRSTE.includes(podaci.vrsta) ? podaci.vrsta : 'opci';
  try {
    const { ok, podaci: odgovor } = await post(url, '/api/upit', { ...upit, vrsta, izvor: 'chatbot', privola: 'da', 'cf-turnstile-response': token }, dohvati, rokMs);
    if (ok && odgovor.ok) return { ok: true };
    if (odgovor.greske) return { greske: odgovor.greske };
    return { greska: odgovor.greska || `Slanje nije uspjelo. Nazovite nas na ${telefon}.` };
  } catch {
    return { greska: `Slanje nije uspjelo. Nazovite nas na ${telefon}.` };
  }
}
