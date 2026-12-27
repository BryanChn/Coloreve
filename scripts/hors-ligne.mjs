// Vérifie le jeu construit, servi avec les en-têtes de vercel.json : hors ligne, mise à jour, sauvegarde de secours.
// npm run build, puis : node scripts/hors-ligne.mjs <image> <dossier des captures>
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { chromium, devices } from 'playwright-core';

const [image, sortie] = process.argv.slice(2);
mkdirSync(sortie, { recursive: true });
// Une copie, car le test simule une nouvelle version en modifiant un fichier.
const site = mkdtempSync(join(tmpdir(), 'coloreve-'));
cpSync('dist', site, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const entetes = Object.fromEntries(JSON.parse(readFileSync('vercel.json', 'utf8')).headers[0].headers.map((h) => [h.key, h.value]));
const serveur = createServer((q, r) => {
  const chemin = normalize(new URL(q.url, 'http://x').pathname);
  try {
    const f = join(site, chemin === '/' ? 'index.html' : chemin);
    const corps = readFileSync(f);
    r.writeHead(200, { ...entetes, 'Content-Type': TYPES[extname(f)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' }).end(corps);
  } catch { r.writeHead(404, entetes).end(); }
});
await new Promise((ok) => serveur.listen(0, ok));
const adresse = `http://localhost:${serveur.address().port}/`;
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const contexte = await nav.newContext({ ...devices['Pixel 7'], locale: 'fr-FR' });
const erreurs = [], dehors = [];
contexte.on('request', (r) => { if (/^http/.test(r.url()) && !r.url().startsWith(adresse)) dehors.push(r.url()); });
const ouvrir = async (c = contexte) => {
  const p = await c.newPage();
  p.on('pageerror', (e) => erreurs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text().slice(0, 300)); });
  await p.goto(adresse);
  await p.locator('.accueil').waitFor();
  return p;
};
const verifier = (vrai, quoi) => { console.log(vrai ? 'ok :' : 'ÉCHEC :', quoi); if (!vrai) erreurs.push(quoi); };
const colorier = async (p) => {
  await p.locator('#fichier').setInputFiles(image);
  await p.getByRole('button', { name: 'Continuer' }).tap();
  await p.locator('.apercu').waitFor({ timeout: 40_000 });
  await p.getByRole('button', { name: 'Colorier', exact: true }).tap();
  await p.locator('.toile').waitFor();
  await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Un indice' }).tap();
  await p.waitForTimeout(800);
  const b = await p.locator('.toile').boundingBox();
  await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  await p.waitForTimeout(900);
  return p.locator('.toile').getAttribute('aria-label');
};

let page = await ouvrir();
await page.evaluate(() => navigator.serviceWorker.ready);
const cdp = await contexte.newCDPSession(page);
const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
verifier(!installabilityErrors.filter((e) => e.errorId !== 'in-incognito').length, 'installable ' + JSON.stringify(installabilityErrors));

// Serveur éteint pour de bon : plus rien ne peut venir du réseau.
await page.close();
await contexte.setOffline(true);
serveur.closeAllConnections();
page = await ouvrir();
verifier(true, "s'ouvre sans internet");
const polices = await page.evaluate(async () => (await Promise.all(['20px Rosarivo', '16px "Figtree Variable"'].map((f) => document.fonts.load(f, 'abc')))).map((l) => l.length));
verifier(polices.every(Boolean), 'polices présentes hors ligne');
verifier((await colorier(page))?.includes('1 zones remplies'), 'importer et colorier sans internet');
await page.screenshot({ path: join(sortie, 'hors-ligne.png') });
await page.goBack();
await page.locator('.carte').waitFor();
await contexte.setOffline(false);
erreurs.splice(0, erreurs.length, ...erreurs.filter((e) => !/ERR_INTERNET_DISCONNECTED/.test(e)));

// Sauvegarde de secours, relue par un autre téléphone.
await page.getByRole('button', { name: 'Sauvegarder ou restaurer' }).tap();
await page.evaluate(() => { navigator.canShare = undefined; });
const [fichier] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Enregistrer une sauvegarde' }).tap()]);
const copie = join(sortie, 'sauvegarde.json');
await fichier.saveAs(copie);
await page.waitForTimeout(300);
await page.screenshot({ path: join(sortie, 'secours.png') });
console.log(`sauvegarde : ${fichier.suggestedFilename()}, ${(readFileSync(copie).length / 1e6).toFixed(2)} Mo pour un coloriage`);
const autre = await nav.newContext({ ...devices['iPhone 14'], locale: 'fr-FR' });
const page2 = await ouvrir(autre);
await page2.screenshot({ path: join(sortie, 'iphone.png') });
await page2.getByRole('button', { name: 'Sauvegarder ou restaurer' }).tap();
await page2.locator('#sauvegarde').setInputFiles(copie);
await page2.getByText('1 coloriage retrouvé').waitFor({ timeout: 8000 });
await page2.getByRole('button', { name: 'Fermer' }).tap();
await page2.locator('.carte .ouvrir').tap();
await page2.locator('.toile').waitFor();
verifier((await page2.locator('.toile').getAttribute('aria-label')).includes('1 zones remplies'), "l'autre téléphone reprend la partie");

// Une nouvelle version est prise au lancement suivant, sans perdre les coloriages.
await page.getByRole('button', { name: 'Fermer' }).tap();
const index = join(site, 'index.html'), sw = join(site, 'sw.js');
writeFileSync(index, readFileSync(index, 'utf8').replace('<title>', '<meta name="version" content="2"><title>'));
writeFileSync(sw, readFileSync(sw, 'utf8').replace(/VERSION = '\w+'/, "VERSION = 'nouvelle'"));
const version = (p) => p.locator('meta[name=version]').count();
await page.reload();
// Un doigt posé avant la fin du téléchargement : la page ne doit pas se recharger toute seule.
await page.locator('h1').tap();
for (let i = 0; i < 40 && !(await page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())?.waiting)); i++) await page.waitForTimeout(200);
verifier((await version(page)) === 0, 'la partie en cours garde son ancienne version');
// Fermer puis rouvrir, comme sur un téléphone. Recharger le même onglet ne suffit pas toujours (voir docs/ETAT.md).
await page.close();
page = await ouvrir();
await page.locator('meta[name=version]').waitFor({ state: 'attached', timeout: 10_000 });
await page.locator('.carte').waitFor();
verifier((await page.evaluate(() => caches.keys())).length === 1, 'nouvelle version prise, ancienne effacée, coloriage toujours là');

