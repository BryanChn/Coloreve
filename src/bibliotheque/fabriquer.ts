/** D'un dessin de la bibliothèque à un coloriage jouable. */
import { tracerContours } from '../conversion/contours';
import type { Coloriage } from '../conversion/types';
import { centres, composantes, voisinage } from '../conversion/zones';
import { balayer, Crayon } from './crayon';
import { deplier, TEINTES } from './plan';
import type { Modele, ModelePlan } from './types';

/** Rayon minimal d'une zone : plus large que pour une photo, le dessin est fait pour ça. */
export const RAYON_MIN = 5.5;

export function fabriquer(m: Modele | ModelePlan): Coloriage {
  const noms = Object.keys(m.couleurs);
  if ('plan' in m) return assembler(m, noms, deplier(m.plan, m.largeur * m.hauteur, m.largeur), Array.from({ length: 256 }, (_, k) => k % TEINTES), m.largeur, m.hauteur, false, []);
  const d = new Crayon(m.fond, m.largeur, m.hauteur, m.carre), w = d.largeur, h = d.hauteur;
  m.dessiner(d);
  if (m.carre) d.pixeliser(m.carre);
  const rang = d.couleur.map((nom) => {
    const k = noms.indexOf(nom);
    if (k < 0) throw new Error(`Couleur « ${nom} » inconnue`);
    return k;
  });
  return assembler(m, noms, d.carte, rang, w, h, !!m.carre, d.traits);
}

/** Des formes brutes au coloriage : zones, contours, place des chiffres, palette. */
function assembler(m: { couleurs: Record<string, string> }, noms: string[], brut: Int32Array, rang: number[], w: number, h: number, carre: boolean, traits: Float32Array[]): Coloriage {
  const { carte, couleur, aire } = ramasser(brut, rang, w, h);
  // Une couleur entièrement recouverte n'a pas sa place dans la palette.
  const utiles = noms.map((_, k) => k).filter((k) => couleur.includes(k));
  const { boucles, frontieres } = tracerContours(carte, couleur.length, w, h, !carre);
  const pos = centres(carte, couleur.length, w, h);
  // Un chiffre ne se pose pas sous un trait d'encre, sauf s'il n'y a pas d'autre place.
  const libre = carte.slice();
  for (const t of traits) balayer(t, (i, j) => libre.fill(couleur.length, i, j), w, h);
  centres(libre, couleur.length + 1, w, h).forEach((c, i) => { if (i < pos.length && c.rayon >= RAYON_MIN) pos[i] = c; });
  return {
    largeur: w, hauteur: h, reglage: 'dessin', pixelArt: carre, visages: 0, plusGrandVisage: 0,
    palette: utiles.map((k) => rvb(m.couleurs[noms[k]])),
    noms: utiles.map((k) => noms[k]),
    zones: couleur.map((c, i) => ({ couleur: utiles.indexOf(c), aire: aire[i], x: pos[i].x, y: pos[i].y, rayon: pos[i].rayon, boucles: boucles[i] })),
    carte: Uint16Array.from(carte), frontieres, traits,
  };
}

const rvb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

/** Sépare les formes coupées en morceaux, puis donne les miettes à la voisine qui les touche le plus. */
function ramasser(brut: Int32Array, rang: number[], w: number, h: number) {
  let c = composantes({ carte: brut, couleur: rang }, w, h);
  for (;;) {
    const nombre = c.couleur.length, pos = centres(c.carte, nombre, w, h);
    const miettes = pos.map((p, i) => ({ i, r: p.rayon })).filter((p) => p.r < RAYON_MIN).sort((p, q) => p.r - q.r);
    if (!miettes.length || nombre === 1) return c;
    const v = voisinage(c.carte, nombre, w, h, null), vers = new Int32Array(nombre).map((_, i) => i), prise = new Uint8Array(nombre);
    for (const { i } of miettes) {
      if (prise[i]) continue;
      let mieux = -1, note = -1;
      for (const [q, { total }] of v[i]) {
        // À contact égal, une voisine de la même couleur est préférée : le raccord ne se verra pas.
        const n = total * (c.couleur[q] === c.couleur[i] ? 4 : 1);
        if (vers[q] === q && n > note) { note = n; mieux = q; }
      }
      if (mieux < 0) continue;
      vers[i] = mieux; prise[mieux] = 1;
    }
    c = composantes({ carte: c.carte.map((z) => vers[z]), couleur: c.couleur }, w, h);
  }
}
