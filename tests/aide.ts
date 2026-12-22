import type { Coloriage } from '../src/conversion/types';

/** Bandes verticales : `largeurs[i]` pixels de large, couleur `couleurs[i]`, 100 de haut. */
export function bandes(largeurs: number[], couleurs: number[]): Coloriage {
  const largeur = largeurs.reduce((a, b) => a + b), hauteur = 100;
  const carte = new Uint16Array(largeur * hauteur);
  let x0 = 0;
  const zones = largeurs.map((l, i) => {
    for (let y = 0; y < hauteur; y++) carte.fill(i, y * largeur + x0, y * largeur + x0 + l);
    const z = { couleur: couleurs[i], aire: l * hauteur, x: x0 + l / 2, y: 50, rayon: l / 2, boucles: [Float32Array.from([x0, 0, x0 + l, 0, x0 + l, 100, x0, 100])] };
    x0 += l;
    return z;
  });
  return {
    largeur, hauteur, carte, zones, reglage: 'photo', pixelArt: false, visages: 0, plusGrandVisage: 0, frontieres: [], traits: [],
    palette: Array.from({ length: Math.max(...couleurs) + 1 }, (_, i) => [i * 40, 100, 100] as [number, number, number]),
  };
}
