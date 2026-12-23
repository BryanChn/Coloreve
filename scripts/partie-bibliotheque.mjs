// Ouvre chaque dessin de la bibliothèque au format téléphone, puis en colorie un en entier avec des appuis tactiles.
// npm run build, puis : npm run partie-bibliotheque -- <dossier sortie> [identifiant du dessin à colorier]
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, devices } from 'playwright-core';
import { preview } from 'vite';

const [sortie, choisi = 'mythologie-pegase'] = process.argv.slice(2);
mkdirSync(sortie, { recursive: true });
const serveur = await preview({ preview: { port: 0 }, logLevel: 'error' });
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const contexte = await nav.newContext({ ...devices['Pixel 7'], locale: 'fr-FR', reducedMotion: 'reduce' });
const page = await contexte.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
const photo = (nom) => page.screenshot({ path: join(sortie, nom + '.png') });
const verifier = (vrai, quoi) => { console.log(vrai ? 'ok :' : 'ÉCHEC :', quoi); if (!vrai) erreurs.push('ÉCHEC : ' + quoi); };
const lire = () => page.evaluate(() => new Promise((ok) => {
  indexedDB.open('coloreve').onsuccess = (e) => {
    const t = e.target.result.transaction(['fiches', 'avancees']), [f, a] = ['fiches', 'avancees'].map((n) => t.objectStore(n).getAll());
    t.oncomplete = () => { e.target.result.close(); ok({ fiches: f.result.map(({ vignette, ...r }) => r), avancees: a.result }); };
  };
}));

await page.goto(serveur.resolvedUrls.local[0]);
await page.locator('.theme').first().waitFor();
await page.waitForFunction(() => [...document.querySelectorAll('.theme img')].slice(0, 6).every((i) => i.complete && i.naturalWidth));
await photo('01-bibliotheque');
const cartes = page.locator('.theme .ouvrir');
const nombre = await cartes.count();
verifier(nombre === 15, `${nombre} dessins affichés`);
await page.locator('.defile').evaluate((e) => { e.scrollTop = e.scrollHeight; });
await page.waitForTimeout(500);
await photo('02-bibliotheque-bas');

const durees = [];
for (let i = 0; i < nombre; i++) {
  const titre = await cartes.nth(i).locator('.titre').textContent(), debut = Date.now();
  await cartes.nth(i).tap();
  await page.locator('.toile').waitFor();
  durees.push(Date.now() - debut);
  verifier((await page.locator('h1').textContent()) === titre, `« ${titre} » s'ouvre`);
  await page.waitForTimeout(350);
  await photo(`03-${String(i + 1).padStart(2, '0')}`);
  await page.getByRole('button', { name: 'Mes coloriages' }).tap();
  await page.locator('.theme').first().waitFor();
}
console.log(`ouverture : ${Math.max(...durees)} ms au plus`);
await page.getByRole('radio', { name: 'Mes coloriages' }).tap();
await page.getByText('Rien en cours').waitFor();
verifier(true, 'un dessin seulement ouvert n’encombre pas « Mes coloriages »');
await page.getByRole('radio', { name: 'Bibliothèque' }).tap();

// Colorier un dessin en entier.
const carte = page.locator('.theme li', { has: page.locator(`img[src*="${choisi}"]`) }).locator('.ouvrir');
await carte.tap();
await page.locator('.toile').waitFor();
await page.waitForTimeout(400);
const { fiches } = await lire(), id = fiches.find((f) => f.modele === choisi).id;
const c = await page.evaluate((cle) => new Promise((ok) => {
  indexedDB.open('coloreve').onsuccess = (e) => {
    const r = e.target.result.transaction('dessins').objectStore('dessins').get(cle);
    r.onsuccess = () => { e.target.result.close(); const { largeur, hauteur, zones, noms } = r.result.coloriage; ok({ largeur, hauteur, noms, zones: zones.map(({ boucles, ...z }) => z) }); };
  };
}), id);
const b = await page.locator('.toile').boundingBox(), min = Math.min(b.width / c.largeur, b.height / c.hauteur);
verifier(await page.locator('.enmain .grand').textContent() === c.noms[0], `la couleur porte son nom : ${c.noms[0]}`);
const ou = (z, v) => { const { cx, cy, zoom } = v ?? { cx: c.largeur / 2, cy: c.hauteur / 2, zoom: 1 }; return [b.x + b.width / 2 + (z.x - cx) * zoom * min, b.y + b.height / 2 + (z.y - cy) * zoom * min]; };
const dedans = ([x, y]) => x > b.x + 2 && y > b.y + 2 && x < b.x + b.width - 2 && y < b.y + b.height - 2;
let sansProgres = 0, indices = 0, moitie = false;
for (;;) {
  const a = (await lire()).avancees.find((v) => v.id === id) ?? { ordre: [], active: 0, cadrage: null }, n = a.ordre.length;
  if (n === c.zones.length) break;
  if (!moitie && n > c.zones.length / 2) {
    moitie = true;
    await page.getByRole('button', { name: 'Voir tout' }).tap();
    await page.waitForTimeout(400);
    await photo('04-moitie');
    await page.getByRole('button', { name: 'Mes coloriages' }).tap();
    await page.waitForTimeout(500);
    await photo('05-en-cours');
    await carte.tap();
    await page.locator('.toile').waitFor();
    await page.waitForTimeout(300);
    verifier((await lire()).avancees.find((v) => v.id === id).ordre.length === n, 'la bibliothèque reprend le dessin là où il en était');
    continue;
  }
  const faites = new Set(a.ordre), vues = c.zones.filter((z, i) => z.couleur === a.active && !faites.has(i) && z.rayon * min * (a.cadrage?.zoom ?? 1) > 6 && dedans(ou(z, a.cadrage)));
  if (vues.length) for (const z of vues) await page.touchscreen.tap(...ou(z, a.cadrage));
  else { indices++; await page.getByRole('button', { name: 'Un indice' }).tap(); await page.waitForTimeout(40); }
  await page.waitForTimeout(30);
  sansProgres = ((await lire()).avancees.find((v) => v.id === id)?.ordre.length ?? 0) > n ? 0 : sansProgres + 1;
  if (sansProgres > 6) { verifier(false, `bloqué à ${n} zones sur ${c.zones.length}`); await photo('bloque'); break; }
}
console.log(`${c.zones.length} zones, ${indices} indices`);
await page.getByRole('button', { name: "Garder l'image" }).waitFor();
await page.waitForTimeout(500);
await photo('06-fini');
verifier(!(await page.getByRole('button', { name: 'Comparer' }).count()), 'pas de comparaison : il n’y a pas de photo');
await page.getByRole('button', { name: 'Mes coloriages' }).tap();
await page.waitForTimeout(500);
await page.getByRole('button', { name: 'Passer en mode jour' }).tap();
await carte.scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await photo('07-jour');
await page.getByRole('radio', { name: 'Mes coloriages' }).tap();
await page.getByText('Terminés').waitFor();
await photo('08-miens');

console.log(erreurs.length ? 'ERREURS :\n' + erreurs.join('\n') : 'aucune erreur');
await nav.close();
await serveur.close();
process.exit(erreurs.length ? 1 : 0);
