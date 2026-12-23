import type { Crayon } from './crayon';

export interface Modele {
  /** Petit nom et teinte de chaque couleur, dans l'ordre des chiffres. */
  couleurs: Record<string, string>;
  /** Couleur posée partout au départ. */
  fond: string;
  dessiner: (d: Crayon) => void;
}
