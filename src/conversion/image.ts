/** Préparation de l'image : taille de travail, exposition, lissage. */
import type { ImageRGBA } from './types';

/** Redimensionne : moyenne des pixels pour réduire, interpolation pour agrandir. */
export function redimensionner(src: ImageRGBA, largeur: number, hauteur: number): ImageRGBA {
  const { largeur: w, hauteur: h, pixels } = src;
  // Fond blanc sous la transparence (PNG détourés).
  const poidsX = poids(w, largeur), poidsY = poids(h, hauteur);
  const tmp = new Float32Array(largeur * h * 3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < largeur; x++) {
      const p = poidsX[x];
      let r = 0, g = 0, b = 0;
      for (let k = 0; k < p.w.length; k++) {
        const i = (y * w + p.debut + k) * 4;
        const alpha = pixels[i + 3] / 255, blanc = 255 * (1 - alpha), q = p.w[k];
        r += q * (pixels[i] * alpha + blanc);
        g += q * (pixels[i + 1] * alpha + blanc);
        b += q * (pixels[i + 2] * alpha + blanc);
      }
      const j = (y * largeur + x) * 3;
      tmp[j] = r; tmp[j + 1] = g; tmp[j + 2] = b;
    }
  }
  const out = new Uint8ClampedArray(largeur * hauteur * 4);
  for (let y = 0; y < hauteur; y++) {
    const p = poidsY[y];
    for (let x = 0; x < largeur; x++) {
      let r = 0, g = 0, b = 0;
      for (let k = 0; k < p.w.length; k++) {
        const j = ((p.debut + k) * largeur + x) * 3, q = p.w[k];
        r += q * tmp[j]; g += q * tmp[j + 1]; b += q * tmp[j + 2];
      }
      const i = (y * largeur + x) * 4;
      out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = 255;
    }
  }
  return { largeur, hauteur, pixels: out };
}

function poids(source: number, cible: number): { debut: number; w: number[] }[] {
  const pas = source / cible;
  const demi = Math.max(1, pas);
  return Array.from({ length: cible }, (_, i) => {
    const centre = (i + 0.5) * pas - 0.5;
    const debut = Math.max(0, Math.ceil(centre - demi));
    const fin = Math.min(source - 1, Math.floor(centre + demi));
    const w: number[] = [];
    let somme = 0;
    for (let s = debut; s <= fin; s++) {
      const v = Math.max(1e-6, 1 - Math.abs(s - centre) / demi);
      w.push(v);
      somme += v;
    }
    return { debut, w: w.map((v) => v / somme) };
  });
}

/** Étire en douceur la luminosité des photos ternes ou sombres. */
export function equilibrerLumiere(lab: Float32Array, n: number): void {
  const histo = new Uint32Array(101);
  for (let i = 0; i < n; i++) histo[Math.min(100, Math.max(0, Math.round(lab[i])))]++;
  const centile = (p: number) => {
    let cumul = 0;
    for (let v = 0; v <= 100; v++) if ((cumul += histo[v]) >= p * n) return v;
    return 100;
  };
  const bas = Math.min(centile(0.01), 20), haut = Math.max(centile(0.99), 75);
  const etire = (L: number) => Math.min(1, Math.max(0, (L - bas) / (haut - bas)));
  // Une photo sombre garde son ambiance mais ses ombres s'ouvrent un peu.
  const gamma = Math.min(1, Math.max(0.72, Math.log(0.42) / Math.log(Math.max(0.05, Math.min(0.95, etire(centile(0.5)))))));
  for (let i = 0; i < n; i++) {
    lab[i] = 4 + 94 * etire(lab[i]) ** gamma;
    lab[n + i] *= 1.08;
    lab[2 * n + i] *= 1.08;
  }
}

/** Filtre bilatéral : lisse les textures, garde les contours. `seulement` limite le calcul à un masque. */
export function lisser(lab: Float32Array, w: number, h: number, rayon: number, tolerance: number, seulement?: Uint8Array): Float32Array {
  const n = w * h;
  const out = new Float32Array(n * 3);
  const dec: number[] = [], spatial: number[] = [], dxs: number[] = [], dys: number[] = [];
  for (let dy = -rayon; dy <= rayon; dy++) {
    for (let dx = -rayon; dx <= rayon; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > rayon * rayon + 0.5) continue;
      dec.push(dy * w + dx); dxs.push(dx); dys.push(dy);
      spatial.push(Math.exp(-d2 / (0.6 * rayon * rayon)));
    }
  }
  const TAILLE = 512;
  const table = new Float32Array(TAILLE + 1);
  for (let i = 0; i < TAILLE; i++) table[i] = Math.exp((-i / TAILLE) * 4.5);
  const echelle = TAILLE / (9 * tolerance * tolerance);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (seulement && !seulement[i]) continue;
      const L = lab[i], a = lab[n + i], b = lab[2 * n + i];
      const bord = x < rayon || y < rayon || x >= w - rayon || y >= h - rayon;
      let sL = 0, sa = 0, sb = 0, s = 0;
      for (let k = 0; k < dec.length; k++) {
        if (bord) {
          const X = x + dxs[k], Y = y + dys[k];
          if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        }
        const j = i + dec[k];
        const vL = lab[j], va = lab[n + j], vb = lab[2 * n + j];
        const e = ((vL - L) ** 2 + (va - a) ** 2 + (vb - b) ** 2) * echelle;
        if (e >= TAILLE) continue;
        const q = spatial[k] * table[e | 0];
        sL += q * vL; sa += q * va; sb += q * vb; s += q;
      }
      out[i] = sL / s; out[n + i] = sa / s; out[2 * n + i] = sb / s;
    }
  }
  return out;
}

/** Moyenne glissante carrée, en temps constant par pixel. */
export function flouBoite(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  const passe = (de: Float32Array, vers: Float32Array, lignes: number, long: number, pasL: number, pas: number) => {
    for (let l = 0; l < lignes; l++) {
      const o = l * pasL;
      let s = 0, c = 0;
      for (let i = 0; i < Math.min(r, long); i++) { s += de[o + i * pas]; c++; }
      for (let i = 0; i < long; i++) {
        if (i + r < long) { s += de[o + (i + r) * pas]; c++; }
        if (i - r - 1 >= 0) { s -= de[o + (i - r - 1) * pas]; c--; }
        vers[o + i * pas] = s / c;
      }
    }
  };
  passe(src, tmp, h, w, w, 1);
  passe(tmp, out, w, h, 1, w);
  return out;
}

/** Minimum (signe = -1) ou maximum (signe = 1) sur un carré de côté 2r+1. */
export function extremum(src: Float32Array, w: number, h: number, r: number, signe: 1 | -1): Float32Array {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  const passe = (de: Float32Array, vers: Float32Array, lignes: number, long: number, pasL: number, pas: number) => {
    const file = new Int32Array(long);
    for (let l = 0; l < lignes; l++) {
      const o = l * pasL;
      let tete = 0, queue = 0;
      for (let i = 0; i < long + r; i++) {
        if (i < long) {
          const v = de[o + i * pas] * signe;
          while (queue > tete && de[o + file[queue - 1] * pas] * signe <= v) queue--;
          file[queue++] = i;
        }
        const c = i - r;
        if (c < 0) continue;
        while (file[tete] < c - r) tete++;
        vers[o + c * pas] = de[o + file[tete] * pas];
      }
    }
  };
  passe(src, tmp, h, w, w, 1);
  passe(tmp, out, w, h, 1, w);
  return out;
}
