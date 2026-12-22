/**
 * Découpage en régions par fusions successives.
 *
 * On part de miettes de couleur presque uniforme, puis on fusionne toujours la paire de
 * voisines dont la disparition coûte le moins à l'image (critère de Mumford-Shah) :
 *     aires × écart de couleur² / longueur de la frontière commune.
 * Un œil sombre sur un visage coûte cher, donc il survit ; un reflet dans l'herbe, non.
 * L'ordre des fusions est gardé : on peut ensuite s'arrêter à n'importe quel nombre de zones.
 */

export interface Regions {
  /** Région de départ de chaque pixel (-1 sur un trait d'encre). */
  graine: Int32Array;
  nombre: number;
  /** Fusions dans l'ordre : enfant puis parent. */
  fusions: Int32Array;
  aire: Float64Array;
  L: Float64Array;
  a: Float64Array;
  b: Float64Array;
}

export function racine(parent: Int32Array, i: number): number {
  while (parent[i] !== i) {
    parent[i] = parent[parent[i]];
    i = parent[i];
  }
  return i;
}

/** Tas binaire : donne toujours l'élément de coût minimal. */
class Tas {
  private c = new Float32Array(1 << 16);
  private p = new Int32Array(1 << 16);
  private q = new Int32Array(1 << 16);
  n = 0;
  cout = 0; de = 0; vers = 0;

  ajouter(cout: number, p: number, q: number) {
    if (this.n === this.c.length) {
      const g = this.n * 2;
      const c = new Float32Array(g), a = new Int32Array(g), b = new Int32Array(g);
      c.set(this.c); a.set(this.p); b.set(this.q);
      this.c = c; this.p = a; this.q = b;
    }
    let i = this.n++;
    while (i > 0) {
      const m = (i - 1) >> 1;
      if (this.c[m] <= cout) break;
      this.c[i] = this.c[m]; this.p[i] = this.p[m]; this.q[i] = this.q[m];
      i = m;
    }
    this.c[i] = cout; this.p[i] = p; this.q[i] = q;
  }

  retirer() {
    this.cout = this.c[0]; this.de = this.p[0]; this.vers = this.q[0];
    const n = --this.n;
    const c = this.c[n], p = this.p[n], q = this.q[n];
    let i = 0;
    for (;;) {
      let f = 2 * i + 1;
      if (f >= n) break;
      if (f + 1 < n && this.c[f + 1] < this.c[f]) f++;
      if (this.c[f] >= c) break;
      this.c[i] = this.c[f]; this.p[i] = this.p[f]; this.q[i] = this.q[f];
      i = f;
    }
    this.c[i] = c; this.p[i] = p; this.q[i] = q;
  }
}

export interface ReglagesDecoupe {
  /** Écart Lab sous lequel deux pixels voisins sont d'emblée réunis. */
  seuil: number;
  /** Importance de chaque pixel (les textures répétitives comptent moins). */
  importance: Float32Array;
  /** Traits d'encre : ils séparent les régions sans en faire partie. */
  traits: Uint8Array | null;
}

