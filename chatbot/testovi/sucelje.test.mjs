// Pokretanje: npm test  (klijent sučelja protiv prave logike Workera; bez vanjske mreže)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { once } from 'node:events';
import { izgradiZnanje } from '../znanje/izgradi-znanje.mjs';
import { ucitajPredlozak } from '../prompt/sastavi-prompt.mjs';
import { napraviAplikaciju, ZADANE_POSTAVKE } from '../worker/src/aplikacija.mjs';
import { lazniModel, laznaEposta, lazniTurnstile, memorijskaPohrana } from '../worker/src/adapteri.mjs';
import { napraviLokalniPosluzitelj, probniOdgovor } from '../worker/lokalno.mjs';
import { MAX_ZNAKOVA, napraviRazgovor, posaljiUpit, procitajStanje, sesijskoSpremiste, spremiStanje } from '../../src/lib/chatbot-klijent.mjs';

const ZNANJE = izgradiZnanje({ danas: '2026-12-07' });
const PREDLOZAK = await ucitajPredlozak();
const TELEFON = '+385 1 2781-133';
const IZVOR = 'http://localhost:4321';
const URL_WORKERA = 'http://worker/';

function okolina({ odgovor = probniOdgovor(ZNANJE), postavke } = {}) {
  const model = lazniModel({ odgovor });
  const eposta = laznaEposta();
  const app = napraviAplikaciju({ znanje: ZNANJE, predlozak: PREDLOZAK, model, eposta, turnstile: lazniTurnstile(), pohrana: memorijskaPohrana(), solIp: 'testna-sol', postavke });
  let poziva = 0;
  const dohvati = (url, opcije) => (poziva++, app.fetch(new Request(url, { ...opcije, headers: { ...opcije.headers, origin: IZVOR } })));
  return { model, eposta, dohvati, pozivi: () => poziva, razgovor: napraviRazgovor({ url: URL_WORKERA, telefon: TELEFON, dohvati }) };
}

