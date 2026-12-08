#!/usr/bin/env node
/*
  Worker na ovom računalu, bez wranglera, računa i ključeva: lažni model, lažna e-pošta i lažni Turnstile.
  Ništa se ne šalje izvan računala. Za isprobavanje sučelja (src/components/Chatbot.astro):
    npm run chatbot
    PUBLIC_CHATBOT_URL=http://localhost:8787 u .env, zatim npm run dev
*/
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { izgradiZnanje } from '../znanje/izgradi-znanje.mjs';
import { glavniTelefon, ucitajPredlozak } from '../prompt/sastavi-prompt.mjs';
import { napraviAplikaciju } from './src/aplikacija.mjs';
import { lazniModel, laznaEposta, lazniTurnstile, memorijskaPohrana } from './src/adapteri.mjs';

const MAX_BAJTOVA = 200_000;

// Probni model: pitanje -> potvrđeni zapis iz src/content/chatbot
const POTVRDENO = [
  [/akontacij/, 'akontacija-vjencanje'],
  [/od kada postojite|godin.*(osnov|otvor)/, 'objekti-i-tradicija'],
  [/boži|uskrs|blagdan|barb/, 'radno-vrijeme'],
  [/traj.*(svadb|vjenč)|(svadb|vjenč).*traj/, 'vjencanja-organizacija'],
  [/(koliko gostiju|kapacitet).*ribarsk/, 'ribarska-koliba'],
  [/telefon|mobitel/, 'adrese-i-kontakti'],
];

/**
 * Probni odgovori umjesto AI modela: nekoliko nespornih podataka iz baze znanja, priprema upita,
 * a za sve ostalo odbijanje (nema potvrđenog podatka). Ne mjeri kvalitetu pravog modela.
 */
export function probniOdgovor(znanje) {
  const [klet] = znanje.lokacije;
  const ribarska = znanje.lokacije.find((l) => l.naziv === 'Ribarska koliba');
  return ({ poruke }) => {
    const pitanje = poruke.at(-1).content.toLowerCase();
    const lokacija = /ribarsk|kolib/.test(pitanje) ? ribarska : klet;
    if (/\bupit\b/.test(pitanje)) {
      const upit = { vrsta: 'opci', ime: '', email: '', mobitel: '', datum: '', gosti: '', lokacija: '', poruka: '' };
      return `[Probni odgovor] Upit dopunite i pošaljite gumbom ispod razgovora. Upit nije rezervacija.\n<upit>${JSON.stringify(upit)}</upit>`;
    }
    // Potvrđeni zapisi vlasnika imaju prednost pred podacima sa stranice
    const id = POTVRDENO.find(([uzorak]) => uzorak.test(pitanje))?.[1];
    const zapis = znanje.znanje.find((z) => z.id === id);
    if (zapis) return `[Probni odgovor] ${zapis.tekst}`;
    // Samo glavno radno vrijeme Kleti: redak o recepciji nije potvrđen
    if (/radno vrijeme|kad radi/.test(pitanje)) return `[Probni odgovor] ${lokacija.naziv}: ${(lokacija === klet ? lokacija.radnoVrijeme.slice(0, 1) : lokacija.radnoVrijeme).join('; ')}.`;
    if (/adres|gdje/.test(pitanje)) return `[Probni odgovor] ${lokacija.naziv}: ${lokacija.adresa}.`;
    return odbijanje(znanje);
  };
}

const odbijanje = (znanje) => `[Probni odgovor] Za to nemam potvrđen podatak. Nazovite nas na ${glavniTelefon(znanje)} ili pošaljite upit.`;

export async function napraviLokalniPosluzitelj({ postavke } = {}) {
  const znanje = izgradiZnanje();
  const app = napraviAplikaciju({
    znanje,
    predlozak: await ucitajPredlozak(),
    model: lazniModel({ odgovor: probniOdgovor(znanje) }),
    eposta: laznaEposta(),
    turnstile: lazniTurnstile(),
    pohrana: memorijskaPohrana(),
    solIp: 'lokalna-sol-samo-za-razvoj',
    postavke,
  });
  return createServer(async (req, res) => {
    try {
      const dijelovi = [];
      let bajtova = 0;
      for await (const d of req) {
        bajtova += d.length;
        if (bajtova > MAX_BAJTOVA) return void res.writeHead(413, { connection: 'close' }).end();
        dijelovi.push(d);
      }
      const odgovor = await app.fetch(
        new Request(`http://localhost${req.url}`, {
          method: req.method,
          headers: { ...(req.headers.origin ? { origin: req.headers.origin } : {}), 'content-type': req.headers['content-type'] ?? '', 'cf-connecting-ip': req.socket.remoteAddress ?? '' },
          ...(dijelovi.length ? { body: Buffer.concat(dijelovi) } : {}),
        }),
      );
      res.writeHead(odgovor.status, Object.fromEntries(odgovor.headers)).end(Buffer.from(await odgovor.arrayBuffer()));
    } catch {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 8787;
  // Samo ovo računalo, nije vidljivo na mreži
  (await napraviLokalniPosluzitelj()).listen(port, '127.0.0.1', () => console.log(`Chatbot lokalno: http://localhost:${port} (lažni model, e-pošta se ne šalje)`));
}
