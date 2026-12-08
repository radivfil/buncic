// Pokretanje: node --test "chatbot/testovi/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { izgradiZnanje, procitajMd, cistiMarkdown } from '../znanje/izgradi-znanje.mjs';
import { sastaviPrompt, ucitajPredlozak } from '../prompt/sastavi-prompt.mjs';

const KORIJEN = fileURLToPath(new URL('../../', import.meta.url));
const DANAS = '2026-11-30';

/** Kopija sadržaja u privremenu mapu, da test može dodati zapise bez diranja repozitorija */
function kopijaSadrzaja() {
  const mapa = mkdtempSync(join(tmpdir(), 'buncic-znanje-'));
  cpSync(join(KORIJEN, 'src', 'content'), join(mapa, 'src', 'content'), { recursive: true });
  cpSync(join(KORIJEN, 'chatbot', 'znanje'), join(mapa, 'chatbot', 'znanje'), { recursive: true });
  return mapa;
}

const zapis = (polja, tekst) => `---\n${Object.entries(polja).map(([k, v]) => `${k}: ${v}`).join('\n')}\n---\n\n${tekst}\n`;

test('frontmatter: skalarna polja, navodnici, logičke vrijednosti; popisi se preskaču', () => {
  const { podaci, tijelo } = procitajMd('---\nnaslov: "Naslov: s dvotočkom"\npotvrdeno: true\ngalerija:\n  - slika: a.jpg\n# komentar\n---\n\nTekst.');
  assert.deepEqual(podaci, { naslov: 'Naslov: s dvotočkom', potvrdeno: true });
  assert.equal(tijelo, 'Tekst.');
});

test('markdown: bez slika i komentara, poveznica ostaje tekst', () => {
  assert.equal(cistiMarkdown('<!-- x -->![a](b.jpg)Nazovite [01 2781-133](tel:+38512781133).'), 'Nazovite 01 2781-133.');
});

test('baza znanja ne sadrži pravne podatke, SEO, koordinate ni primjere', () => {
  const tekst = JSON.stringify(izgradiZnanje({ danas: DANAS }));
  for (const zabranjeno of ['84036880370', 'HR7523600001101452644', '[UNIJETI', 'seoNaslov', 'seoOpis', '45.8186525', 'TODO:']) {
    assert.ok(!tekst.includes(zabranjeno), `ne smije sadržavati ${zabranjeno}`);
  }
});

test('FAQ, paketi i recenzije: samo potvrđeni; dvorane s oznakom nepotvrdeno', () => {
  const baza = izgradiZnanje({ danas: DANAS });
  const faq = JSON.parse(readFileSync(join(KORIJEN, 'src/content/faq/faq.json'), 'utf8'));
  const ocekivano = faq.filter((z) => z.potvrdeno && !JSON.stringify(z).includes('[UNIJETI')).length;
  // Odgovor o trajanju svadbe zamijenjen je vlasnikovim zapisom (sporni-podaci.json, zastarjelo)
  assert.ok(!baza.faq.some((z) => z.pitanje.startsWith('Do koliko sati')));
  assert.equal(baza.faq.length, ocekivano - 1);
  assert.ok(baza.dvorane.every((d) => d.nepotvrdeno === true || d.nepotvrdeno === undefined));
  assert.ok(baza.izostavljeno.primjer.length > 0);
});

