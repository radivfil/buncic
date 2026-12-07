// @ts-check
/*
  Razgovor s Workerom (chatbot/worker/src/aplikacija.mjs), bez DOM-a, da se može testirati u Node.js
  (chatbot/testovi/sucelje.test.mjs). Sučelje je u src/components/Chatbot.astro.
  Razgovor živi samo u memoriji stranice: ne sprema se u preglednik i nestaje pri prelasku na drugu stranicu.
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

/** @param {{ url: string, telefon: string, dohvati?: Dohvati, rokMs?: number }} o */
export function napraviRazgovor({ url, telefon, dohvati = mreza, rokMs = 30_000 }) {
  /** @type {Poruka[]} */
  let povijest = [];
  let ceka = false;
  let zavrsen = false;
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
