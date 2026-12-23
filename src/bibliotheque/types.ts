import type { Crayon } from './crayon';

export interface Modele {
  /** Petit nom et teinte de chaque couleur, dans l'ordre des chiffres. */
  couleurs: Record<string, string>;
  /** Couleur posée partout au départ. */
  fond: string;
  /** Dessin en pixel art : côté d'un carré, en pixels de travail. Les zones gardent alors leurs angles droits. */
  carre?: number;
  dessiner: (d: Crayon) => void;
}
