/*
  Ulazna točka Workera (wrangler). LOKALNI PROTOTIP: lažni model i lažna e-pošta; pravi servisi
  dodaju se kao adapteri kad se odaberu (model nakon testa Haiku/Sonnet, e-pošta nakon odluke o servisu).

  Prije pokretanja izgraditi bazu znanja:  node chatbot/znanje/izgradi-znanje.mjs
  (piše u .astro/chatbot-znanje.json, koji je u .gitignore)
*/
import znanje from '../../../.astro/chatbot-znanje.json' with { type: 'json' };
import predlozak from '../../prompt/sistemski-prompt.md';
import { napraviAplikaciju } from './aplikacija.mjs';
import { lazniModel, laznaEposta, lazniTurnstile, cloudflareTurnstile, memorijskaPohrana, kvPohrana } from './adapteri.mjs';

let aplikacija;
let memorija;

export default {
  async fetch(zahtjev, env) {
    if (!aplikacija) {
      memorija ??= memorijskaPohrana();
      aplikacija = napraviAplikaciju({
        znanje,
        predlozak,
        model: lazniModel(),
        eposta: laznaEposta(),
        // Testni tajni ključ (wrangler.toml) uvijek prolazi; bez ključa lažni Turnstile
        turnstile: env.TURNSTILE_TAJNI ? cloudflareTurnstile(env.TURNSTILE_TAJNI) : lazniTurnstile(),
        pohrana: env.POHRANA ? kvPohrana(env.POHRANA) : memorija,
        solIp: env.SOL_IP,
        postavke: {
          ...(env.DOPUSTENI_IZVORI ? { dopusteniIzvori: env.DOPUSTENI_IZVORI.split(',').map((s) => s.trim()) } : {}),
          ...(env.PRIMATELJ_UPITA ? { primateljUpita: env.PRIMATELJ_UPITA } : {}),
        },
      });
    }
    return aplikacija.fetch(zahtjev);
  },
};
