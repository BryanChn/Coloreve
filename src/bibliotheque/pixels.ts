/** Outils du pixel art : tout se compte en carrés, sur une feuille de 45 sur 64. */
import { HAUTEUR, LARGEUR, rect, type Crayon } from './crayon';

export const CARRE = 16, COLONNES = LARGEUR / CARRE, LIGNES = HAUTEUR / CARRE;

/** Un pavé de carrés. */
export const bloc = (d: Crayon, couleur: string, x: number, y: number, l = 1, h = 1) => d.pose(couleur, rect(x * CARRE, y * CARRE, l * CARRE, h * CARRE));

/** Une petite image écrite en lettres : chaque lettre est une couleur de `clef`, le point est transparent. */
export function image(d: Crayon, x: number, y: number, lignes: string[], clef: Record<string, string>, miroir = false) {
  lignes.forEach((l, j) => [...l].forEach((c, i) => { if (c !== '.' && c !== ' ') bloc(d, clef[c], x + (miroir ? l.length - 1 - i : i), y + j); }));
}
/** Comme `image`, mais seule la moitié gauche est écrite ; `axe` : la colonne du milieu n'est pas doublée. */
export const face = (d: Crayon, x: number, y: number, lignes: string[], clef: Record<string, string>, axe = true) =>
  image(d, x, y, lignes.map((l) => l + [...l].reverse().join('').slice(axe ? 1 : 0)), clef);

const SEUILS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Passage d'une couleur à l'autre par petits carrés mélangés, de haut en bas. */
export function trame(d: Crayon, couleurs: string[], x: number, y: number, l: number, h: number) {
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
    const t = ((j + 0.5) / h) * (couleurs.length - 1), k = Math.floor(t);
    bloc(d, couleurs[t - k > (SEUILS[(j % 4) * 4 + (i % 4)] + 0.5) / 16 ? k + 1 : k], x + i, y + j);
  }
}