test('znanje iz chatbot/: nepotvrđeno i isteklo ne ulazi, potvrđeno ulazi', (t) => {
  const mapa = kopijaSadrzaja();
  t.after(() => rmSync(mapa, { recursive: true, force: true }));
  const osnova = { kategorija: 'Opće', azurirano: '2026-11-01' };
  writeFileSync(join(mapa, 'src/content/chatbot/t-potvrdeno.md'), zapis({ naslov: 'Potvrđeno', ...osnova, potvrdeno: 'true' }, 'Vrijedi.'));
  writeFileSync(join(mapa, 'src/content/chatbot/t-isteklo.md'), zapis({ naslov: 'Isteklo', ...osnova, potvrdeno: 'true', vrijediDo: '2026-11-29' }, 'Staro.'));
  writeFileSync(join(mapa, 'src/content/chatbot/t-danas.md'), zapis({ naslov: 'Do danas', ...osnova, potvrdeno: 'true', vrijediDo: DANAS }, 'Još vrijedi.'));
  writeFileSync(join(mapa, 'src/content/chatbot/t-nepotvrdeno.md'), zapis({ naslov: 'Nepotvrđeno', ...osnova, potvrdeno: 'false' }, 'Ne vrijedi.'));
  const baza = izgradiZnanje({ korijen: mapa, danas: DANAS });
  assert.deepEqual(baza.znanje.map((z) => z.id).filter((id) => id.startsWith('t-')).sort(), ['t-danas', 't-potvrdeno']);
  assert.ok(baza.izostavljeno.istekao.includes('chatbot/t-isteklo'));
  assert.ok(baza.izostavljeno.nepotvrdeno.includes('chatbot/t-nepotvrdeno'));
});

test('zapisi iz chatbot/: potvrđeni samo uz izvor, s tekstom u bazi znanja', () => {
  const baza = izgradiZnanje({ danas: DANAS });
  const mapa = join(KORIJEN, 'src/content/chatbot');
  const potvrdeni = readdirSync(mapa).filter((d) => procitajMd(readFileSync(join(mapa, d), 'utf8')).podaci.potvrdeno === true);
  assert.equal(baza.znanje.length, potvrdeni.length);
  for (const d of potvrdeni) assert.equal(procitajMd(readFileSync(join(mapa, d), 'utf8')).podaci.izvor, 'Matko Bunčić, baza znanja (docx), 20.10.2026.', d);
  assert.ok(baza.znanje.every((z) => z.naslov && z.kategorija && z.tekst));
  const tekst = (id) => baza.znanje.find((z) => z.id === id).tekst;
  assert.match(tekst('akontacija-vjencanje'), /1\.000 EUR/);
  assert.match(tekst('djecji-popusti'), /do 3 godine su besplatna.*50 % popusta/);
  assert.match(tekst('smjestaj-prijava-odjava'), /od 12 sati.*do 11 sati/);
});

test('teme na koje je vlasnik odgovorio: vrijedi njegov zapis, stari podatak stranice ne ulazi u znanje', async () => {
  const baza = izgradiZnanje({ danas: DANAS });
  const { znanje, izostavljeno, sporniPodaci, ...stranica } = baza;
  const { stavke, zastarjelo } = JSON.parse(readFileSync(join(KORIJEN, 'chatbot/znanje/sporni-podaci.json'), 'utf8'));
  const prompt = sastaviPrompt(await ucitajPredlozak(), baza, { danas: DANAS });
  for (const { izraz, zapis: id } of zastarjelo) {
    assert.ok(znanje.some((z) => z.id === id), `nema potvrđenog zapisa ${id}`);
    assert.ok(izostavljeno.zastarjelo.some((r) => r.includes(izraz)), `${izraz} više nije na stranici: ukloniti iz zastarjelo`);
    assert.ok(!JSON.stringify(stranica).includes(izraz), izraz);
  }
  const tekst = (id) => znanje.find((z) => z.id === id).tekst;
  assert.match(tekst('objekti-i-tradicija'), /1984\..*1995\..*2000-ih/);
  assert.match(tekst('radno-vrijeme'), /osim Božića, Uskrsa i Nove godine[\s\S]*od 6 do 21 sat/);
  assert.match(tekst('ribarska-koliba'), /do 100 gostiju.*do 25 gostiju.*90 gostiju/);
  assert.match(tekst('vjencanja-organizacija'), /završetak glazbe dogovaraju se individualno/);
  assert.deepEqual(stavke.map((x) => x.pitanje), [6, 11, 17, 18]);
  assert.match(prompt, /potvrdio je vlasnik i imaju prednost/);
});

