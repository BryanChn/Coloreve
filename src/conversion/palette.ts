/** Choix des couleurs : k-means en Lab, avec un écart minimal garanti entre deux couleurs. */
import { ecart2000 } from './couleur';

export type Lab = [number, number, number];

/** La teinte compte double : une ombre brune doit rester brune, pas devenir bordeaux. */
const d2 = (p: Lab, q: Lab) => (p[0] - q[0]) ** 2 + 2 * ((p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2);

export function plusProche(centres: Lab[], c: Lab): number {
  let m = 0, dm = Infinity;
  for (let k = 0; k < centres.length; k++) {
    const d = d2(centres[k], c);
    if (d < dm) { dm = d; m = k; }
  }
  return m;
}

export function choisirPalette(couleurs: Lab[], aires: number[], k: number, ecartMin: number, accent?: Float32Array): Lab[] {
  // L'exposant laisse exister les petites touches (un regard, un ruban) face aux grands fonds.
  const poids = aires.map((a, i) => a ** 0.6 * (accent?.[i] ?? 1));
  const centres: Lab[] = [];
  /** Ajoute la couleur la plus mal représentée, si elle se distingue de toutes les autres. */
  const ajouter = (): boolean => {
    let m = -1, sm = 0;
    for (let i = 0; i < couleurs.length; i++) {
      let d = Infinity;
      for (const c of centres) d = Math.min(d, d2(c, couleurs[i]));
      const s = centres.length ? poids[i] * d : poids[i];
      if (s > sm && centres.every((c) => ecart2000(c, couleurs[i]) >= ecartMin)) { sm = s; m = i; }
    }
    if (m < 0) return false;
    centres.push([...couleurs[m]]);
    return true;
  };
  const affiner = (tours: number) => {
    for (let t = 0; t < tours; t++) {
      const s = centres.map(() => [0, 0, 0, 0]);
      couleurs.forEach((c, i) => {
        const j = s[plusProche(centres, c)], p = poids[i];
        j[0] += p * c[0]; j[1] += p * c[1]; j[2] += p * c[2]; j[3] += p;
      });
      s.forEach((v, j) => { if (v[3]) centres[j] = [v[0] / v[3], v[1] / v[3], v[2] / v[3]]; });
    }
  };
  for (let essai = 0; essai < 6; essai++) {
    while (centres.length < k && ajouter());
    affiner(8);
    if (!separer(centres, ecartMin)) break;
  }
  return centres;
}

/** Réunit les couleurs trop proches. Renvoie vrai s'il y en avait. */
function separer(centres: Lab[], ecartMin: number): boolean {
  let change = false;
  for (;;) {
    let mi = -1, mj = -1, dm = ecartMin;
    for (let i = 0; i < centres.length; i++) for (let j = i + 1; j < centres.length; j++) {
      const d = ecart2000(centres[i], centres[j]);
      if (d < dm) { dm = d; mi = i; mj = j; }
    }
    if (mi < 0) return change;
    const p = centres[mi], q = centres[mj];
    centres[mi] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
    centres.splice(mj, 1);
    change = true;
  }
}
