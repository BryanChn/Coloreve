/** Devine la nature de l'image : photo ou dessin, et pixel art ou non. */
import type { Traits } from './traits';
import type { ImageRGBA } from './types';

export interface Analyse {
  /** Côté d'un « gros pixel » si l'image est du pixel art, sinon 0. */
  bloc: number;
  /** Part de pixels sans variation autour d'eux, hors blanc et noir purs. */
  aplats: number;
  /** Part de pixels au grain léger : bruit du capteur, matières, dégradés. */
  grain: number;
  /** La même, hors blanc et noir purs. */
  grainMilieu: number;
}

export function analyser(img: ImageRGBA): Analyse {
  const { largeur: w, hauteur: h, pixels: p } = img;
  const ecart = (i: number, j: number) =>
    Math.max(Math.abs(p[i * 4] - p[j * 4]), Math.abs(p[i * 4 + 1] - p[j * 4 + 1]), Math.abs(p[i * 4 + 2] - p[j * 4 + 2]));
  // Pour le pixel art : à quelles colonnes et lignes tombent les changements nets ?
  const cols = new Float64Array(w), ligs = new Float64Array(h);
  for (let y = 0; y < h - 1; y++) {
    for (let x = 0; x < w - 1; x++) {
      const i = y * w + x;
      const dx = ecart(i, i + 1), dy = ecart(i, i + w);
      if (dx > 24) cols[x + 1]++;
      if (dy > 24) ligs[y + 1]++;
    }
  }
  const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) lum[i] = 0.3 * p[4 * i] + 0.6 * p[4 * i + 1] + 0.1 * p[4 * i + 2];
  let grain = 0, grainMilieu = 0, plats = 0, milieu = 0, vus = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const g = Math.abs(4 * lum[i] - lum[i - 1] - lum[i + 1] - lum[i - w] - lum[i + w]);
    const leger = g > 1.5 && g < 20;
    vus++;
    if (leger) grain++;
    // Un ciel brûlé ou une nuit noire sont lisses aussi en photo : ils ne prouvent rien.
    if (lum[i] > 247 || lum[i] < 9) continue;
    milieu++;
    if (leger) grainMilieu++;
    if (g <= 1.5) plats++;
  }
  vus = Math.max(1, vus); milieu = Math.max(1, milieu);
  return { bloc: tailleDeBloc(cols, ligs), aplats: plats / milieu, grain: grain / vus, grainMilieu: grainMilieu / milieu };
}

/**
 * Une photo a du grain presque partout ; un dessin, non. On demande en plus de grands aplats ou de
 * l'encre, et dans le doute on répond « photo » : une peinture s'en sort très bien ainsi, alors
 * qu'une photo traitée en dessin se couvre de taches noires.
 * Seuils réglés sur 100 photos, 60 dessins et 18 peintures numériques.
 */
export function estDessin(a: Analyse, t: Traits): boolean {
  return a.grain < 0.31 && a.grainMilieu < 0.5 && (a.aplats > 0.7 || t.part > 0.008);
}

/** Plus grand pas b tel que presque tous les changements tombent sur une grille régulière. */
function tailleDeBloc(cols: Float64Array, ligs: Float64Array): number {
  const total = (t: Float64Array) => t.reduce((s, v) => s + v, 0);
  const tc = total(cols), tl = total(ligs);
  if (tc + tl < 50) return 0;
  const surGrille = (t: Float64Array, b: number) => {
    let max = 0;
    for (let phase = 0; phase < b; phase++) {
      let s = 0;
      for (let i = phase; i < t.length; i += b) s += t[i];
      max = Math.max(max, s);
    }
    return max;
  };
  for (let b = 40; b >= 3; b--) {
    if ((surGrille(cols, b) + surGrille(ligs, b)) / (tc + tl) > 0.93) return b;
  }
  return 0;
}
