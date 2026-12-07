/*
  Zamjenjivi slojevi (adapteri). Aplikacija (aplikacija.mjs) zna samo ova sučelja; pravi servisi
  (model pružatelja, servis za e-poštu, Cloudflare KV) dodaju se kasnije kao nove implementacije
  istog sučelja, bez izmjene logike.

  Model:      odgovori({ sustav, poruke: [{ role: 'user'|'assistant', content }], maxIzlaz })
              -> { tekst, ulazniTokeni, izlazniTokeni, cacheCitanjeTokeni?, cacheZapisTokeni? }
  E-pošta:    posalji({ prima, predmet, tekst, odgovorNa? }) -> void (baca grešku ako slanje ne uspije)
  Turnstile:  provjeri(token, ip) -> boolean
  Pohrana:    dohvati(kljuc) -> string | null;  spremi(kljuc, vrijednost, { ttlSekundi? }) -> void
*/

/** Lažni model: bez mreže i ključa. Odgovor se može zadati funkcijom (za testove). */
export function lazniModel({ odgovor } = {}) {
  const pozivi = [];
  return {
    // Samo lažni model smije raditi bez upisanih cijena (aplikacija.mjs)
    lazni: true,
    pozivi,
    async odgovori({ sustav, poruke, maxIzlaz }) {
      pozivi.push({ sustav, poruke, maxIzlaz });
      const zadnja = poruke.at(-1)?.content ?? '';
      const tekst = odgovor ? await odgovor({ sustav, poruke }) : `[LAŽNI MODEL] Primio sam: "${zadnja.slice(0, 80)}". Pravi odgovor dolazi kad se spoji model.`;
      const ulaz = sustav.length + poruke.reduce((z, p) => z + p.content.length, 0);
      return { tekst, ulazniTokeni: Math.ceil(ulaz / 4), izlazniTokeni: Math.ceil(tekst.length / 4) };
    },
  };
}

/** Lažna e-pošta: poruke se samo pamte (za testove i lokalni rad). */
export function laznaEposta({ neuspjeh = false } = {}) {
  const poslano = [];
  return {
    poslano,
    async posalji(poruka) {
      if (neuspjeh) throw new Error('Lažna e-pošta: simulirani neuspjeh slanja');
      poslano.push(poruka);
    },
  };
}

/** Lažni Turnstile: prolazi svaki neprazan token osim zadanog lošeg. */
export function lazniTurnstile({ losToken = 'los-token' } = {}) {
  return { async provjeri(token) { return Boolean(token) && token !== losToken; } };
}

/**
 * Pravi Turnstile (Cloudflare siteverify). U lokalnim testovima se NE koristi.
 * Testni tajni ključevi (uvijek prolazi / uvijek pada) navedeni su u wrangler.toml.
 */
export function cloudflareTurnstile(tajniKljuc) {
  return {
    async provjeri(token, ip) {
      if (!token) return false;
      const tijelo = new FormData();
      tijelo.append('secret', tajniKljuc);
      tijelo.append('response', token);
      if (ip) tijelo.append('remoteip', ip);
      const odgovor = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: tijelo });
      return (await odgovor.json()).success === true;
    },
  };
}

/** Pohrana u memoriji s rokom trajanja (lokalno i testovi); u produkciji Cloudflare KV. */
export function memorijskaPohrana({ sada = () => Date.now() } = {}) {
  const zapisi = new Map();
  return {
    zapisi,
    async dohvati(kljuc) {
      const z = zapisi.get(kljuc);
      if (!z) return null;
      if (z.istjece && z.istjece <= sada()) return zapisi.delete(kljuc), null;
      return z.vrijednost;
    },
    async spremi(kljuc, vrijednost, { ttlSekundi } = {}) {
      zapisi.set(kljuc, { vrijednost: String(vrijednost), istjece: ttlSekundi ? sada() + ttlSekundi * 1000 : null });
    },
  };
}

/** Cloudflare KV kao pohrana (za kasnije; KV nije atoman, pa su brojači približni). */
export function kvPohrana(kv) {
  return {
    dohvati: (kljuc) => kv.get(kljuc),
    spremi: (kljuc, vrijednost, { ttlSekundi } = {}) => kv.put(kljuc, String(vrijednost), ttlSekundi ? { expirationTtl: Math.max(60, ttlSekundi) } : {}),
  };
}
