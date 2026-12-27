// Joue une vraie partie dans Chromium au format téléphone, avec des appuis tactiles, et range des captures.
// npm run build, puis : node scripts/partie.mjs <image> <dossier sortie> [niveau] [ralenti du processeur]
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, devices } from 'playwright-core';
import { preview } from 'vite';

const [image, sortie, niveau = 'normal', ralenti = '1'] = process.argv.slice(2);
mkdirSync(sortie, { recursive: true });
const serveur = await preview({ preview: { port: 0 }, logLevel: 'error' });
const adresse = serveur.resolvedUrls.local[0];
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const contexte = await nav.newContext({ ...devices['Pixel 7'], locale: 'fr-FR' });
const page = await contexte.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
const cdp = await contexte.newCDPSession(page);
if (+ralenti > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +ralenti });
const photo = (nom) => page.screenshot({ path: join(sortie, nom + '.png') });
const verifier = (vrai, quoi) => { if (!vrai) { erreurs.push('ÉCHEC : ' + quoi); console.log('ÉCHEC :', quoi); } else console.log('ok :', quoi); };
const attendre = (ms) => page.waitForTimeout(ms);

/** Lit la sauvegarde du téléphone, sans passer par le code du jeu. */
const lireBase = () => page.evaluate(() => new Promise((ok) => {
  indexedDB.open('coloreve').onsuccess = (e) => {
    const t = e.target.result.transaction(['fiches', 'dessins', 'avancees']);
    const [f, d, a] = ['fiches', 'dessins', 'avancees'].map((n) => t.objectStore(n).getAll());
    t.oncomplete = () => {
      e.target.result.close();
      const c = d.result[0]?.coloriage;
      ok({ fiches: f.result.map(({ vignette, ...r }) => r), avancee: a.result[0], l: c?.largeur, h: c?.hauteur, zones: c?.zones.map(({ boucles, ...z }) => z) });
    };
  };
}));

await page.goto(adresse);
await page.getByRole('radio', { name: 'Mes coloriages' }).tap();
await page.getByText('Rien en cours').waitFor();
await photo('01-accueil-vide');
await page.locator('#fichier').setInputFiles(image);
await page.locator('.cadre').waitFor();
await photo('02-recadrer');
const debut = Date.now();
await page.getByRole('button', { name: 'Continuer' }).tap();
if (niveau !== 'normal') await page.getByRole('radio', { name: { doux: 'Doux', detaille: 'Détaillé' }[niveau] }).tap();
await attendre(150);
await photo('03-attente');
await page.locator('.apercu').waitFor({ timeout: 180_000 });
console.log(`conversion affichée en ${Date.now() - debut} ms (processeur ralenti ×${ralenti})`);
await photo('04-apercu');
await page.getByRole('button', { name: 'Voir une fois fini' }).tap();
await attendre(300);
await photo('05-apercu-fini');
await page.getByRole('button', { name: 'Colorier', exact: true }).tap();
await page.locator('.toile').waitFor();
await attendre(700);
await photo('06-debut');

let base = await lireBase();
const boite = await page.locator('.toile').boundingBox();
const min = Math.min(boite.width / base.l, boite.height / base.h);
/** Où se trouve une zone à l'écran, d'après le cadrage enregistré. */
const ecran = (z, cadrage) => {
  const { cx, cy, zoom } = cadrage ?? { cx: base.l / 2, cy: base.h / 2, zoom: 1 };
  return [boite.x + boite.width / 2 + (z.x - cx) * zoom * min, boite.y + boite.height / 2 + (z.y - cy) * zoom * min];
};
const faites = async () => (await lireBase()).avancee?.ordre.length ?? 0;
const dedans = ([x, y]) => x > boite.x + 2 && y > boite.y + 2 && x < boite.x + boite.width - 2 && y < boite.y + boite.height - 2;

