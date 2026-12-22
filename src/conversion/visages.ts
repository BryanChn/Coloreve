/**
 * Détection de visages, entièrement sur le téléphone : aucune image ne sort d'ici.
 * Adaptation en TypeScript de pico.js (Nenad Markuš, licence MIT, github.com/tehnokv/picojs).
 * Le modèle (public/visages.bin, 240 Ko) vient du même projet.
 */

export interface Visage {
  x: number; y: number; taille: number;
  /** De 0 à 1 : une détection peu sûre ne reçoit qu'une partie des détails en plus. */
  confiance: number;
}

export function chercherVisages(modele: ArrayBuffer, gris: Uint8Array, w: number, h: number): Visage[] {
  const vue = new DataView(modele);
  const octets = new Int8Array(modele);
  let p = 8;
  const profondeur = vue.getInt32(p, true), arbres = vue.getInt32(p + 4, true);
  p += 8;
  const feuilles = 2 ** profondeur;
  const codes = new Int8Array(arbres * 4 * feuilles), notes = new Float32Array(arbres * feuilles), seuils = new Float32Array(arbres);
  for (let t = 0; t < arbres; t++) {
    codes.set(octets.subarray(p, p + 4 * feuilles - 4), t * 4 * feuilles + 4);
    p += 4 * feuilles - 4;
    for (let i = 0; i < feuilles; i++, p += 4) notes[t * feuilles + i] = vue.getFloat32(p, true);
    seuils[t] = vue.getFloat32(p, true);
    p += 4;
  }
  const noter = (ligne: number, colonne: number, s: number) => {
    const r = 256 * ligne, c = 256 * colonne;
    let o = 0;
    for (let t = 0, base = 0; t < arbres; t++, base += 4 * feuilles) {
      let k = 1;
      for (let j = 0; j < profondeur; j++) {
        const q = base + 4 * k;
        const a = gris[((r + codes[q] * s) >> 8) * w + ((c + codes[q + 1] * s) >> 8)];
        const b = gris[((r + codes[q + 2] * s) >> 8) * w + ((c + codes[q + 3] * s) >> 8)];
        k = 2 * k + (a <= b ? 1 : 0);
      }
      o += notes[feuilles * t + k - feuilles];
      if (o <= seuils[t]) return -1;
    }
    return o - seuils[arbres - 1];
  };

  const trouves: number[][] = [];
  for (let s = 28; s <= Math.min(w, h); s *= 1.15) {
    const pas = Math.max(1, (0.11 * s) | 0), marge = (s / 2 + 1) | 0;
    for (let y = marge; y <= h - marge; y += pas) for (let x = marge; x <= w - marge; x += pas) {
      const q = noter(y, x, s | 0);
      if (q > 0) trouves.push([x, y, s, q]);
    }
  }
  // Les détections qui se recouvrent désignent le même visage : on additionne leur confiance.
  trouves.sort((a, b) => b[3] - a[3]);
  const pris = new Uint8Array(trouves.length);
  const res: { x: number; y: number; taille: number; note: number }[] = [];
  trouves.forEach((a, i) => {
    if (pris[i]) return;
    let x = 0, y = 0, taille = 0, note = 0, n = 0;
    trouves.forEach((b, j) => {
      if (pris[j]) return;
      const cx = Math.min(a[0] + a[2] / 2, b[0] + b[2] / 2) - Math.max(a[0] - a[2] / 2, b[0] - b[2] / 2);
      const cy = Math.min(a[1] + a[2] / 2, b[1] + b[2] / 2) - Math.max(a[1] - a[2] / 2, b[1] - b[2] / 2);
      const inter = Math.max(0, cx) * Math.max(0, cy);
      if (inter / (a[2] ** 2 + b[2] ** 2 - inter) < 0.2) return;
      pris[j] = 1; x += b[0]; y += b[1]; taille += b[2]; note += b[3]; n++;
    });
    res.push({ x: x / n, y: y / n, taille: taille / n, note });
  });
  return res.filter((v) => v.note > 4).slice(0, 12)
    .map(({ x, y, taille, note }) => ({ x, y, taille, confiance: note > 12 ? 1 : 0.5 }));
}
