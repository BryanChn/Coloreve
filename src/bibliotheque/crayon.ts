/**
 * Un petit carnet de dessin : des formes pleines, posées les unes sur les autres, avec le nom de leur couleur.
 * Tout est calculé, rien n'est tiré au sort : un même dessin donne toujours exactement les mêmes zones.
 */

/** Feuille habituelle des dessins, en pixels de travail. Un dessin peut en choisir une autre (`largeur`, `hauteur`). */
export const LARGEUR = 720, HAUTEUR = 1024;
/** Côté habituel d'un carré de pixel art. */
export const CARRE = 16;

/** Un point ; le troisième nombre vaut 1 pour un angle vif (formes) ou donne la largeur (rubans et traits). */
export type Point = readonly [number, number, number?];
/** Une forme fermée : x0, y0, x1, y1… */
export type Forme = number[];

// --- Formes ---

const FINESSE = 10;
function passage(pts: readonly Point[], i: number, ferme: boolean, sortie: number[]) {
  const n = pts.length, en = (k: number) => (ferme ? pts[(k + n) % n] : pts[Math.min(n - 1, Math.max(0, k))]);
  const a = en(i - 1), b = en(i), c = en(i + 1), e = en(i + 2);
  const k1 = ferme && b[2] ? 0 : 1 / 6, k2 = ferme && c[2] ? 0 : 1 / 6;
  const x1 = b[0] + (c[0] - a[0]) * k1, y1 = b[1] + (c[1] - a[1]) * k1, x2 = c[0] - (e[0] - b[0]) * k2, y2 = c[1] - (e[1] - b[1]) * k2;
  for (let s = 0; s < FINESSE; s++) {
    const t = s / FINESSE, u = 1 - t;
    sortie.push(u * u * u * b[0] + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * c[0], u * u * u * b[1] + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * c[1]);
  }
}

