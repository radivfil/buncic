// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { rm } from 'node:fs/promises';
import { panelUProdukciji, preview } from './src/siteMode.mjs';

/** CMS paneli (admin i urednik) nemaju prijavu, pa se iz produkcijskog builda izbacuju (public/admin i public/urednik ostaju za lokalni rad). @type {import('astro').AstroIntegration} */
const bezPanela = {
  name: 'bez-panela',
  hooks: {
    'astro:build:done': ({ dir }) => Promise.all(['admin/', 'urednik/'].map((mapa) => rm(new URL(mapa, dir), { recursive: true, force: true }))),
  },
};

// Statički build za Cloudflare Pages (build naredba: npm run build, izlaz: dist)
export default defineConfig({
  // Produkcijska domena: JEDINO mjesto (canonical, og:url, sitemap, robots.txt i schema.org čitaju je preko Astro.site).
  // Odluka www ili bez www je otvorena (docs/napomene-za-kasnije.md, pitanje za Filipa 11).
  site: 'https://buncic.hr',
  trailingSlash: 'ignore',
  // CSS se ugrađuje u HTML: nema zasebnog render-blocking zahtjeva (bolji FCP/LCP na mobitelu)
  build: { inlineStylesheets: 'always' },
  vite: {
    plugins: [tailwindcss()],
  },
  // Sitemap samo u produkciji; u preview načinu stranica se ne smije indeksirati (src/siteMode.mjs)
  integrations: preview ? [] : [sitemap({ i18n: undefined, filter: (url) => !url.includes('/404') }), ...(panelUProdukciji ? [] : [bezPanela])],
});
