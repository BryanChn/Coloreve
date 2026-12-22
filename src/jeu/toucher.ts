/** Quelle zone vise un appui ? */
import type { Coloriage } from '../conversion/types';
import type { Partie } from './partie';

export function zoneSous(c: Coloriage, x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y);
  return i < 0 || j < 0 || i >= c.largeur || j >= c.hauteur ? -1 : c.carte[j * c.largeur + i];
}

/** Une zone plus petite que ça à l'écran (rayon, px) mérite de l'aide. */
const PETITE = 14;

/**
 * Un doigt cache ce qu'il vise. Si l'appui tombe à côté, on prend la zone de la bonne couleur la plus
 * proche : jusqu'à 20 px si elle est petite, 7 px sinon, pour ne pas remplir une zone non voulue.
 */
export function zoneVisee(p: Partie, x: number, y: number, echelle: number): { zone: number; x: number; y: number } {
  const c = p.coloriage, sous = zoneSous(c, x, y);
  if (sous >= 0 && p.estCible(sous)) return { zone: sous, x, y };
  for (let r = 2; r <= 20; r += 2) {
    const tours = Math.max(8, Math.round(r * 2));
    for (let k = 0; k < tours; k++) {
      const a = (k / tours) * 2 * Math.PI, X = x + (Math.cos(a) * r) / echelle, Y = y + (Math.sin(a) * r) / echelle;
      const z = zoneSous(c, X, Y);
      if (z >= 0 && p.estCible(z) && (r <= 7 || c.zones[z].rayon * echelle < PETITE)) return { zone: z, x: X, y: Y };
    }
  }
  return { zone: sous, x, y };
}
