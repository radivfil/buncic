/*
  Sastavlja sistemski prompt iz predloška (sistemski-prompt.md) i baze znanja (izgradi-znanje.mjs).
  Predložak se predaje kao tekst: u Node.js se čita s diska (ucitajPredlozak), a u Workeru se
  .md uvozi kao tekst (wrangler pravilo "Text"; vidi chatbot/worker/wrangler.toml).
  Predložak je stabilan, a baza se mijenja samo pri novom buildu, pa se prompt može keširati
  kod pružatelja (prompt caching). Datum je jedini promjenjivi dio i mijenja se jednom dnevno.
*/

/** Glavni broj Kleti iz baze znanja (prvi telefon prve lokacije), u obliku sa stranice */
export const glavniTelefon = (znanje) => znanje.lokacije?.[0]?.telefoni?.[0] ?? '';

export function sastaviPrompt(predlozak, znanje, { danas }) {
  const { izostavljeno, generirano, sporniPodaci, ...sadrzaj } = znanje;
  const zamjene = {
    '{{DANAS}}': danas,
    '{{TELEFON}}': glavniTelefon(znanje),
    '{{EMAIL}}': znanje.opce?.email ?? '',
    '{{SPORNI}}': (sporniPodaci ?? []).map((t) => `- ${t}`).join('\n'),
    '{{ZNANJE}}': JSON.stringify(sadrzaj),
  };
  let prompt = predlozak;
  for (const [k, v] of Object.entries(zamjene)) prompt = prompt.split(k).join(v);
  const ostalo = prompt.match(/\{\{[A-Z]+\}\}/);
  if (ostalo) throw new Error(`Predložak ima nepopunjeno mjesto ${ostalo[0]}`);
  return prompt;
}

/** Samo za Node.js (skripte i testovi) */
export async function ucitajPredlozak() {
  const { readFile } = await import('node:fs/promises');
  return readFile(new URL('./sistemski-prompt.md', import.meta.url), 'utf8');
}