/** Lažni sessionStorage (Node ga nema) */
function laznoSpremiste() {
  const m = new Map();
  return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

test('stanje widgeta preživljava prelazak na drugu podstranicu i razgovor se nastavlja s istom poviješću', async () => {
  const spremiste = laznoSpremiste();
  const prva = okolina();
  const prvi = await prva.razgovor.posalji('Koja je adresa Kleti?');
  const prijedlog = { vrsta: 'proslava', ime: 'Ana', email: '', mobitel: '', datum: '2027-03-14', gosti: '40', lokacija: '', poruka: '' };
  spremiStanje(spremiste, URL_WORKERA, { otvoren: false, prikaz: [{ tekst: 'Koja je adresa Kleti?', od: 'gost' }, { tekst: prvi.tekst, od: 'bot' }], povijest: prva.razgovor.povijest, zavrsen: false, preostalo: prvi.preostalo, prijedlog });
  // Nova podstranica: isti spremnik, novi razgovor iz spremljenog stanja
  const stanje = procitajStanje(spremiste, URL_WORKERA);
  assert.equal(stanje.otvoren, false, 'smanjen widget ostaje smanjen');
  assert.equal(stanje.prikaz.length, 2);
  assert.equal(stanje.preostalo, 14);
  assert.deepEqual(stanje.prijedlog, prijedlog);
  const druga = okolina();
  const nastavak = napraviRazgovor({ url: URL_WORKERA, telefon: TELEFON, dohvati: druga.dohvati, pocetno: stanje });
  const r = await nastavak.posalji('Kad radi Ribarska koliba?');
  assert.equal(r.preostalo, 13);
  assert.deepEqual(druga.model.pozivi[0].poruke.map((p) => p.role), ['user', 'assistant', 'user']);
  spremiStanje(spremiste, URL_WORKERA, { ...stanje, otvoren: true });
  assert.equal(procitajStanje(spremiste, URL_WORKERA).otvoren, true, 'otvoren widget ostaje otvoren');
});

test('stanje widgeta: završen razgovor ostaje završen, tuđe i neispravno stanje se zanemaruje, bez spremišta sve radi', async () => {
  const spremiste = laznoSpremiste();
  spremiStanje(spremiste, URL_WORKERA, { otvoren: true, prikaz: [], povijest: [{ uloga: 'posjetitelj', tekst: 'A' }, { uloga: 'asistent', tekst: 'B' }], zavrsen: true });
  const { dohvati, pozivi } = okolina();
  const zavrsen = napraviRazgovor({ url: URL_WORKERA, telefon: TELEFON, dohvati, pocetno: procitajStanje(spremiste, URL_WORKERA) });
  assert.equal(zavrsen.zavrsen, true);
  assert.equal(await zavrsen.posalji('Još jedno'), null);
  assert.equal(pozivi(), 0);
  assert.equal(procitajStanje(spremiste, 'http://drugi-worker/'), null, 'stanje drugog Workera se ne koristi');
  spremiste.setItem('buncic-chatbot', '{nije json');
  assert.equal(procitajStanje(spremiste, URL_WORKERA), null);
  spremiste.setItem('buncic-chatbot', JSON.stringify({ verzija: 1, url: URL_WORKERA, otvoren: 'da', povijest: [{ uloga: 'sustav', tekst: 'X' }, { uloga: 'posjetitelj', tekst: 'Bok' }], prikaz: [{ od: 'html', tekst: '<b>' }], prijedlog: { ime: {} }, preostalo: 'puno' }));
  assert.deepEqual(procitajStanje(spremiste, URL_WORKERA), { otvoren: false, prikaz: [], povijest: [{ uloga: 'posjetitelj', tekst: 'Bok' }], zavrsen: false });
  // Privatni način: spremište baca grešku ili ne postoji
  const baca = { getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('QuotaExceededError'); } };
  assert.equal(procitajStanje(baca, URL_WORKERA), null);
  assert.doesNotThrow(() => spremiStanje(baca, URL_WORKERA, { otvoren: true, prikaz: [], povijest: [], zavrsen: false }));
  assert.equal(procitajStanje(null, URL_WORKERA), null);
  assert.equal(sesijskoSpremiste(), null, 'Node nema sessionStorage');
});

const UPIT = { vrsta: 'proslava', ime: 'Ana Primjer', email: 'ana@primjer.hr', mobitel: '091 234 5678', datum: '', gosti: '30', lokacija: '', poruka: 'Krštenje' };

test('razgovor: povijest raste i šalje se Workeru, odgovor javlja preostale poruke', async () => {
  const { razgovor, model } = okolina();
  const prvi = await razgovor.posalji('  Koja je adresa Kleti?  ');
  assert.equal(prvi.vrsta, 'odgovor');
  assert.match(prvi.tekst, /Šaškovečka ulica 182/);
  assert.equal(prvi.preostalo, 14);
  await razgovor.posalji('Kad radi Ribarska koliba?');
  assert.equal(razgovor.povijest.length, 4);
  assert.deepEqual(model.pozivi[1].poruke.map((p) => p.role), ['user', 'assistant', 'user']);
});

test('razgovor: bez potvrđenog znanja odbija i upućuje na telefon', async () => {
  const { razgovor, model } = okolina();
  for (const pitanje of ['Koliko košta dječja stolica?', 'Koliko imate soba?', 'Imate li podzemnu garažu?', 'Je li igralište ograđeno?']) {
    const r = await razgovor.posalji(pitanje);
    assert.match(r.tekst, /nemam potvrđen podatak/, pitanje);
    assert.ok(r.tekst.includes(TELEFON));
    assert.doesNotMatch(r.tekst, /EUR|40 soba/);
  }
  assert.ok(model.pozivi[0].sustav.includes('1.000 EUR'), 'potvrđeno znanje ide modelu');
});

