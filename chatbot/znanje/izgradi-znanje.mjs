#!/usr/bin/env node
/*
  Baza znanja za chatbot: skuplja sadržaj stranice (src/content) i potvrđeno znanje
  (src/content/chatbot) u jedan JSON koji Worker učitava u sistemski prompt.

  Pravila:
  - zapisi s potvrdeno: false ulaze s oznakom "nepotvrdeno" (dvorane, sekcije s oznakom za potvrdu),
    osim FAQ-a, paketa i recenzija, koji ulaze samo potvrđeni;
  - zapis s tekstom "[UNIJETI" (primjer bez stvarnog sadržaja) nikad ne ulazi;
  - SEO polja, ikone, poveznice, interne napomene, koordinate i pravni podaci (OIB, IBAN) ne ulaze;
  - znanje iz src/content/chatbot ulazi samo s potvrdeno: true i ako nije istekao vrijediDo;
  - sporni podaci (chatbot/znanje/sporni-podaci.json, stavke) prilažu se kao popis tema koje chatbot ne
    smije navoditi kao činjenicu;
  - podaci stranice drukčiji od vlasnikova potvrđenog odgovora (isti JSON, zastarjelo) ne ulaze dok je
    zapis koji ih zamjenjuje potvrđen; stranica se time ne mijenja.

  Pokretanje (bez mreže i bez ovisnosti izvan Node.js):
    node chatbot/znanje/izgradi-znanje.mjs [--izlaz .astro/chatbot-znanje.json] [--danas 2026-11-30]
  Izlaz je zadano u .astro/ (ignorirano u gitu); ne ulazi u dist/ ni u objavu stranice.
*/
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OVDJE = dirname(fileURLToPath(import.meta.url));
const KORIJEN = resolve(OVDJE, '..', '..');

const citajJson = (put) => JSON.parse(readFileSync(put, 'utf8'));
const datoteke = (mapa, nastavak) =>
  existsSync(mapa) ? readdirSync(mapa).filter((d) => d.endsWith(nastavak)).sort() : [];
const imaPrimjer = (vrijednost) => JSON.stringify(vrijednost ?? '').includes('[UNIJETI');

/** Frontmatter: samo skalarna polja najviše razine (popisi poput galerije se preskaču) */
export function procitajMd(tekst) {
  const m = tekst.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { podaci: {}, tijelo: tekst.trim() };
  const podaci = {};
  for (const redak of m[1].split('\n')) {
    if (!redak || redak.startsWith('#') || /^\s/.test(redak) || redak.startsWith('-')) continue;
    const r = redak.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!r || r[2] === '') continue;
    let v = r[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    else if (v === 'true' || v === 'false') v = v === 'true';
    podaci[r[1]] = v;
  }
  return { podaci, tijelo: m[2].trim() };
}