// Jeu jamais relancé, comme une appli laissée ouverte : la version suivante se propose au retour.
await page.getByRole('radio', { name: 'Bibliothèque' }).tap();
writeFileSync(index, readFileSync(index, 'utf8').replace('content="2"', 'content="3"'));
writeFileSync(sw, readFileSync(sw, 'utf8').replace("VERSION = 'nouvelle'", "VERSION = 'suivante'"));
await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const proposer = page.getByRole('button', { name: 'Mettre à jour' });
await proposer.waitFor({ timeout: 15_000 });
await page.screenshot({ path: join(sortie, 'nouvelle-version.png') });
verifier((await page.locator('meta[name=version]').getAttribute('content')) === '2', 'la nouvelle version attend un accord');
await proposer.tap();
await page.locator('meta[name=version][content="3"]').waitFor({ state: 'attached', timeout: 10_000 });
await page.locator('.carte').waitFor();
verifier(!(await proposer.count()), 'mise à jour prise au bouton, coloriage toujours là');

verifier(!dehors.length, 'aucune requête vers un autre site ' + dehors.join(' '));
// La bibliothèque aussi doit marcher sans internet.
await contexte.setOffline(true);
await page.getByRole('radio', { name: 'Bibliothèque' }).tap();
await page.locator('.theme .ouvrir').first().waitFor();
verifier(await page.evaluate(async () => { const l = [...document.querySelectorAll('.theme img')]; for (const i of l) { i.loading = 'eager'; await i.decode(); } return l.length === 55 && l.every((i) => i.naturalWidth > 0); }), 'les 55 vignettes présentes hors ligne');
await page.locator('.theme .ouvrir').nth(3).tap();
await page.locator('.toile').waitFor();
verifier(true, 'un dessin de la bibliothèque s’ouvre sans internet');

console.log(erreurs.length ? 'ERREURS :\n' + erreurs.join('\n') : 'aucune erreur');
await nav.close();
serveur.close();
process.exit(erreurs.length ? 1 : 0);
