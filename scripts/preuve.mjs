// Convertit un dossier d'images dans un vrai Chromium et range les résultats.
// node scripts/preuve.mjs <dossier images> <dossier sortie> [niveaux] [filtre] [ralenti]
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const [entree, sortie, niveaux = 'normal', filtre = '', ralenti = '1'] = process.argv.slice(2);
mkdirSync(sortie, { recursive: true });
const serveur = await createServer({ server: { port: 0 }, logLevel: 'error' });
await serveur.listen();
const adresse = serveur.resolvedUrls.local[0] + 'preuve/';
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const bilans = [];
const taches = readdirSync(entree).filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && new RegExp(filtre).test(f)).sort()
  .flatMap((f) => niveaux.split(',').map((niveau) => ({ f, niveau })));
const enParallele = Number(ralenti) > 1 ? 1 : 3;
await Promise.all(Array.from({ length: enParallele }, async () => {
  const page = await nav.newPage();
  page.on('pageerror', (e) => console.error(e.message));
  await page.goto(adresse);
  await page.waitForFunction('window.essayer');
  for (let t; (t = taches.shift());) {
    const nom = basename(t.f, extname(t.f));
    const b64 = readFileSync(join(entree, t.f)).toString('base64');
    const bilan = await page.evaluate(async ([d, niveau]) => {
      const blob = await (await fetch('data:image/*;base64,' + d)).blob();
      return window.essayer(blob, { niveau, reglage: 'auto' });
    }, [b64, t.niveau]);
    for (const id of ['vierge', 'colorie']) {
      const url = await page.evaluate((i) => document.getElementById(i).toDataURL('image/png'), id);
      writeFileSync(join(sortie, `${nom}.${t.niveau}.${id}.png`), Buffer.from(url.split(',')[1], 'base64'));
    }
    bilans.push({ nom, niveau: t.niveau, ...bilan });
    console.log(`${nom} [${t.niveau}] ${bilan.reglage}${bilan.pixelArt ? '/pixel' : ''} ${bilan.zones} zones ${bilan.couleurs} coul. rmin ${bilan.rayonMin.toFixed(1)} dE ${bilan.ecartMin.toFixed(1)} traits ${bilan.traits} visages ${bilan.visages} | ${bilan.ms} ms (pause ${bilan.pause}) : ${bilan.etapes}`);
  }
}));
writeFileSync(join(sortie, `bilan.${niveaux}.json`), JSON.stringify(bilans.sort((a, b) => a.nom.localeCompare(b.nom)), null, 1));
await nav.close();
await serveur.close();
