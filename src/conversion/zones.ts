/** Des régions brutes à des zones qu'un doigt peut toucher. */
import type { Lab } from './palette';
import { racine } from './segmentation';

export interface Decoupe {
  carte: Int32Array;
  /** Couleur de palette de chaque zone. */
  couleur: number[];
}

/** Longueurs de frontière entre zones ; `sousTrait` compte la part cachée par un trait. */
export function voisinage(carte: Int32Array, nombre: number, w: number, h: number, traits: Uint8Array | null) {
  const v: Map<number, { total: number; sousTrait: number }>[] = Array.from({ length: nombre }, () => new Map());
  const noter = (p: number, q: number, t: number) => {
    const e = v[p].get(q);
    if (e) { e.total++; e.sousTrait += t; } else v[p].set(q, { total: 1, sousTrait: t });
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, p = carte[i];
    if (x < w - 1 && carte[i + 1] !== p) {
      const t = traits && (traits[i] || traits[i + 1]) ? 1 : 0;
      noter(p, carte[i + 1], t); noter(carte[i + 1], p, t);
    }
    if (y < h - 1 && carte[i + w] !== p) {
      const t = traits && (traits[i] || traits[i + w]) ? 1 : 0;
      noter(p, carte[i + w], t); noter(carte[i + w], p, t);
    }
  }
  return v;
}

/** Réunit les voisines de même couleur, sauf si un trait du dessin les sépare. */
export function reunirMemeCouleur(d: Decoupe, w: number, h: number, traits: Uint8Array | null): Decoupe {
  const nombre = d.couleur.length;
  const chef = new Int32Array(nombre);
  for (let i = 0; i < nombre; i++) chef[i] = i;
  voisinage(d.carte, nombre, w, h, traits).forEach((m, p) => {
    for (const [q, e] of m) {
      if (q > p && d.couleur[p] === d.couleur[q] && e.sousTrait < 0.7 * e.total) {
        chef[racine(chef, p)] = racine(chef, q);
      }
    }
  });
  return compacter(d, (i) => racine(chef, i));
}

function compacter(d: Decoupe, chefDe: (i: number) => number): Decoupe {
  const numero = new Int32Array(d.couleur.length).fill(-1);
  const couleur: number[] = [];
  const vers = Int32Array.from(d.couleur, (_, z) => {
    const p = chefDe(z);
    if (numero[p] < 0) { numero[p] = couleur.length; couleur.push(d.couleur[p]); }
    return numero[p];
  });
  const carte = new Int32Array(d.carte.length);
  for (let i = 0; i < carte.length; i++) carte[i] = vers[d.carte[i]];
  return { carte, couleur };
}

/** Chaque pixel de bord prend l'avis de son entourage : les contours s'arrondissent. */
export function arrondir(carte: Int32Array, w: number, h: number, rayon: number, tours: number): Int32Array {
  const dx: number[] = [], dy: number[] = [];
  for (let y = -rayon; y <= rayon; y++) for (let x = -rayon; x <= rayon; x++) {
    if (x * x + y * y <= rayon * rayon + 0.5) { dx.push(x); dy.push(y); }
  }
  let src = carte;
  const ids = new Int32Array(dx.length), nb = new Int32Array(dx.length);
  for (let t = 0; t < tours; t++) {
    const out = src.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, p = src[i];
      if ((x === 0 || src[i - 1] === p) && (x === w - 1 || src[i + 1] === p)
        && (y === 0 || src[i - w] === p) && (y === h - 1 || src[i + w] === p)) continue;
      let k = 0;
      for (let d = 0; d < dx.length; d++) {
        // Au bord de l'image on prolonge, pour ne pas creuser les coins.
        const X = Math.min(w - 1, Math.max(0, x + dx[d])), Y = Math.min(h - 1, Math.max(0, y + dy[d]));
        const q = src[Y * w + X];
        let m = 0;
        while (m < k && ids[m] !== q) m++;
        if (m === k) { ids[k] = q; nb[k++] = 0; }
        nb[m]++;
      }
      let best = p, max = 0;
      for (let m = 0; m < k; m++) if (nb[m] > max || (nb[m] === max && ids[m] === p)) { max = nb[m]; best = ids[m]; }
      out[i] = best;
    }
    src = out;
  }
  return src;
}

