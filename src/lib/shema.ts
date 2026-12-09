/*
  schema.org (JSON-LD) za lokacije, samo iz podataka koje uređuje panel ili programer u src/content:
  postavke.json (naziv, adresa, telefon, e-pošta, radno vrijeme, koordinate, društvene mreže), slike.json i ponuda/*.md.
  Ništa se ne upisuje ručno; podatak kojeg nema u sadržaju izostavlja se.
  Adrese na produkcijsku domenu (@id, url, logo, image) samo u produkciji (src/siteMode.mjs); domena je site u astro.config.mjs.
*/
import { getImage } from 'astro:assets';
import { getEntry, type CollectionEntry } from 'astro:content';
import { formatTelefona, shemaAdrese } from './kontakt';
import { shemaRadnogVremena } from './radnoVrijeme';
import { slika } from './slike';
import { preview } from '../siteMode.mjs';

type Lokacija = CollectionEntry<'postavke'>['data']['lokacije'][number];

/** JSON za <script type="application/ld+json">: "<" kao <, da tekst iz sadržaja (npr. "</script>") ne može zatvoriti oznaku */
export const jsonLd = (podaci: unknown) => JSON.stringify(podaci).replace(/</g, '\\u003c');

// Ista datoteka kao og:image (Osnovni.astro), pa ne nastaje nova slika
const slikaUrl = async (src: ImageMetadata, site: URL) =>
  new URL((await getImage({ src, width: 1200, height: 630, fit: 'cover', format: 'jpg' })).src, site).href;

function osnova(l: Lokacija, tip: string | string[]) {
  return {
    '@context': 'https://schema.org',
    '@type': tip,
    name: l.naziv,
    // Samo prvi (glavni) broj: dodatni brojevi nisu potvrđeni (docs/napomene-za-kasnije.md, pitanje 10)
    ...(l.telefoni[0] ? { telephone: formatTelefona(l.telefoni[0], { nbsp: false }) } : {}),
    ...(l.email ? { email: l.email } : {}),
    address: shemaAdrese(l),
    ...(l.koordinate ? { geo: { '@type': 'GeoCoordinates', latitude: l.koordinate[0], longitude: l.koordinate[1] } } : {}),
    openingHoursSpecification: shemaRadnogVremena(l),
  };
}

/** Klet obitelji Bunčić (restoran i smještaj): naslovna, Restoran, Smještaj, Kontakt */
export async function shemaKleti(site: URL) {
  const postavke = (await getEntry('postavke', 'opce'))!.data;
  const klet = postavke.lokacije.find((l) => l.oznaka === 'klet')!;
  return {
    ...osnova(klet, ['Restaurant', 'LodgingBusiness']),
    alternateName: postavke.naziv,
    email: klet.email ?? postavke.email,
    sameAs: postavke.drustveneMreze.map((m) => m.url),
    ...(!preview && {
      '@id': new URL('#klet', site).href,
      url: new URL('/', site).href,
      logo: new URL('logo.svg', site).href,
      image: await slikaUrl((await slika('zadana-og')).slika, site),
    }),
  };
}

/** Ribarska koliba (vlastita adresa): Ribarska koliba, Kontakt */
export async function shemaRibarske(site: URL) {
  const koliba = (await getEntry('postavke', 'opce'))!.data.lokacije.find((l) => l.oznaka === 'ribarska')!;
  const naslovnica = (await getEntry('ponuda', 'ribarska-koliba'))!.data.naslovnica;
  return {
    ...osnova(koliba, 'Restaurant'),
    ...(!preview && {
      '@id': new URL('/ponuda/ribarska-koliba/#ribarska', site).href,
      url: new URL('/ponuda/ribarska-koliba/', site).href,
      ...(naslovnica ? { image: await slikaUrl(naslovnica, site) } : {}),
    }),
  };
}
