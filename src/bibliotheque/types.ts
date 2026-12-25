import type { Crayon } from './crayon';

export interface Modele {
  /** Petit nom et teinte de chaque couleur, dans l'ordre des chiffres. */
  couleurs: Record<string, string>;
  /** Couleur posée partout au départ. */
  fond: string;
  /** Taille de la feuille, si ce n'est pas la feuille habituelle. Garder à peu près les proportions 45 sur 64. */
  largeur?: number;
  hauteur?: number;
  /** Dessin en pixel art : côté d'un carré, en pixels de travail. Les zones gardent alors leurs angles droits. */
  carre?: number;
  dessiner: (d: Crayon) => void;
}

/** Dessin déjà découpé en zones, rangé tout fait (voir `plan.ts`). */
export interface ModelePlan {
  couleurs: Record<string, string>;
  largeur: number;
  hauteur: number;
  plan: string;
}
