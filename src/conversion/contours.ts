/**
 * Contours vectoriels. Chaque frontière entre deux zones est extraite une seule fois,
 * adoucie une seule fois, puis partagée par les deux zones : aucun trou possible entre elles.
 */

interface Arc { points: Float32Array; gauche: number; droite: number; depart: number; arrivee: number }

export function tracerContours(carte: Int32Array, nombre: number, w: number, h: number, doux: boolean) {
  const W = w + 1, H = h + 1;
  const en = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : carte[y * w + x]);
  // Côtés présents autour de chaque coin de pixel : bit 0 = droite, 1 = bas, 2 = gauche, 3 = haut.
  const cotes = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const hg = en(x - 1, y - 1), hd = en(x, y - 1), bg = en(x - 1, y), bd = en(x, y);
    cotes[y * W + x] = (hd !== bd ? 1 : 0) | (bg !== bd ? 2 : 0) | (hg !== bg ? 4 : 0) | (hg !== hd ? 8 : 0);
  }
  const degre = (c: number) => (c & 1) + ((c >> 1) & 1) + ((c >> 2) & 1) + ((c >> 3) & 1);
  const coin = (i: number) => i === 0 || i === w || i === h * W || i === h * W + w;
  const pas = [1, W, -1, -W];
  const fait = new Uint8Array(W * H);
  const arcs: Arc[] = [];

  const suivre = (depart: number, dir: number) => {
    const pts = [depart];
    let i = depart, d = dir;
    const x = i % W, y = (i / W) | 0;
    // Zones de part et d'autre du premier côté, dans le sens de la marche.
    const [gauche, droite] = d === 0 ? [en(x, y - 1), en(x, y)] : d === 1 ? [en(x, y), en(x - 1, y)]
      : d === 2 ? [en(x - 1, y), en(x - 1, y - 1)] : [en(x - 1, y - 1), en(x, y - 1)];
    for (;;) {
      fait[i] |= 1 << d;
      i += pas[d];
      fait[i] |= 1 << ((d + 2) & 3);
      pts.push(i);
      if (i === depart || degre(cotes[i]) !== 2 || coin(i)) break;
      const reste = cotes[i] & ~(1 << ((d + 2) & 3));
      d = reste & 1 ? 0 : reste & 2 ? 1 : reste & 4 ? 2 : 3;
    }
    const brut = new Float32Array(pts.length * 2);
    pts.forEach((p, k) => { brut[2 * k] = p % W; brut[2 * k + 1] = (p / W) | 0; });
    const ferme = i === depart && degre(cotes[depart]) === 2 && !coin(depart);
    const surBord = gauche < 0 || droite < 0;
    arcs.push({ points: doux && !surBord ? adoucir(brut, ferme) : simplifier(brut, 0.01), gauche, droite, depart, arrivee: i });
  };
  for (const boucles of [false, true]) {
    for (let i = 0; i < W * H; i++) {
      const c = cotes[i];
      if (!c || (!boucles && degre(c) === 2 && !coin(i))) continue;
      for (let d = 0; d < 4; d++) if ((c >> d) & 1 && !((fait[i] >> d) & 1)) suivre(i, d);
    }
  }

  // Assemblage : pour chaque zone, on enchaîne ses arcs bout à bout.
  const parZone: { arc: Arc; inverse: boolean }[][] = Array.from({ length: nombre }, () => []);
  for (const arc of arcs) {
    if (arc.droite >= 0) parZone[arc.droite].push({ arc, inverse: false });
    if (arc.gauche >= 0) parZone[arc.gauche].push({ arc, inverse: true });
  }
  const boucles = parZone.map((liste) => {
    const parDepart = new Map<number, typeof liste>();
    const debut = (e: (typeof liste)[0]) => (e.inverse ? e.arc.arrivee : e.arc.depart);
    const fin = (e: (typeof liste)[0]) => (e.inverse ? e.arc.depart : e.arc.arrivee);
    for (const e of liste) {
      const l = parDepart.get(debut(e));
      if (l) l.push(e); else parDepart.set(debut(e), [e]);
    }
    const res: Float32Array[] = [];
    const pris = new Set<(typeof liste)[0]>();
    for (const e0 of liste) {
      if (pris.has(e0)) continue;
      const pts: number[] = [];
      let e: (typeof liste)[0] | undefined = e0;
      while (e) {
        pris.add(e);
        const p = e.arc.points, m = p.length / 2;
        for (let k = 0; k < m - 1; k++) {
          const j = e.inverse ? m - 1 - k : k;
          pts.push(p[2 * j], p[2 * j + 1]);
        }
        if (fin(e) === debut(e0)) break;
        e = parDepart.get(fin(e))?.find((s) => !pris.has(s));
      }
      res.push(Float32Array.from(pts));
    }
    return res;
  });
  return { boucles, frontieres: arcs.filter((a) => a.gauche >= 0 && a.droite >= 0).map((a) => a.points) };
}