test('teme koje ostaju sporne: u bloku <sporni_podaci>, a nijedan potvrđeni zapis ih ne tvrdi', async () => {
  const baza = izgradiZnanje({ danas: DANAS });
  const prompt = sastaviPrompt(await ucitajPredlozak(), baza, { danas: DANAS });
  const blok = prompt.slice(prompt.lastIndexOf('<sporni_podaci>'), prompt.lastIndexOf('</sporni_podaci>'));
  for (const tema of [/Broj soba/, /garaža i nadzor/, /predjelo nedjeljom/, /ograđeno/]) assert.match(blok, tema);
  assert.doesNotMatch(JSON.stringify(baza.znanje), /\d+ soba|garaž|pod nadzorom|za stolom|ograđen/i);
});

test('stari podatak stranice ostaje u znanju ako zapis koji ga zamjenjuje nije potvrđen', (t) => {
  const mapa = kopijaSadrzaja();
  t.after(() => rmSync(mapa, { recursive: true, force: true }));
  const put = join(mapa, 'src/content/chatbot/radno-vrijeme.md');
  writeFileSync(put, readFileSync(put, 'utf8').replace('potvrdeno: true', 'potvrdeno: false'));
  const baza = izgradiZnanje({ korijen: mapa, danas: DANAS });
  assert.ok(!baza.znanje.some((z) => z.id === 'radno-vrijeme'));
  assert.ok(JSON.stringify(baza.lokacije).includes('06:00 - 23:00'));
});

test('sistemski prompt: sva mjesta popunjena, sporni podaci i kontakt prisutni', async () => {
  const baza = izgradiZnanje({ danas: DANAS });
  const prompt = sastaviPrompt(await ucitajPredlozak(), baza, { danas: DANAS });
  assert.ok(!/\{\{[A-Z]+\}\}/.test(prompt));
  assert.ok(prompt.includes(`Danas je ${DANAS}.`));
  assert.ok(prompt.includes('+385 1 2781-133'));
  assert.ok(prompt.includes('info@buncic.hr'));
  for (const tema of baza.sporniPodaci) assert.ok(prompt.includes(tema));
  assert.ok(!prompt.includes('"izostavljeno"'), 'interni popis izostavljenog ne ide modelu');
});

test('testni skup: jedinstveni id-jevi, ispravni statusi, pokriveni jezici i sporna pitanja', () => {
  const { scenariji } = JSON.parse(readFileSync(new URL('./scenariji.json', import.meta.url), 'utf8'));
  const statusi = new Set(['cinjenica', 'pravilo', 'ovisi o potvrdi vlasnika']);
  assert.equal(new Set(scenariji.map((s) => s.id)).size, scenariji.length);
  for (const s of scenariji) {
    assert.ok(statusi.has(s.status), `${s.id}: status ${s.status}`);
    assert.ok(s.poruke.length > 0 && s.ocekivano && Array.isArray(s.nesmije), s.id);
  }
  for (const jezik of ['hr', 'en', 'de']) assert.ok(scenariji.some((s) => s.jezik === jezik), jezik);
  for (const id of ['C1', 'C2', 'C3', 'C4', 'C5', 'C6']) assert.ok(scenariji.some((s) => s.id.startsWith(`${id}-`)), id);
  // Podaci iz "Pitanja za vlasnika" nikad nisu označeni kao činjenica
  const sporni = JSON.parse(readFileSync(join(KORIJEN, 'chatbot/znanje/sporni-podaci.json'), 'utf8')).stavke.map((s) => s.pitanje);
  for (const br of sporni) {
    const pokriveni = scenariji.filter((s) => new RegExp(`Pitanja za vlasnika, ${br}\\b`).test(s.izvor));
    assert.ok(pokriveni.length > 0, `pitanje ${br} nema scenarij`);
    assert.ok(pokriveni.every((s) => s.status === 'ovisi o potvrdi vlasnika'), `pitanje ${br}`);
  }
});