// Difficulté : moyen au départ, le choix est retenu.
const mode = async (nom, capture) => {
  await page.getByRole('button', { name: /^Difficulté/ }).tap();
  await page.getByRole('radio', { name: nom, exact: true }).tap();
  await attendre(200);
  if (capture) await photo(capture);
  await page.getByRole('button', { name: 'Continuer' }).tap();
  await attendre(400);
};
const indice = page.getByRole('button', { name: 'Un indice' });
const ambre = () => page.locator('.toile').evaluate((el) => {
  const d = el.getContext('2d').getImageData(0, 0, el.width, el.height).data;
  let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i] === 248 && d[i + 1] === 205 && d[i + 2] === 138) n++;
  return n;
});
verifier((await ambre()) === 0, "aucune zone allumée à l'ouverture");
await page.locator('.pastille').nth(1).tap();
await attendre(400);
verifier((await ambre()) === 0, 'aucune zone allumée après le choix d’une couleur');
await photo('06b-couleur-choisie');
await mode('Facile', '06c-reglage');
await photo('06d-facile');
verifier((await ambre()) > 0 && await indice.isVisible(), 'facile : zones allumées et indices');
await page.reload();
await page.locator('.toile').waitFor();
await attendre(700);
verifier((await ambre()) > 0, 'la difficulté est retenue');
await mode('Difficile');
await photo('06e-difficile');
verifier((await ambre()) === 0 && !(await indice.isVisible()), 'difficile : ni zones allumées ni indices');
await mode('Moyen');
await page.locator('.pastille').first().tap();
await attendre(400);
verifier((await ambre()) === 0 && await indice.isVisible(), 'moyen : indices, sans zones allumées');

verifier((await faites()) === 0, 'changer de difficulté ne remplit rien');

// Mauvaise couleur : rien ne se remplit.
const autre = base.zones.filter((z) => z.couleur !== 0).sort((a, b) => b.rayon - a.rayon)[0];
await page.touchscreen.tap(...ecran(autre));
await attendre(200);
await photo('07-mauvaise-couleur');
verifier((await faites()) === 0, 'une mauvaise couleur ne remplit rien');

// Appui long : prend la couleur de la zone.
const [ax, ay] = ecran(autre);
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: ax, y: ay }] });
await attendre(600);
await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
verifier(await page.getByText(`Couleur ${autre.couleur + 1}`, { exact: true }).isVisible(), "l'appui long prend la couleur");
await page.touchscreen.tap(ax, ay);
await attendre(260);
await photo('08-etalement');
await attendre(900);
verifier((await faites()) === 1, "l'appui remplit la zone");

// Zoom à deux doigts, puis fermeture et retour.
for (let i = 0; i <= 12; i++) {
  await cdp.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: [{ x: 180 - i * 9, y: 380 - i * 9, id: 0 }, { x: 230 + i * 9, y: 430 + i * 9, id: 1 }] });
  await attendre(16);
}
await photo('09-pendant-zoom');
await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
await attendre(500);
await photo('10-zoom');
const avant = (await lireBase()).avancee;
verifier(avant.cadrage.zoom > 2, 'deux doigts agrandissent');
await page.reload();
await page.locator('.toile').waitFor();
await attendre(700);
await photo('11-apres-rechargement');
const apres = (await lireBase()).avancee;
verifier(JSON.stringify(apres.ordre) === JSON.stringify(avant.ordre) && apres.active === avant.active && Math.abs(apres.cadrage.zoom - avant.cadrage.zoom) < 0.01, 'la page rechargée rend la même partie');
await page.getByRole('button', { name: 'Voir tout' }).tap();
await attendre(800);

// Fluidité : intervalle entre deux images pendant un déplacement.
const saccade = async (nom) => {
  await page.evaluate(() => { window.__t = []; const f = (t) => { window.__t.push(t); window.__f = requestAnimationFrame(f); }; window.__f = requestAnimationFrame(f); });
  for (let i = 0; i <= 40; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: [{ x: 150 - i * 2, y: 380 - i * 2, id: 0 }, { x: 250 + i * 2, y: 430 + i * 2, id: 1 }] });
    await attendre(12);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await attendre(400);
  const d = await page.evaluate(() => { cancelAnimationFrame(window.__f); return window.__t.slice(1).map((v, i) => v - window.__t[i]).sort((a, b) => a - b); });
  console.log(`${nom} : image médiane ${d[d.length >> 1].toFixed(0)} ms, 95 % sous ${d[Math.floor(d.length * 0.95)].toFixed(0)} ms, pire ${d.at(-1).toFixed(0)} ms`);
  await page.getByRole('button', { name: 'Voir tout' }).tap();
  await attendre(800);
};
await saccade('zoom à deux doigts');

