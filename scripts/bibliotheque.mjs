// Rend les dessins de la bibliothèque dans un vrai Chromium.
// npm run bibliotheque                       refait les vignettes du jeu (public/bibliotheque)
// npm run bibliotheque -- <dossier> [filtre] range chaque dessin, vierge et colorié, pour le regarder
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const [sortie, filtre = ''] = process.argv.slice(2);
const serveur = await createServer({ server: { port: 0, hmr: false }, logLevel: 'error' });
await serveur.listen();
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const page = await nav.newPage();
page.on('pageerror', (e) => console.error(e.message));
await page.goto(serveur.resolvedUrls.local[0] + 'preuve/bibliotheque.html');
await page.waitForFunction('window.atelier');
await page.evaluate(() => document.fonts.load('500 16px "Figtree Variable"', '0123456789'));
const ecrire = async (fichier, ...args) => {
  const url = await page.evaluate((a) => window.atelier.rendre(...a), args);
  writeFileSync(fichier, Buffer.from(url.split(',')[1], 'base64'));
};
mkdirSync(sortie ?? 'public/bibliotheque', { recursive: true });
for (const id of await page.evaluate(() => window.atelier.noms)) {
  if (!new RegExp(filtre).test(id)) continue;
  if (!sortie) { await ecrire(join('public/bibliotheque', id + '.webp'), id, 640, 'colorie', 'image/webp', 0.82); continue; }
  const b = await page.evaluate((i) => window.atelier.bilan(i), id);
  console.log(`${id} : ${b.zones} zones (${b.petites} petites), ${b.couleurs} couleurs, ${b.ms} ms\n  ${b.parCouleur}`);
  if (b.proches.length) console.log('  trop proches :', b.proches.join(', '));
  if (b.absentes.length) console.log('  jamais vues :', b.absentes.join(', '));
  await ecrire(join(sortie, id + '.colorie.png'), id, 1024, 'colorie');
  await ecrire(join(sortie, id + '.vierge.png'), id, 1024, 'vierge');
}
await nav.close();
await serveur.close();
