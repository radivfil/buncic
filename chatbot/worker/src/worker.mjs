/*
  Ulazna točka Workera (wrangler). Model: Claude preko Anthropic API-ja ako postoji secret ANTHROPIC_API_KEY
  (wrangler secret put ANTHROPIC_API_KEY), inače lažni model. E-pošta je i dalje lažna (servis nije odabran).

  Prije pokretanja izgraditi bazu znanja:  node chatbot/znanje/izgradi-znanje.mjs
  (piše u .astro/chatbot-znanje.json, koji je u .gitignore)
*/
import znanje from '../../../.astro/chatbot-znanje.json' with { type: 'json' };
import predlozak from '../../prompt/sistemski-prompt.md';
import { napraviAplikaciju } from './aplikacija.mjs';
import { lazniModel, anthropicModel, laznaEposta, lazniTurnstile, cloudflareTurnstile, memorijskaPohrana, kvPohrana } from './adapteri.mjs';

// Model id i cijene provjereni 9. 12. 2026. (Anthropic docs, Models i Pricing): Claude Haiku 5.5, USD po 1M tokena,
// prompt do 100.000 tokena. Pri promjeni modela obavezno upisati i njegove cijene, inače limit troška ne vrijedi.
const ZADANI_MODEL = 'claude-haiku-5-5';
const CIJENE_HAIKU_5_5 = { ulaz: 0.1, izlaz: 0.5, cacheCitanje: 0.01, cacheZapis: 0.125 };

let aplikacija;
let memorija;

export default {
  async fetch(zahtjev, env) {
    if (!aplikacija) {
      memorija ??= memorijskaPohrana();
      const pravi = Boolean(env.ANTHROPIC_API_KEY);
      aplikacija = napraviAplikaciju({
        znanje,
        predlozak,
        model: pravi ? anthropicModel({ kljuc: env.ANTHROPIC_API_KEY, model: env.ANTHROPIC_MODEL || ZADANI_MODEL }) : lazniModel(),
        eposta: laznaEposta(),
        // Testni tajni ključ (wrangler.toml) uvijek prolazi; bez ključa lažni Turnstile
        turnstile: env.TURNSTILE_TAJNI ? cloudflareTurnstile(env.TURNSTILE_TAJNI) : lazniTurnstile(),
        pohrana: env.POHRANA ? kvPohrana(env.POHRANA) : memorija,
        solIp: env.SOL_IP,
        postavke: {
          ...(env.DOPUSTENI_IZVORI ? { dopusteniIzvori: env.DOPUSTENI_IZVORI.split(',').map((s) => s.trim()) } : {}),
          ...(env.PRIMATELJ_UPITA ? { primateljUpita: env.PRIMATELJ_UPITA } : {}),
          ...(pravi ? { cijene: CIJENE_HAIKU_5_5 } : {}),
        },
      });
    }
    return aplikacija.fetch(zahtjev);
  },
};
