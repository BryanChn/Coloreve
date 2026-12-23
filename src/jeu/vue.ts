/** Position du dessin à l'écran : écran = dessin × e + (x, y), en pixels CSS. */
import type { Cadrage } from './partie';

export interface Vue { e: number; x: number; y: number }
export interface Cadre { largeur: number; hauteur: number }

/** Rayon à l'écran de la plus petite zone, au zoom maximal. */
export const RAYON_TOUCHABLE = 11;
/** Marge laissée autour du dessin agrandi, pour amener une zone du bord vers le milieu. */
const MARGE = 48;

export const echelleEntiere = (ecran: Cadre, dessin: Cadre) => Math.min(ecran.largeur / dessin.largeur, ecran.hauteur / dessin.hauteur);

export function echelleMax(ecran: Cadre, dessin: Cadre, plusPetitRayon: number) {
  return Math.max(3 * echelleEntiere(ecran, dessin), RAYON_TOUCHABLE / Math.max(0.5, plusPetitRayon));
}

export function borner(v: Vue, ecran: Cadre, dessin: Cadre, max: number): Vue {
  const min = echelleEntiere(ecran, dessin);
  const e = Math.min(max, Math.max(min, v.e));
  const axe = (pos: number, place: number, taille: number) => {
    if (taille <= place) return (place - taille) / 2;
    const marge = Math.min(MARGE, (e / min - 1) * 60);
    return Math.min(marge, Math.max(place - taille - marge, pos));
  };
  return { e, x: axe(v.x, ecran.largeur, dessin.largeur * e), y: axe(v.y, ecran.hauteur, dessin.hauteur * e) };
}

/** Change le zoom en gardant le même point du dessin sous le doigt. */
export function zoomer(v: Vue, px: number, py: number, facteur: number, max: number, min: number): Vue {
  const e = Math.min(max, Math.max(min, v.e * facteur)), f = e / v.e;
  return { e, x: px - (px - v.x) * f, y: py - (py - v.y) * f };
}

export function centrerSur(cx: number, cy: number, e: number, ecran: Cadre): Vue {
  return { e, x: ecran.largeur / 2 - cx * e, y: ecran.hauteur / 2 - cy * e };
}

export function versCadrage(v: Vue, ecran: Cadre, dessin: Cadre): Cadrage {
  return { cx: (ecran.largeur / 2 - v.x) / v.e, cy: (ecran.hauteur / 2 - v.y) / v.e, zoom: v.e / echelleEntiere(ecran, dessin) };
}