/** Markdown u običan tekst: bez slika i HTML komentara, poveznice ostaju kao tekst */
export function cistiMarkdown(md) {
  return md
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#+\s*/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Ključevi koji ne ulaze u bazu znanja (tehnički ili interni)
const IZOSTAVI = new Set(['seo', 'seoNaslov', 'seoOpis', 'ikona', 'href', 'poveznica', 'napomena', 'id', 'oznaka', 'slika', 'alt', 'images', 'galerija', 'naslovnica', 'naslovnicaAlt', 'shema', 'koordinate', 'kartaUrl', 'adresaKarta', 'tvrtka', 'potvrdeno', 'redoslijed', 'prikaziKlizacGostiju', 'naKontaktu', 'istaknuto']);

/** Tekstovi stranice kao popis "putanja: tekst" (bez tehničkih ključeva) */
export function izravnaj(vrijednost, put = '') {
  if (typeof vrijednost === 'string') return vrijednost.trim() ? [`${put}: ${vrijednost.trim()}`] : [];
  if (Array.isArray(vrijednost)) return vrijednost.flatMap((v, i) => izravnaj(v, `${put}[${i + 1}]`));
  if (vrijednost && typeof vrijednost === 'object')
    return Object.entries(vrijednost)
      .filter(([k]) => !IZOSTAVI.has(k))
      .flatMap(([k, v]) => izravnaj(v, put ? `${put}.${k}` : k));
  return [];
}

export function izgradiZnanje({ korijen = KORIJEN, danas = new Date().toISOString().slice(0, 10), brojNovosti = 10 } = {}) {
  const sadrzaj = join(korijen, 'src', 'content');
  const izostavljeno = { primjer: [], nepotvrdeno: [], istekao: [], zastarjelo: [] };

  // Zaključano znanje (src/content/chatbot)
  const znanje = datoteke(join(sadrzaj, 'chatbot'), '.md').flatMap((d) => {
    const { podaci, tijelo } = procitajMd(readFileSync(join(sadrzaj, 'chatbot', d), 'utf8'));
    const id = basename(d, '.md');
    if (podaci.potvrdeno !== true) return izostavljeno.nepotvrdeno.push(`chatbot/${id}`), [];
    if (podaci.vrijediDo && String(podaci.vrijediDo) < danas) return izostavljeno.istekao.push(`chatbot/${id}`), [];
    return [{ id, naslov: podaci.naslov, kategorija: podaci.kategorija, ...(podaci.lokacija ? { lokacija: podaci.lokacija } : {}), vrsta: podaci.vrsta ?? 'cinjenica', azurirano: String(podaci.azurirano), tekst: cistiMarkdown(tijelo) }];
  });

  const sporni = citajJson(join(korijen, 'chatbot', 'znanje', 'sporni-podaci.json'));
  // Redak stranice ispada samo ako ga zamjenjuje potvrđeni zapis
  const zastarjelo = (sporni.zastarjelo ?? []).filter((x) => znanje.some((k) => k.id === x.zapis));
  const vrijedi = (redak) => {
    const tekst = JSON.stringify(redak);
    const razlog = zastarjelo.find((x) => tekst.includes(x.izraz));
    if (razlog) izostavljeno.zastarjelo.push(`${razlog.zapis}: ${tekst}`);
    return !razlog;
  };

  // Postavke: kontakti i radno vrijeme (bez koordinata i pravnih podataka)
  const postavke = citajJson(join(sadrzaj, 'postavke', 'postavke.json'))[0];
  const opce = {
    naziv: postavke.naziv,
    email: postavke.email,
    drustveneMreze: postavke.drustveneMreze.map((d) => ({ naziv: d.naziv, url: d.url })),
  };
  const lokacije = postavke.lokacije.map((l) => ({
    naziv: l.naziv,
    adresa: l.adresa,
    telefoni: (l.telefoni ?? []).filter(vrijedi),
    ...(l.email ? { email: l.email } : {}),
    radnoVrijeme: (l.radnoVrijeme ?? []).map((r) => `${r.dani}: ${r.vrijeme}`).filter(vrijedi),
  }));

  const dvorane = citajJson(join(sadrzaj, 'dvorane', 'dvorane.json'))
    .sort((a, b) => a.redoslijed - b.redoslijed)
    .map((d) => ({
      naziv: d.naziv,
      opis: d.opis,
      kapacitet: d.kapacitet,
      ...(d.oznakaKapaciteta ? { oznakaKapaciteta: d.oznakaKapaciteta } : {}),
      ...(d.potvrdeno ? {} : { nepotvrdeno: true }),
    }));

  const ponuda = datoteke(join(sadrzaj, 'ponuda'), '.md').map((d) => {
    const { podaci, tijelo } = procitajMd(readFileSync(join(sadrzaj, 'ponuda', d), 'utf8'));
    return { id: basename(d, '.md'), naslov: podaci.naslov, uvod: podaci.uvod, tekst: cistiMarkdown(tijelo) };
  });

  const sekcije = datoteke(join(sadrzaj, 'sekcije'), '.json').map((d) => {
    const s = citajJson(join(sadrzaj, 'sekcije', d));
    return {
      id: basename(d, '.json'),
      ...(s.nadnaslov ? { nadnaslov: s.nadnaslov } : {}),
      naslov: [s.naslov, s.naslovIstaknuto].filter(Boolean).join(' '),
      ...(s.odlomci?.length ? { odlomci: s.odlomci } : {}),
      ...(s.stavke?.length
        ? {
            stavke: s.stavke.filter(vrijedi).map((st) => ({
              naslov: st.naslov,
              ...(st.opis ? { opis: st.opis } : {}),
              ...(st.oznaka ? { nepotvrdeno: true } : {}),
            })),
          }
        : {}),
    };
  });

  const stranice = datoteke(join(sadrzaj, 'stranice'), '.json').map((d) => {
    const s = citajJson(join(sadrzaj, 'stranice', d));
    // file() loader: niz s jednim zapisom na korijenu
    return { id: basename(d, '.json'), tekstovi: izravnaj(Array.isArray(s) && s.length === 1 ? s[0] : s).filter(vrijedi) };
  });

  // FAQ, paketi i recenzije: samo potvrđeni i bez primjera
  const samoPotvrdeni = (ime, mapiraj) =>
    citajJson(join(sadrzaj, ime, `${ime}.json`)).flatMap((z) => {
      if (imaPrimjer(z)) return izostavljeno.primjer.push(`${ime}/${z.id}`), [];
      if (!z.potvrdeno) return izostavljeno.nepotvrdeno.push(`${ime}/${z.id}`), [];
      return [mapiraj(z)];
    });
  const faq = samoPotvrdeni('faq', (z) => ({ pitanje: z.pitanje, odgovor: z.odgovor })).filter(vrijedi);
  const paketi = samoPotvrdeni('paketi', (z) => ({ naziv: z.naziv, cijenaOd: z.cijenaOd, jedinica: z.jedinica, stavke: z.stavke }));
  const recenzije = samoPotvrdeni('recenzije', (z) => ({ citat: z.citat, imena: z.imena }));

  const dokumenti = citajJson(join(sadrzaj, 'dokumenti', 'dokumenti.json')).map((d) => ({
    naziv: d.naziv,
    ...(d.opis ? { opis: d.opis } : {}),
    putanja: d.putanja,
    stranica: d.stranica,
  }));

  const novosti = datoteke(join(sadrzaj, 'novosti'), '.md')
    .map((d) => {
      const { podaci, tijelo } = procitajMd(readFileSync(join(sadrzaj, 'novosti', d), 'utf8'));
      return { adresa: `/novosti/${basename(d, '.md')}/`, naslov: podaci.naslov, datum: String(podaci.datum), kategorija: podaci.kategorija, sazetak: podaci.sazetak, tekst: cistiMarkdown(tijelo) };
    })
    .sort((a, b) => b.datum.localeCompare(a.datum))
    .slice(0, brojNovosti);

  return {
    generirano: danas,
    opce,
    lokacije,
    dvorane,
    ponuda,
    sekcije,
    stranice,
    faq,
    paketi,
    recenzije,
    dokumenti,
    novosti,
    znanje,
    sporniPodaci: sporni.stavke.map((s) => s.tema),
    izostavljeno,
  };
}

/** Gruba procjena tokena (oko 4 znaka po tokenu); točan broj daje tek brojač pružatelja */
export const procjenaTokena = (objekt) => Math.round(JSON.stringify(objekt).length / 4);

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (ime) => {
    const i = process.argv.indexOf(ime);
    return i > 0 ? process.argv[i + 1] : undefined;
  };
  const izlaz = resolve(arg('--izlaz') ?? join(KORIJEN, '.astro', 'chatbot-znanje.json'));
  const baza = izgradiZnanje({ danas: arg('--danas') });
  mkdirSync(dirname(izlaz), { recursive: true });
  writeFileSync(izlaz, JSON.stringify(baza, null, 2) + '\n');
  const { primjer, nepotvrdeno, istekao, zastarjelo } = baza.izostavljeno;
  console.log(`Baza znanja: ${izlaz}`);
  console.log(`  procjena: ~${procjenaTokena(baza)} tokena (${JSON.stringify(baza).length} znakova)`);
  console.log(`  znanje (chatbot/): ${baza.znanje.length} potvrđenih; FAQ ${baza.faq.length}, paketi ${baza.paketi.length}, recenzije ${baza.recenzije.length}, novosti ${baza.novosti.length}`);
  console.log(`  izostavljeno: primjer ${primjer.length}, nepotvrđeno ${nepotvrdeno.length}, isteklo ${istekao.length}, zastarjelo ${zastarjelo.length}`);
  console.log(`  sporni podaci: ${baza.sporniPodaci.length}`);
}