/** Déplacement maximal d'un point de contour lors de l'adoucissement, en pixels. */
const ECART_MAX = 1.6;

/** Efface l'escalier des pixels ; les extrémités, partagées avec d'autres arcs, ne bougent pas. */
function adoucir(p: Float32Array, ferme: boolean): Float32Array {
  const n = p.length / 2;
  if (n < 4) return p;
  // Milieux des côtés : une diagonale en escalier devient déjà une droite.
  let q: Float32Array;
  if (ferme) {
    q = new Float32Array((n - 1) * 2);
    for (let i = 0; i < n - 1; i++) {
      q[2 * i] = (p[2 * i] + p[2 * i + 2]) / 2; q[2 * i + 1] = (p[2 * i + 1] + p[2 * i + 3]) / 2;
    }
  } else {
    q = new Float32Array((n + 1) * 2);
    q[0] = p[0]; q[1] = p[1];
    for (let i = 0; i < n - 1; i++) {
      q[2 * i + 2] = (p[2 * i] + p[2 * i + 2]) / 2; q[2 * i + 3] = (p[2 * i + 1] + p[2 * i + 3]) / 2;
    }
    q[2 * n] = p[2 * n - 2]; q[2 * n + 1] = p[2 * n - 1];
  }
  const m = q.length / 2;
  const origine = q;
  for (let t = 0; t < 30; t++) {
    const r = q.slice();
    for (let i = ferme ? 0 : 1; i < (ferme ? m : m - 1); i++) {
      const a = (i - 1 + m) % m, b = (i + 1) % m;
      r[2 * i] = 0.25 * q[2 * a] + 0.5 * q[2 * i] + 0.25 * q[2 * b];
      r[2 * i + 1] = 0.25 * q[2 * a + 1] + 0.5 * q[2 * i + 1] + 0.25 * q[2 * b + 1];
    }
    q = r;
  }
  // Jamais trop loin du tracé d'origine : deux contours proches ne doivent pas se croiser.
  for (let i = 0; i < m; i++) {
    const dx = q[2 * i] - origine[2 * i], dy = q[2 * i + 1] - origine[2 * i + 1];
    const k = Math.min(1, ECART_MAX / Math.max(1e-6, Math.hypot(dx, dy)));
    q[2 * i] = origine[2 * i] + dx * k; q[2 * i + 1] = origine[2 * i + 1] + dy * k;
  }
  if (ferme) {
    const r = new Float32Array(q.length + 2);
    r.set(q); r[q.length] = q[0]; r[q.length + 1] = q[1];
    q = r;
  }
  return simplifier(q, 0.12);
}