/** Sépare les morceaux déconnectés d'une même zone (l'arrondi peut en couper une en deux). */
export function composantes(d: Decoupe, w: number, h: number): Decoupe & { aire: number[] } {
  const n = w * h;
  const carte = new Int32Array(n).fill(-1), pile = new Int32Array(n);
  const couleur: number[] = [], aire: number[] = [];
  for (let s = 0; s < n; s++) {
    if (carte[s] >= 0) continue;
    const id = couleur.length, z = d.carte[s];
    let fin = 1, lu = 0;
    pile[0] = s; carte[s] = id;
    while (lu < fin) {
      const i = pile[lu++], x = i % w;
      const essai = (j: number) => { if (carte[j] < 0 && d.carte[j] === z) { carte[j] = id; pile[fin++] = j; } };
      if (x > 0) essai(i - 1);
      if (x < w - 1) essai(i + 1);
      if (i >= w) essai(i - w);
      if (i + w < n) essai(i + w);
    }
    couleur.push(d.couleur[z]); aire.push(fin);
  }
  return { carte, couleur, aire };
}

/**
 * Distance de chaque pixel au bord de sa zone, au carré (Felzenszwalb et Huttenlocher).
 * Le bord de l'image compte aussi comme un bord.
 */
export function distances(carte: Int32Array, w: number, h: number): Float32Array {
  const INF = 1e9;
  const g = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, p = carte[i];
    const bord = x === 0 || y === 0 || x === w - 1 || y === h - 1
      || carte[i - 1] !== p || carte[i + 1] !== p || carte[i - w] !== p || carte[i + w] !== p;
    g[i] = bord ? 0 : INF;
  }
  const m = Math.max(w, h);
  const f = new Float64Array(m), v = new Int32Array(m), z = new Float64Array(m + 1);
  const ligne = (o: number, pas: number, lg: number) => {
    for (let i = 0; i < lg; i++) f[i] = g[o + i * pas];
    let k = 0;
    v[0] = 0; z[0] = -INF * 10; z[1] = INF * 10;
    for (let q = 1; q < lg; q++) {
      let s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); }
      v[++k] = q; z[k] = s; z[k + 1] = INF * 10;
    }
    k = 0;
    for (let q = 0; q < lg; q++) {
      while (z[k + 1] < q) k++;
      g[o + q * pas] = (q - v[k]) ** 2 + f[v[k]];
    }
  };
  for (let x = 0; x < w; x++) ligne(x, w, h);
  for (let y = 0; y < h; y++) ligne(y * w, 1, w);
  return g;
}

export interface Centre { x: number; y: number; rayon: number }

/** Point le plus éloigné des bords de chaque zone. */
export function centres(carte: Int32Array, nombre: number, w: number, h: number): Centre[] {
  const d = distances(carte, w, h);
  const res: Centre[] = Array.from({ length: nombre }, () => ({ x: 0, y: 0, rayon: -1 }));
  for (let i = 0; i < d.length; i++) {
    const c = res[carte[i]];
    if (d[i] > c.rayon) { c.rayon = d[i]; c.x = (i % w) + 0.5; c.y = ((i / w) | 0) + 0.5; }
  }
  for (const c of res) c.rayon = Math.sqrt(c.rayon) + 0.5;
  return res;
}

/**
 * Absorbe les zones trop petites ou trop fines dans la voisine de couleur la plus proche.
 * S'arrête quand toutes les zones peuvent contenir un cercle de rayon `rayonMin` (fixé par endroit).
 */
export function absorberPetites(
  d: Decoupe, palette: Lab[], w: number, h: number, rayonMin: Float32Array, traits: Uint8Array | null,
): Decoupe {
  let comp = composantes(d, w, h);
  for (let tour = 0; tour < 40; tour++) {
    const nombre = comp.couleur.length;
    const c = centres(comp.carte, nombre, w, h);
    const petites: number[] = [];
    for (let i = 0; i < nombre; i++) if (c[i].rayon < rayonMin[(c[i].y | 0) * w + (c[i].x | 0)]) petites.push(i);
    if (!petites.length || nombre === 1) return comp;
    petites.sort((p, q) => comp.aire[p] - comp.aire[q]);
    const v = voisinage(comp.carte, nombre, w, h, traits);
    const chef = new Int32Array(nombre);
    for (let i = 0; i < nombre; i++) chef[i] = i;
    const touche = new Uint8Array(nombre);
    for (const p of petites) {
      if (touche[p]) continue;
      let best = -1, note = Infinity;
      const perimetre = [...v[p].values()].reduce((s, e) => s + e.total, 0);
      for (const [q, e] of v[p]) {
        const a = palette[comp.couleur[p]], b = palette[comp.couleur[q]];
        const ecart = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        const contact = (e.total - 0.85 * e.sousTrait) / perimetre;
        const s = (ecart + 4) / (0.15 + contact);
        if (s < note) { note = s; best = q; }
      }
      if (best < 0) continue;
      // Une petite zone absorbée ne sert pas de cible dans le même tour.
      const cible = racine(chef, best);
      if (cible === p) continue;
      chef[p] = cible; touche[best] = 1;
    }
    // Réunir des voisines ne crée jamais de morceaux séparés : inutile de rechercher les composantes.
    const suite = reunirMemeCouleur(compacter(comp, (i) => racine(chef, i)), w, h, traits);
    const aire = new Array<number>(suite.couleur.length).fill(0);
    for (const z of suite.carte) aire[z]++;
    comp = { ...suite, aire };
  }
  return comp;
}

