/** Repère les traits d'encre d'un dessin pour les afficher au lieu de les colorier. */
import { extremum } from './image';

export interface Traits {
  /** 1 là où passe un trait. */
  masque: Uint8Array;
  /** Opacité de l'encre, de 0 à 1, pour retracer un contour net. */
  encre: Float32Array;
  /** Part de l'image couverte par les traits. */
  part: number;
}

export function detecterTraits(lab: Float32Array, w: number, h: number): Traits {
  const n = w * h;
  const L = lab.subarray(0, n);
  // Une « fermeture » efface ce qui est sombre et fin. Ce qui disparaît est un trait ;
  // une grande surface noire (cheveux, nuit) résiste et reste une zone à colorier.
  const r = Math.max(2, Math.round(Math.max(w, h) * 0.0055));
  const ferme = extremum(extremum(L as Float32Array, w, h, r, 1), w, h, r, -1);
  const encre = new Float32Array(n);
  const coeur = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const creux = ferme[i] - L[i];
    const chroma = Math.hypot(lab[n + i], lab[2 * n + i]);
    if (creux < 9 || L[i] > 52 || chroma > 38) continue;
    encre[i] = Math.min(1, creux / Math.max(18, (ferme[i] - 12) * 0.8));
    if (creux > 24 && L[i] < 34) coeur[i] = 1;
  }
  // On garde les traits assez longs, reliés à un cœur vraiment noir.
  const masque = new Uint8Array(n), vu = new Uint8Array(n);
  const pile = new Int32Array(n);
  const longueurMin = Math.max(w, h) * 0.012;
  let total = 0;
  for (let d = 0; d < n; d++) {
    if (!coeur[d] || vu[d]) continue;
    let fin = 0, lu = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
    pile[fin++] = d; vu[d] = 1;
    while (lu < fin) {
      const i = pile[lu++], x = i % w, y = (i / w) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const j = Y * w + X;
        if (!vu[j] && encre[j] > 0.45) { vu[j] = 1; pile[fin++] = j; }
      }
    }
    if (Math.max(x1 - x0, y1 - y0) < longueurMin) continue;
    for (let k = 0; k < fin; k++) masque[pile[k]] = 1;
    total += fin;
  }
  // L'encre ne subsiste que contre un trait conservé.
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!encre[i] || masque[i]) continue;
    const pres = (x > 0 && masque[i - 1]) || (x < w - 1 && masque[i + 1]) || (y > 0 && masque[i - w]) || (y < h - 1 && masque[i + w]);
    if (!pres) encre[i] = 0;
  }
  return { masque, encre, part: total / n };
}
