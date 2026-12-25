// Découpe les images des dragons en zones et écrit les dessins de la bibliothèque.
// node scripts/dragons/decouper.mjs <dossier des images> [filtre]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { SCENES } from './scenes.mjs';

const [entree, filtre = ''] = process.argv.slice(2);
const serveur = await createServer({ server: { port: 0, hmr: false }, logLevel: 'error' });
await serveur.listen();
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
await Promise.all(SCENES.filter((s) => new RegExp(filtre).test(s.nom)).map(async (s) => {
  const page = await nav.newPage();
  page.on('pageerror', (e) => console.error(e.message));
  await page.goto(serveur.resolvedUrls.local[0] + 'preuve/dragons.html');
  await page.waitForFunction('window.decouper');
  const url = (k) => `data:image/png;base64,${readFileSync(join(entree, `${s.nom}.${k}.png`)).toString('base64')}`;
  const r = await page.evaluate((a) => window.decouper(...a), [url('image'), url('pieces'), s.libres, s.teintes]);
  const c = Object.entries(r.couleurs).map(([n, h]) => `${n}: '${h}'`).join(', ');
  writeFileSync(`src/bibliotheque/dessins/${s.nom}.ts`, `// Fabriqué par scripts/dragons : ne pas modifier à la main.\nimport type { ModelePlan } from '../types';\n\nexport default {\n  largeur: ${r.largeur}, hauteur: ${r.hauteur},\n  couleurs: { ${c} },\n  plan: '${r.plan}',\n} satisfies ModelePlan;\n`);
  console.log(`${s.nom} : ${r.zones} zones, ${Object.keys(r.couleurs).length} couleurs, ${Math.round(r.plan.length / 1024)} Ko`);
}));
await nav.close();
await serveur.close();