test('razgovor: na otključane teme odgovara prema vlasniku, bez "provjerava"', async () => {
  const { razgovor } = okolina();
  const ocekivano = {
    'Od kada postojite?': /1984\..*1995\./,
    'Radi li restoran na Božić?': /osim Božića/,
    'Kad radi Konoba Barba?': /od 6 do 21 sat/,
    'Koliko gostiju prima Ribarska koliba?': /do 100 gostiju/,
    'Koliko traje svadba?': /individualno/,
    'Imate li mobitel Ribarske kolibe?': /2753-393/,
  };
  for (const [pitanje, odgovor] of Object.entries(ocekivano)) {
    const { tekst } = await razgovor.posalji(pitanje);
    assert.match(tekst, odgovor, pitanje);
    assert.doesNotMatch(tekst, /provjerava se|nemam potvrđen|1994|23:00|4450/, pitanje);
  }
});

test('razgovor: prazan odgovor modela postaje odbijanje i razgovor se može nastaviti', async () => {
  const { razgovor } = okolina({ odgovor: () => '  ' });
  assert.match((await razgovor.posalji('Pitanje')).tekst, /nemam potvrđen podatak/);
  assert.equal((await razgovor.posalji('Drugo pitanje')).vrsta, 'odgovor');
  const samoUpit = okolina({ odgovor: () => '<upit>{"vrsta":"opci","ime":"Ana"}</upit>' });
  const r = await samoUpit.razgovor.posalji('Da');
  assert.match(r.tekst, /Upit je spreman/);
  assert.equal(r.prijedlogUpita.ime, 'Ana');
});

test('razgovor: nakon 15 poruka završava bez novih zahtjeva', async () => {
  const { razgovor, pozivi } = okolina();
  let r;
  for (let i = 0; i < 15; i++) r = await razgovor.posalji(`Pitanje ${i}`);
  assert.equal(r.preostalo, 0);
  assert.equal(razgovor.zavrsen, true);
  assert.equal(await razgovor.posalji('Šesnaesta'), null);
  assert.equal(pozivi(), 15);
});

test('razgovor: dnevno ograničenje završava razgovor porukom s telefonom', async () => {
  const { razgovor } = okolina({ postavke: { dnevnoPoIp: 1 } });
  await razgovor.posalji('Prva');
  const r = await razgovor.posalji('Druga');
  assert.equal(r.vrsta, 'ograniceno');
  assert.ok(r.tekst.includes(TELEFON));
  assert.equal(razgovor.zavrsen, true);
});

test('razgovor: prazna i predugačka poruka te dvostruko slanje ne idu na mrežu', async () => {
  const { razgovor, pozivi } = okolina();
  assert.equal(MAX_ZNAKOVA, ZADANE_POSTAVKE.maxZnakovaPoruke);
  assert.equal(await razgovor.posalji('   '), null);
  assert.equal(await razgovor.posalji('x'.repeat(MAX_ZNAKOVA + 1)), null);
  const [a, b] = await Promise.all([razgovor.posalji('Jedan'), razgovor.posalji('Dva')]);
  assert.equal(a.vrsta, 'odgovor');
  assert.equal(b, null);
  assert.equal(pozivi(), 1);
});

test('razgovor: pad modela i mreže ne kvare povijest', async () => {
  let pada = true;
  const { razgovor } = okolina({ odgovor: () => { if (pada) throw new Error('pad'); return 'Evo odgovora.'; } });
  const r = await razgovor.posalji('Pitanje');
  assert.equal(r.vrsta, 'greska');
  assert.ok(r.tekst.includes(TELEFON));
  assert.equal(razgovor.povijest.length, 0);
  pada = false;
  assert.equal((await razgovor.posalji('Pitanje')).vrsta, 'odgovor');
  const bezMreze = napraviRazgovor({ url: URL_WORKERA, telefon: TELEFON, dohvati: async () => { throw new TypeError('mreža'); } });
  assert.equal((await bezMreze.posalji('Pitanje')).vrsta, 'greska');
});