/** Forme fermée et souple qui passe par tous les points. */
export function courbe(...pts: Point[]): Forme {
  const r: number[] = [];
  for (let i = 0; i < pts.length; i++) passage(pts, i, true, r);
  return r;
}
/** Ligne souple, ouverte. */
export function ligne(pts: readonly Point[]): [number, number][] {
  const r: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) passage(pts, i, false, r);
  r.push(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  return Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i], r[2 * i + 1]]);
}
export const poly = (...pts: Point[]): Forme => pts.flatMap(([x, y]) => [x, y]);
export const rect = (x: number, y: number, l: number, h: number): Forme => [x, y, x + l, y, x + l, y + h, x, y + h];
export function ovale(x: number, y: number, a: number, b = a, angle = 0): Forme {
  const r: number[] = [], c = Math.cos(angle), s = Math.sin(angle);
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * 2 * Math.PI, u = a * Math.cos(t), v = b * Math.sin(t);
    r.push(x + u * c - v * s, y + u * s + v * c);
  }
  return r;
}
/** Rectangle aux coins arrondis. */
export function plaque(x: number, y: number, l: number, h: number, r: number): Forme {
  const f: number[] = [];
  for (const [cx, cy, a] of [[x + l - r, y + r, -90], [x + l - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]) {
    for (let k = 0; k <= 6; k++) { const t = ((a + k * 15) * Math.PI) / 180; f.push(cx + r * Math.cos(t), cy + r * Math.sin(t)); }
  }
  return f;
}
/** Tout ce qui est sous une crête souple, jusqu'en bas de la feuille, même d'une très grande. */
export function sous(crete: readonly Point[], bas = 3000): Forme {
  const l = ligne(crete);
  return [...l.flat(), l[l.length - 1][0], bas, l[0][0], bas];
}
/** Largeur au i-ème point d'une ligne souple, d'après celle donnée à chaque point de départ. */
function largeurEn(pts: readonly Point[], i: number) {
  const s = i / FINESSE, k = Math.min(pts.length - 2, Math.floor(s)), t = s - k, e = t * t * (3 - 2 * t);
  return (pts[k][2] ?? 1) * (1 - e) + (pts[k + 1][2] ?? 1) * e;
}
/** Contour d'une ligne épaisse. */
function border(l: readonly Point[]): Forme {
  const gauche: number[] = [], droite: [number, number][] = [];
  l.forEach(([x, y, w = 1], i) => {
    const p = l[Math.max(0, i - 1)], q = l[Math.min(l.length - 1, i + 1)], lg = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const nx = (-(q[1] - p[1]) / lg) * (w / 2), ny = ((q[0] - p[0]) / lg) * (w / 2);
    gauche.push(x + nx, y + ny); droite.push([x - nx, y - ny]);
  });
  return [...gauche, ...droite.reverse().flat()];
}
/** Bande souple dont la largeur est donnée à chaque point (troisième nombre). */
export const ruban = (...pts: Point[]): Forme => border(ligne(pts).map(([x, y], i): Point => [x, y, largeurEn(pts, i)]));
/** Feuille ou pétale : part de (x, y), pointe dans la direction `angle` ; `pli` la courbe d'un côté. */
export function feuille(x: number, y: number, longueur: number, largeur: number, angle: number, pli = 0): Forme {
  const c = Math.cos(angle), s = Math.sin(angle), r: number[] = [];
  const p = (u: number, v: number) => { const w = v + pli * 4 * (u / longueur) * (1 - u / longueur); r.push(x + u * c - w * s, y + u * s + w * c); };
  const demi = (t: number) => (largeur / 2) * Math.sin(Math.PI * t ** 0.85) ** 0.9;
  for (let i = 0; i < 16; i++) p((longueur * i) / 16, -demi(i / 16));
  for (let i = 16; i > 0; i--) p((longueur * i) / 16, demi(i / 16));
  return r;
}
/** Étoile à branches fines et creusées. */
export function etoile(x: number, y: number, r: number, branches = 4, creux = 0.3, angle = -Math.PI / 2): Forme {
  const f: number[] = [];
  for (let i = 0; i < branches * 2; i++) {
    const a = angle + (i * Math.PI) / branches, d = i % 2 ? r * creux : r;
    f.push(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  return f;
}
/** Part d'anneau, entre deux angles et deux rayons. */
export function secteur(x: number, y: number, r0: number, r1: number, a0: number, a1: number, aplati = 1): Forme {
  const f: number[] = [];
  for (let i = 0; i <= 24; i++) { const a = a0 + ((a1 - a0) * i) / 24; f.push(x + Math.cos(a) * r1, y + Math.sin(a) * r1 * aplati); }
  for (let i = 24; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / 24; f.push(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * aplati); }
  return f;
}

/** Suite de nombres entre 0 et 1, toujours la même pour une même graine. */
export function suite(graine: number) {
  return () => {
    graine = (graine + 0x6d2b79f5) | 0;
    let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- Dessin ---

type Matrice = readonly [number, number, number, number, number, number];
const composer = (m: Matrice, n: Matrice): Matrice => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];

export interface Place { angle?: number; echelle?: number; miroir?: boolean }

export class Crayon {
  /** Numéro de la forme visible à chaque pixel. */
  readonly carte: Int32Array;
  /** Couleur de chaque forme posée. */
  readonly couleur: string[] = [];
  /** Encre posée : une ligne et ses largeurs, ou une tache et son centre. `apres` : ce qui est posé ensuite la cache. */
  private encres: ({ ligne: Point[]; apres: number } | { tache: Forme; centre: Forme; apres: number })[] = [];
  private m: Matrice = [1, 0, 0, 1, 0, 0];
  private masque: Uint8Array | null = null;

  constructor(fond: string, readonly largeur = LARGEUR, readonly hauteur = HAUTEUR, readonly carre = CARRE) {
    this.carte = new Int32Array(largeur * hauteur);
    this.couleur.push(fond);
  }

  /** Pose une ou plusieurs formes ; chacune sera une zone (ou plusieurs, si une autre la coupe en deux). */
  pose(couleur: string, ...formes: Forme[]) {
    for (const f of formes) {
      const id = this.nouvelle(couleur);
      this.balayer(this.placer(f), (i, j) => {
        if (this.masque) { for (; i < j; i++) if (this.masque[i]) this.carte[i] = id; } else this.carte.fill(id, i, j);
      });
    }
  }

  /** Pose une forme avec une ombre du côté (dx, dy), et au besoin une lumière du côté opposé. */
  volume(forme: Forme, base: string, ombre: string, dx: number, dy: number, lumiere?: string, k = 0.7) {
    this.pose(base, forme);
    this.croissant(forme, ombre, dx, dy);
    if (lumiere) this.croissant(forme, lumiere, -dx * k, -dy * k);
  }
  /** Le bord d'une forme, du côté (dx, dy). */
  croissant(forme: Forme, couleur: string, dx: number, dy: number) {
    const id = this.nouvelle(couleur), dedans = new Uint8Array(this.largeur * this.hauteur);
    this.balayer(this.placer(forme.map((v, i) => v - (i % 2 ? dy : dx))), (i, j) => dedans.fill(1, i, j));
    this.balayer(this.placer(forme), (i, j) => { for (; i < j; i++) if (!dedans[i] && (!this.masque || this.masque[i])) this.carte[i] = id; });
  }

  /** Tout ce qui est dessiné dans `suite` reste à l'intérieur de la forme. */
  dans(forme: Forme, suite: () => void) {
    const avant = this.masque, m = new Uint8Array(this.largeur * this.hauteur);
    this.balayer(this.placer(forme), (i, j) => { for (; i < j; i++) m[i] = avant ? avant[i] : 1; });
    this.masque = m;
    suite();
    this.masque = avant;
  }

  /** Déplace, tourne, agrandit ou retourne ce qui est dessiné dans `suite`. */
  a(x: number, y: number, { angle = 0, echelle = 1, miroir = false }: Place, suite: () => void) {
    const avant = this.m, c = Math.cos(angle) * echelle, s = Math.sin(angle) * echelle;
    this.m = composer(avant, miroir ? [-c, -s, -s, c, x, y] : [c, s, -s, c, x, y]);
    suite();
    this.m = avant;
  }
  /** Dessine deux fois, de part et d'autre de la verticale `axe`. */
  symetrie(axe: number, suite: (cote: 1 | -1) => void) {
    suite(1);
    this.a(2 * axe, 0, { miroir: true }, () => suite(-1));
  }

  /** Trait d'encre, jamais à colorier. La largeur est donnée à chaque point. */
  trait(...pts: Point[]) {
    const k = Math.hypot(this.m[0], this.m[1]);
    this.encres.push({ apres: this.couleur.length, ligne: ligne(pts).map(([x, y], i) => { const [X, Y] = this.placer([x, y]); return [X, Y, largeurEn(pts, i) * k]; }) });
  }
  /** Tache d'encre pleine : une pupille, une narine. */
  encre(...formes: Forme[]) {
    for (const f of formes) {
      let x = 0, y = 0;
      for (let i = 0; i < f.length; i += 2) { x += f[i]; y += f[i + 1]; }
      this.encres.push({ tache: this.placer(f), centre: this.placer([(2 * x) / f.length, (2 * y) / f.length]), apres: this.couleur.length });
    }
  }
  /** Les contours d'encre encore visibles, une fois tout posé. */
  get traits(): Float32Array[] {
    const cache = (x: number, y: number, apres: number) => x >= 0 && y >= 0 && x < this.largeur && y < this.hauteur && this.carte[(y | 0) * this.largeur + (x | 0)] >= apres;
    return this.encres.flatMap((e) => {
      if ('tache' in e) return cache(e.centre[0], e.centre[1], e.apres) ? [] : [Float32Array.from(e.tache)];
      // Un trait en partie caché devient plusieurs bouts.
      const bouts: Point[][] = [[]];
      for (const p of e.ligne) if (cache(p[0], p[1], e.apres)) bouts.push([]); else bouts[bouts.length - 1].push(p);
      return bouts.filter((b) => b.length > 1).map((b) => Float32Array.from(border(b)));
    });
  }

  /** Transforme tout le dessin en carrés : chacun prend la couleur de son centre, et ceux qui se touchent ne font qu'une zone. */
  pixeliser(cote: number) {
    const rang = new Map<string, number>(), avant = this.carte.slice(), noms = [...this.couleur];
    this.couleur.length = 0;
    for (const n of noms) if (!rang.has(n)) { rang.set(n, this.couleur.length); this.couleur.push(n); }
    const milieu = (v: number, max: number) => Math.min(max - 1, Math.floor(v / cote) * cote + (cote >> 1));
    for (let y = 0; y < this.hauteur; y++) for (let x = 0; x < this.largeur; x++) this.carte[y * this.largeur + x] = rang.get(noms[avant[milieu(y, this.hauteur) * this.largeur + milieu(x, this.largeur)]])!;
  }

  private balayer(f: Forme, rendre: (debut: number, fin: number) => void) { balayer(f, rendre, this.largeur, this.hauteur); }
  private nouvelle(couleur: string) { this.couleur.push(couleur); return this.couleur.length - 1; }
  private placer(f: Forme): Forme {
    const [a, b, c, d, e, g] = this.m, r = new Array<number>(f.length);
    for (let i = 0; i < f.length; i += 2) { r[i] = a * f[i] + c * f[i + 1] + e; r[i + 1] = b * f[i] + d * f[i + 1] + g; }
    return r;
  }
}

/** Donne, ligne par ligne, les pixels dont le centre est dans la forme : de `debut` compris à `fin` exclu. */
export function balayer(f: ArrayLike<number>, rendre: (debut: number, fin: number) => void, largeur = LARGEUR, hauteur = HAUTEUR) {
  const n = f.length / 2;
  let haut = Infinity, bas = -Infinity;
  for (let i = 0; i < n; i++) { haut = Math.min(haut, f[2 * i + 1]); bas = Math.max(bas, f[2 * i + 1]); }
  const y0 = Math.max(0, Math.ceil(haut - 0.5)), y1 = Math.min(hauteur - 1, Math.floor(bas - 0.5));
  if (y1 < y0) return;
  const lignes: { x: number; s: number }[][] = Array.from({ length: y1 - y0 + 1 }, () => []);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, ax = f[2 * i], ay = f[2 * i + 1], bx = f[2 * j], by = f[2 * j + 1];
    if (ay === by) continue;
    const s = ay < by ? 1 : -1, h = Math.min(ay, by), b = Math.max(ay, by);
    for (let y = Math.max(y0, Math.ceil(h - 0.5)); y <= y1 && y + 0.5 < b; y++) lignes[y - y0].push({ x: ax + ((y + 0.5 - ay) * (bx - ax)) / (by - ay), s });
  }
  lignes.forEach((l, k) => {
    l.sort((p, q) => p.x - q.x);
    let tours = 0;
    for (let i = 0; i < l.length - 1; i++) {
      tours += l[i].s;
      if (!tours) continue;
      const debut = Math.max(0, Math.ceil(l[i].x - 0.5)), fin = Math.min(largeur, Math.ceil(l[i + 1].x - 0.5));
      if (fin > debut) rendre((k + y0) * largeur + debut, (k + y0) * largeur + fin);
    }
  });
}