export function decouper(lab: Float32Array, w: number, h: number, o: ReglagesDecoupe): Regions {
  const n = w * h;
  const { traits } = o;
  const parent = new Int32Array(n), aire = new Float64Array(n);
  const L = new Float64Array(n), a = new Float64Array(n), b = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    parent[i] = i; aire[i] = 1;
    L[i] = lab[i]; a[i] = lab[n + i]; b[i] = lab[2 * n + i];
  }
  const ecart2 = (p: number, q: number) => (L[p] - L[q]) ** 2 + (a[p] - a[q]) ** 2 + (b[p] - b[q]) ** 2;
  const unir = (p: number, q: number) => {
    if (aire[p] < aire[q]) { const t = p; p = q; q = t; }
    const s = aire[p] + aire[q], t = aire[q] / s;
    L[p] += (L[q] - L[p]) * t; a[p] += (a[q] - a[p]) * t; b[p] += (b[q] - b[p]) * t;
    aire[p] = s; parent[q] = p;
  };

  // 1. Miettes de départ : on réunit les pixels voisins des plus semblables aux moins semblables.
  const SEAUX = 256;
  const compte = new Uint32Array(SEAUX + 1);
  const seau = new Uint8Array(n * 2);
  for (let i = 0; i < n; i++) {
    const x = i % w;
    const v = x < w - 1 ? Math.min(SEAUX - 1, Math.sqrt(ecart2(i, i + 1)) * 6) | 0 : SEAUX - 1;
    const u = i + w < n ? Math.min(SEAUX - 1, Math.sqrt(ecart2(i, i + w)) * 6) | 0 : SEAUX - 1;
    seau[2 * i] = v; seau[2 * i + 1] = u;
    compte[v + 1]++; compte[u + 1]++;
  }
  for (let s = 0; s < SEAUX; s++) compte[s + 1] += compte[s];
  const aretes = new Uint32Array(n * 2);
  for (let e = 0; e < n * 2; e++) aretes[compte[seau[e]]++] = e;
  const seuil2 = o.seuil * o.seuil;
  for (const aireMin of [0, 5]) {
    for (let k = 0; k < aretes.length; k++) {
      const e = aretes[k], i = e >> 1;
      const j = e & 1 ? i + w : i + 1;
      if (j >= n || (!(e & 1) && i % w === w - 1)) continue;
      if (traits && (traits[i] || traits[j])) continue;
      const p = racine(parent, i), q = racine(parent, j);
      if (p === q) continue;
      if (ecart2(p, q) < seuil2 || aire[p] < aireMin || aire[q] < aireMin) unir(p, q);
    }
  }

  // 2. Numérotation compacte. Sous les traits, chaque région s'étend jusqu'à rencontrer l'autre.
  const numero = new Int32Array(n).fill(-1);
  const graine = new Int32Array(n).fill(-1);
  let nombre = 0;
  for (let i = 0; i < n; i++) {
    if (traits && traits[i]) continue;
    const p = racine(parent, i);
    if (numero[p] < 0) {
      numero[p] = nombre;
      aire[nombre] = aire[p]; L[nombre] = L[p]; a[nombre] = a[p]; b[nombre] = b[p];
      nombre++;
    }
    graine[i] = numero[p];
  }
  if (traits) etendre(graine, w, h);

  // 3. Graphe de voisinage : longueur de frontière, réduite là où un trait sépare déjà.
  const voisins: Map<number, number>[] = Array.from({ length: nombre }, () => new Map());
  const poids = new Float64Array(nombre);
  for (let i = 0; i < n; i++) {
    const p = graine[i];
    if (p < 0) continue;
    poids[p] += o.importance[i];
    for (const j of [i + 1, i + w]) {
      if (j >= n || (j === i + 1 && j % w === 0)) continue;
      const q = graine[j];
      if (q === p || q < 0) continue;
      const lg = traits && (traits[i] || traits[j]) ? 0.12 : 1;
      voisins[p].set(q, (voisins[p].get(q) ?? 0) + lg);
      voisins[q].set(p, (voisins[q].get(p) ?? 0) + lg);
    }
  }
  const cout = (p: number, q: number, lg: number) => {
    const importance = (poids[p] + poids[q]) / (aire[p] + aire[q]);
    return ((aire[p] * aire[q]) / (aire[p] + aire[q])) * (ecart2(p, q) + 1.5) * importance / lg;
  };
  const chef = new Int32Array(nombre);
  for (let i = 0; i < nombre; i++) chef[i] = i;
  const tas = new Tas();
  for (let p = 0; p < nombre; p++) for (const [q, lg] of voisins[p]) if (q > p) tas.ajouter(cout(p, q, lg), p, q);

  const res: Regions = {
    graine, nombre, fusions: new Int32Array(0),
    aire: aire.slice(0, nombre), L: L.slice(0, nombre), a: a.slice(0, nombre), b: b.slice(0, nombre),
  };
  const fusions: number[] = [];
  while (tas.n > 0) {
    tas.retirer();
    let p = racine(chef, tas.de), q = racine(chef, tas.vers);
    if (p === q) continue;
    const lg = voisins[p].get(q);
    if (lg === undefined) continue;
    const reel = cout(p, q, lg);
    // Le coût a pu monter depuis son calcul : on le remet dans la file à sa vraie place.
    if (reel > tas.cout * 1.02 + 1e-3) { tas.ajouter(reel, p, q); continue; }
    if (voisins[p].size < voisins[q].size) { const t = p; p = q; q = t; }
    const s = aire[p] + aire[q], t = aire[q] / s;
    L[p] += (L[q] - L[p]) * t; a[p] += (a[q] - a[p]) * t; b[p] += (b[q] - b[p]) * t;
    aire[p] = s; poids[p] += poids[q]; chef[q] = p;
    fusions.push(q, p);
    voisins[p].delete(q);
    for (const [v, l] of voisins[q]) {
      if (v === p) continue;
      const nl = (voisins[p].get(v) ?? 0) + l;
      voisins[p].set(v, nl);
      voisins[v].delete(q);
      voisins[v].set(p, nl);
      tas.ajouter(cout(p, v, nl), p, v);
    }
    voisins[q].clear();
  }
  res.fusions = Int32Array.from(fusions);
  return res;
}

