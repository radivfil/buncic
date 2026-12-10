// Panel za urednika (public/urednik) mora ostati podskup administratorskog panela (public/admin):
// isti config.yml bez kolekcije "stranice" (Tekstovi stranica). Pokretanje: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const procitaj = (put) => readFileSync(new URL(`../../public/${put}`, import.meta.url), 'utf8');
// Bez uvodnih komentara (zaglavlje se razlikuje namjerno)
const tijelo = (tekst) => tekst.replace(/^(#.*\n)+/, '');
const kolekcije = (tekst) => [...tekst.matchAll(/^  - name: (\S+)/gm)].map((m) => m[1]);

const admin = procitaj('admin/config.yml');
const urednik = procitaj('urednik/config.yml');

test('panel urednika: sve kolekcije administratora osim tekstova stranica', () => {
  assert.deepEqual(kolekcije(admin), ['novosti', 'stranice', 'slike', 'dvorane', 'dokumenti']);
  assert.deepEqual(kolekcije(urednik), ['novosti', 'slike', 'dvorane', 'dokumenti']);
});

test('panel urednika: ostatak konfiguracije je doslovna kopija administratorskog (bez razilaženja)', () => {
  const bezStranica = tijelo(admin).replace(/^  # Tekstovi stranica:[\s\S]*?(?=^  # Pojedinačne fotografije:)/m, '');
  assert.equal(tijelo(urednik), bezStranica);
});

test('panel urednika: ista zaključana verzija Sveltije i noindex', () => {
  const skripta = (html) => html.match(/<script src="([^"]+)"/)[1];
  const a = procitaj('admin/index.html');
  const u = procitaj('urednik/index.html');
  assert.equal(skripta(u), skripta(a));
  assert.match(u, /<meta name="robots" content="noindex, nofollow" \/>/);
});