test('upit iz chatbota: bez privole i bez Turnstilea ništa ne odlazi', async () => {
  const { dohvati, pozivi, eposta } = okolina();
  const osnova = { url: URL_WORKERA, telefon: TELEFON, podaci: UPIT, dohvati };
  assert.ok((await posaljiUpit({ ...osnova, privola: false, token: 't' })).greske.privola);
  assert.ok((await posaljiUpit({ ...osnova, privola: true, token: '' })).greska);
  assert.equal(pozivi(), 0);
  assert.match((await posaljiUpit({ ...osnova, privola: true, token: 'los-token' })).greska, /neželjenih poruka/);
  assert.equal(eposta.poslano.length, 0);
});

test('upit iz chatbota: greške po poljima, zatim uspjeh s potvrdom gostu', async () => {
  const { dohvati, eposta } = okolina();
  const osnova = { url: URL_WORKERA, telefon: TELEFON, privola: true, token: 't', dohvati };
  const r = await posaljiUpit({ ...osnova, podaci: { ...UPIT, ime: '', email: 'x' } });
  assert.deepEqual(Object.keys(r.greske).sort(), ['email', 'ime']);
  // Nepoznata vrsta iz modela ne smije zaustaviti gosta
  assert.deepEqual(await posaljiUpit({ ...osnova, podaci: { ...UPIT, vrsta: 'izmišljeno' } }), { ok: true });
  assert.deepEqual(eposta.poslano.map((e) => e.prima), ['info@buncic.hr', 'ana@primjer.hr']);
  assert.match(eposta.poslano[0].predmet, /opci, chatbot/);
});

test('pravi model bez upisanih cijena ne može se pokrenuti (limit ne bi radio)', () => {
  const pravi = { odgovori: async () => ({ tekst: 'x' }) };
  const napravi = (postavke) => napraviAplikaciju({ znanje: ZNANJE, predlozak: PREDLOZAK, model: pravi, eposta: laznaEposta(), turnstile: lazniTurnstile(), pohrana: memorijskaPohrana(), solIp: 's', postavke });
  assert.throws(() => napravi(), /cijene/);
  assert.doesNotThrow(() => napravi({ cijene: { ulaz: 1, izlaz: 1 } }));
});

test('lokalni poslužitelj: razgovor preko HTTP-a, CORS i prevelik zahtjev', async (t) => {
  const posluzitelj = await napraviLokalniPosluzitelj();
  posluzitelj.listen(0, '127.0.0.1');
  await once(posluzitelj, 'listening');
  t.after(() => (posluzitelj.closeAllConnections(), posluzitelj.close()));
  const adresa = `http://127.0.0.1:${posluzitelj.address().port}`;
  const post = (body, origin = IZVOR) => fetch(`${adresa}/api/chat`, { method: 'POST', headers: { 'content-type': 'application/json', origin }, body });
  const tijelo = JSON.stringify({ poruke: [{ uloga: 'posjetitelj', tekst: 'Radno vrijeme Kleti?' }] });
  const r = await post(tijelo);
  assert.equal(r.headers.get('access-control-allow-origin'), IZVOR);
  assert.match((await r.json()).odgovor, /8-22h/);
  assert.equal((await post(tijelo, 'https://zlonamjerno.example')).status, 403);
  assert.equal((await post('x'.repeat(200_001))).status, 413);
});

test('komponenta: jedina vanjska adresa je Turnstile, odgovori se ne umeću kao HTML', () => {
  const izvor = readFileSync(new URL('../../src/components/Chatbot.astro', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const vanjske = [...izvor.matchAll(/https?:\/\/([^/'"`\s]+)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(vanjske)], ['challenges.cloudflare.com']);
  assert.doesNotMatch(izvor, /innerHTML|insertAdjacentHTML|set:html/);
});