/**
 * Un œil, une pièce, un bouton : trop petits pour être touchés, mais sans eux l'image perd son sens.
 * On repère ces détails qui tranchent avec leur entourage et on les agrandit au lieu de les effacer.
 * Renvoie le poids à donner à chaque région dans le choix des couleurs.
 */
export function sauverDetails(
  carte: Int32Array, lab: Lab[], aires: number[], w: number, h: number, rayonMin: Float32Array, importance: Float32Array, exclu: Uint8Array, budget: number,
): Float32Array {
  const nombre = lab.length;
  const c = centres(carte, nombre, w, h);
  const v = voisinage(carte, nombre, w, h, null);
  // Les couleurs d'un visage (importance forte) comptent davantage, elles aussi.
  const poids = Float32Array.from(c, (p) => Math.max(1, importance[(p.y | 0) * w + (p.x | 0)]));
  const candidats: { id: number; note: number }[] = [];
  for (let i = 0; i < nombre; i++) {
    const ou = (c[i].y | 0) * w + (c[i].x | 0);
    if (exclu[ou] || c[i].rayon < 1.4 || c[i].rayon >= rayonMin[ou] + 1) continue;
    let s = 0, lg = 0;
    for (const [q, e] of v[i]) {
      s += e.total * Math.hypot(lab[i][0] - lab[q][0], lab[i][1] - lab[q][1], lab[i][2] - lab[q][2]);
      lg += e.total;
    }
    // Un liseré flou entre deux surfaces a une couleur intermédiaire : ce n'est pas un détail.
    if (aires[i] > 4.5 * Math.PI * c[i].rayon ** 2) continue;
    const autour = [...v[i].keys()];
    const d = (p: number, q: number) => Math.hypot(lab[p][0] - lab[q][0], lab[p][1] - lab[q][1], lab[p][2] - lab[q][2]);
    if (autour.some((p, k) => autour.some((q, l) => l > k && d(i, p) + d(i, q) < 1.2 * d(p, q)))) continue;
    const note = (s / lg) * Math.min(1.5, importance[ou]);
    if (note > 18) candidats.push({ id: i, note });
  }
  candidats.sort((a, b) => b.note - a.note);
  const sauves = candidats.slice(0, budget);
  const protege = new Uint8Array(nombre);
  for (const s of sauves) { protege[s.id] = 1; poids[s.id] = Math.max(3, poids[s.id]); }
  for (const { id } of sauves) {
    const { x, y, rayon } = c[id];
    const pas = Math.ceil(rayonMin[(y | 0) * w + (x | 0)] + 1 - rayon);
    // On élargit depuis le cœur du détail, sans déborder sur un autre détail sauvé.
    const r = Math.ceil(rayon) + pas + 6;
    const x0 = Math.max(1, (x | 0) - r), x1 = Math.min(w - 2, (x | 0) + r);
    const y0 = Math.max(1, (y | 0) - r), y1 = Math.min(h - 2, (y | 0) + r);
    for (let t = 0; t < pas; t++) {
      const ajout: number[] = [];
      for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
        const i = Y * w + X;
        if (carte[i] === id || protege[carte[i]]) continue;
        const cote = carte[i - 1] === id || carte[i + 1] === id || carte[i - w] === id || carte[i + w] === id;
        const angle = carte[i - w - 1] === id || carte[i - w + 1] === id || carte[i + w - 1] === id || carte[i + w + 1] === id;
        if (cote || (angle && t % 2)) ajout.push(i);
      }
      for (const i of ajout) carte[i] = id;
    }
  }
  return poids;
}