/** Douglas-Peucker : retire les points qui n'apportent rien à la forme. */
export function simplifier(p: Float32Array, tolerance: number): Float32Array {
  const n = p.length / 2;
  if (n < 3) return p;
  const garde = new Uint8Array(n);
  garde[0] = garde[n - 1] = 1;
  const pile = [0, n - 1];
  while (pile.length) {
    const b = pile.pop()!, a = pile.pop()!;
    const ax = p[2 * a], ay = p[2 * a + 1], dx = p[2 * b] - ax, dy = p[2 * b + 1] - ay;
    const lg = Math.hypot(dx, dy);
    let m = -1, max = tolerance;
    for (let i = a + 1; i < b; i++) {
      const X = p[2 * i] - ax, Y = p[2 * i + 1] - ay;
      const d = lg < 1e-6 ? Math.hypot(X, Y) : Math.abs(X * dy - Y * dx) / lg;
      if (d > max) { max = d; m = i; }
    }
    if (m > 0) { garde[m] = 1; pile.push(a, m, m, b); }
  }
  const out: number[] = [];
  for (let i = 0; i < n; i++) if (garde[i]) out.push(p[2 * i], p[2 * i + 1]);
  return Float32Array.from(out);
}

/** Contours nets d'un champ d'opacité au seuil 0,5 (« marching squares »), pour les traits d'encre. */
export function isoContours(champ: Float32Array, w: number, h: number): Float32Array[] {
  const v = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : champ[y * w + x]);
  const S = 0.5, W = w + 2;
  // Chaque segment relie deux arêtes de la grille ; clé d'arête = position × 2 + orientation.
  const suivant = new Map<number, number>();
  const pos = new Map<number, [number, number]>();
  for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) {
    const a = v(x, y), b = v(x + 1, y), c = v(x + 1, y + 1), d = v(x, y + 1);
    const cas = (a > S ? 1 : 0) | (b > S ? 2 : 0) | (c > S ? 4 : 0) | (d > S ? 8 : 0);
    if (cas === 0 || cas === 15) continue;
    const cle = (X: number, Y: number, o: number) => ((Y + 1) * W + X + 1) * 2 + o;
    const inter = (p: number, q: number) => (S - p) / (q - p);
    const haut = () => { const k = cle(x, y, 0); pos.set(k, [x + inter(a, b) + 0.5, y + 0.5]); return k; };
    const bas = () => { const k = cle(x, y + 1, 0); pos.set(k, [x + inter(d, c) + 0.5, y + 1.5]); return k; };
    const gauche = () => { const k = cle(x, y, 1); pos.set(k, [x + 0.5, y + inter(a, d) + 0.5]); return k; };
    const droite = () => { const k = cle(x + 1, y, 1); pos.set(k, [x + 1.5, y + inter(b, c) + 0.5]); return k; };
    const lier = (p: number, q: number) => suivant.set(p, q);
    switch (cas) {
      case 1: lier(gauche(), haut()); break;
      case 2: lier(haut(), droite()); break;
      case 3: lier(gauche(), droite()); break;
      case 4: lier(droite(), bas()); break;
      case 5: lier(gauche(), haut()); lier(droite(), bas()); break;
      case 6: lier(haut(), bas()); break;
      case 7: lier(gauche(), bas()); break;
      case 8: lier(bas(), gauche()); break;
      case 9: lier(bas(), haut()); break;
      case 10: lier(haut(), droite()); lier(bas(), gauche()); break;
      case 11: lier(bas(), droite()); break;
      case 12: lier(droite(), gauche()); break;
      case 13: lier(droite(), haut()); break;
      case 14: lier(haut(), gauche()); break;
    }
  }
  const res: Float32Array[] = [];
  while (suivant.size) {
    const depart: number = suivant.keys().next().value!;
    const pts: number[] = [];
    let k: number | undefined = depart;
    while (k !== undefined) {
      const p = pos.get(k)!;
      pts.push(p[0], p[1]);
      const s: number | undefined = suivant.get(k);
      suivant.delete(k);
      k = s;
    }
    if (pts.length >= 8) res.push(simplifier(Float32Array.from(pts), 0.08));
  }
  return res;
}