/** Remplit les pixels à -1 avec l'étiquette la plus proche, en élargissant pas à pas. */
export function etendre(carte: Int32Array, w: number, h: number): void {
  const n = w * h;
  let front: number[] = [];
  for (let i = 0; i < n; i++) if (carte[i] >= 0) {
    const x = i % w;
    if ((x > 0 && carte[i - 1] < 0) || (x < w - 1 && carte[i + 1] < 0) || (i >= w && carte[i - w] < 0) || (i + w < n && carte[i + w] < 0)) front.push(i);
  }
  while (front.length) {
    const suite: number[] = [];
    for (const i of front) {
      const x = i % w;
      const essai = (j: number) => { if (carte[j] < 0) { carte[j] = carte[i]; suite.push(j); } };
      if (x > 0) essai(i - 1);
      if (x < w - 1) essai(i + 1);
      if (i >= w) essai(i - w);
      if (i + w < n) essai(i + w);
    }
    front = suite;
  }
}

/** Rejoue les fusions jusqu'à `cible` régions. */
export function couper(r: Regions, cible: number) {
  const chef = new Int32Array(r.nombre);
  for (let i = 0; i < r.nombre; i++) chef[i] = i;
  const aire = r.aire.slice(), L = r.L.slice(), a = r.a.slice(), b = r.b.slice();
  const nb = Math.min(r.fusions.length / 2, Math.max(0, r.nombre - cible));
  for (let k = 0; k < nb; k++) {
    const q = r.fusions[2 * k], p = r.fusions[2 * k + 1];
    const s = aire[p] + aire[q], t = aire[q] / s;
    L[p] += (L[q] - L[p]) * t; a[p] += (a[q] - a[p]) * t; b[p] += (b[q] - b[p]) * t;
    aire[p] = s; chef[q] = p;
  }
  const numero = new Int32Array(r.nombre).fill(-1);
  const lab: [number, number, number][] = [], aires: number[] = [];
  const vers = new Int32Array(r.nombre);
  for (let i = 0; i < r.nombre; i++) {
    const p = racine(chef, i);
    if (numero[p] < 0) { numero[p] = lab.length; lab.push([L[p], a[p], b[p]]); aires.push(aire[p]); }
    vers[i] = numero[p];
  }
  const carte = new Int32Array(r.graine.length);
  for (let i = 0; i < carte.length; i++) carte[i] = r.graine[i] < 0 ? 0 : vers[r.graine[i]];
  return { carte, lab, aires };
}