// Deux appuis coup sur coup : aucun ne se perd.
{
  const { avancee } = await lireBase();
  const cibles = base.zones.map((z, i) => ({ ...z, i })).filter((z) => z.couleur === avancee.active && !avancee.ordre.includes(z.i)).sort((a, b) => b.rayon - a.rayon).slice(0, 2);
  if (cibles.length === 2) {
    await Promise.all(cibles.map((z) => page.touchscreen.tap(...ecran(z, avancee.cadrage))));
    await attendre(500);
    verifier((await faites()) === avancee.ordre.length + 2, 'deux appuis coup sur coup comptent tous les deux');
  }
}

// Tout colorier : ce qui est visible d'abord, puis avec l'indice.
let captures = 0, indices = 0, sansProgres = 0;
for (let tour = 0; tour < 4000; tour++) {
  const { avancee } = await lireBase();
  const n = avancee.ordre.length;
  if (n === base.zones.length) break;
  if (n > base.zones.length * 0.5 && captures === 0) { captures++; await attendre(1200); await photo('12-moitie'); await mode('Difficile'); await mode('Moyen'); verifier((await faites()) === n, "changer de difficulté en cours garde l'avancée"); }
  const vues = base.zones.map((z, i) => ({ ...z, i })).filter((z) => z.couleur === avancee.active && !avancee.ordre.includes(z.i) && z.rayon * min * avancee.cadrage.zoom > 7 && dedans(ecran(z, avancee.cadrage)));
  if (vues.length) for (const z of vues) await page.touchscreen.tap(...ecran(z, avancee.cadrage));
  else {
    await page.getByRole('button', { name: 'Un indice' }).tap();
    await attendre(560);
    if (indices++ === 0) { await attendre(500); await photo('13-indice'); }
  }
  await attendre(30);
  sansProgres = (await faites()) > n ? 0 : sansProgres + 1;
  if (sansProgres > 6) { verifier(false, `bloqué à ${n} zones sur ${base.zones.length}`); await photo('bloque'); break; }
}
console.log(`${base.zones.length} zones, ${indices} indices`);
await attendre(1400);
await photo('14-lueur-finale');
await page.getByText('Boulettes').waitFor({ timeout: 8000 });
await attendre(1200);
await photo('15-fini');
await page.getByRole('button', { name: 'Comparer' }).tap();
await attendre(700);
await photo('16-comparer');
await page.evaluate(() => { navigator.canShare = undefined; });
const [image2] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }), page.getByRole('button', { name: "Garder l'image" }).tap()]);
await image2.saveAs(join(sortie, '17-image-gardee.jpg'));
verifier(true, 'image enregistrée : ' + image2.suggestedFilename());
await page.getByRole('button', { name: 'Mes coloriages' }).tap();
await attendre(700);
await page.getByRole('button', { name: /Options/ }).tap();
await page.locator('#collection').fill('Voyages');
await photo('18-options');
await page.getByRole('button', { name: 'Enregistrer' }).tap();
await attendre(400);
await page.getByRole('button', { name: 'Passer en mode jour' }).tap();
await photo('19-accueil-jour');
verifier((await lireBase()).fiches[0].collection === 'Voyages', 'rangé dans une collection');
await page.getByRole('button', { name: /Options/ }).tap();
await page.getByRole('button', { name: 'Supprimer' }).tap();
await photo('20-supprimer');
await page.getByRole('button', { name: 'Supprimer', exact: true }).tap();
await page.getByText('Rien en cours').waitFor();
verifier((await lireBase()).fiches.length === 0, 'supprimé');

// Une image illisible.
await page.locator('#fichier').setInputFiles({ name: 'casse.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('pas une image') });
await page.getByText("Je n'arrive pas à lire").waitFor({ timeout: 5000 });
await photo('21-illisible');

console.log(erreurs.length ? 'ERREURS :\n' + erreurs.join('\n') : 'aucune erreur');
await nav.close();
await serveur.close();
process.exit(erreurs.length ? 1 : 0);
