/** Vocabulaire partagé par toute la conversion « image vers coloriage ». */

export type Niveau = 'doux' | 'normal' | 'detaille';
export type Reglage = 'photo' | 'dessin';

export interface ImageRGBA {
  largeur: number;
  hauteur: number;
  /** 4 octets par pixel, comme ImageData.data. */
  pixels: Uint8ClampedArray;
}

export interface Options {
  niveau: Niveau;
  /** 'auto' laisse l'analyse choisir entre photo et dessin. */
  reglage: Reglage | 'auto';
}

export interface Zone {
  /** Indice dans la palette (le chiffre affiché est couleur + 1). */
  couleur: number;
  aire: number;
  /** Où poser le chiffre : le point le plus éloigné des bords. */
  x: number;
  y: number;
  /** Rayon du plus grand cercle qui tient dans la zone, en pixels de travail. */
  rayon: number;
  /** Contours fermés (x0, y0, x1, y1…), à remplir avec la règle « evenodd ». */
  boucles: Float32Array[];
}

export interface Coloriage {
  largeur: number;
  hauteur: number;
  reglage: Reglage;
  /** Vrai si l'image est du pixel art : les contours restent alors à angles droits. */
  pixelArt: boolean;
  /** Nombre de visages repérés (ils reçoivent plus de détails). */
  visages: number;
  /** Taille du plus grand visage, en pixels de travail ; 0 s'il n'y en a pas. */
  plusGrandVisage: number;
  palette: [number, number, number][];
  /** Petit nom de chaque couleur, pour un dessin de la bibliothèque. */
  noms?: string[];
  zones: Zone[];
  /** Numéro de zone de chaque pixel : sert à savoir quelle zone est touchée. */
  carte: Uint16Array;
  /** Frontières, chacune une seule fois : à tracer pour dessiner les contours. */
  frontieres: Float32Array[];
  /** Traits noirs du dessin d'origine, affichés par-dessus et jamais à colorier. */
  traits: Float32Array[];
}

export interface Etape {
  nom: string;
  ms: number;
}

/** Partie de l'image à garder, en proportion de sa largeur et de sa hauteur (de 0 à 1). */
export interface Cadre { x: number; y: number; l: number; h: number }

export interface Resultat {
  coloriage: Coloriage;
  /** L'image recadrée, telle qu'elle a été convertie. */
  original: Blob;
  ms: number;
}
