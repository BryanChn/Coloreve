/** Ce qui revient d'un dessin à l'autre : étoiles, nuages, champignons, fleurs, herbes… */
import { courbe, etoile, feuille, ovale, ruban, secteur, sous, type Crayon, type Forme, type Point } from './crayon';

const HAUT = -Math.PI / 2;

/** Étoiles : x, y, rayon. */
export function etoiles(d: Crayon, couleur: string, ...liste: [number, number, number][]) {
  // Plus petite, une étoile serait impossible à toucher.
  for (const [x, y, r] of liste) d.pose(couleur, etoile(x, y, Math.max(15, r), 4, 0.42));
}

/** Nuage posé sur une ligne horizontale, de x0 à x1 ; `bosses` : hauteur de chaque bosse. */
export function nuage(d: Crayon, x0: number, x1: number, y: number, bosses: number[], clair: string, ombre: string, epaisseur = 14) {
  const pas = (x1 - x0) / bosses.length, f: Forme = [];
  // Le dessus suit le plus haut de plusieurs ronds posés côte à côte.
  for (let x = x0 - 24; x <= x1 + 24; x += 3) {
    let haut = 0;
    bosses.forEach((b, i) => {
      const large = Math.max(pas * 0.72, b * 0.62), u = (x - x0 - pas * (i + 0.5)) / large;
      if (Math.abs(u) < 1) haut = Math.max(haut, b * Math.sqrt(1 - u * u));
    });
    f.push(x, y - haut);
  }
  for (let k = 0; k <= 12; k++) { const t = (k / 12) * Math.PI; f.push((x0 + x1) / 2 + ((x1 - x0) / 2 + 24) * Math.cos(t), y + 13 * Math.sin(t) ** 0.6); }
  d.pose(clair, f);
  d.croissant(f, ombre, 5, epaisseur);
}

/** Chapeau, lamelles, pied et pois. Posé en (x, y), le bas du pied. */
export function champignon(d: Crayon, x: number, y: number, k: number, c: { chapeau: string; ombre: string; pois: string; pied: string; lamelles: string }, angle = 0) {
  d.a(x, y, { echelle: k, angle }, () => {
    const pied = courbe([-9, -62, 1], [9, -62, 1], [11, -30], [16, 0], [0, 5], [-16, 0], [-11, -30]);
    d.volume(pied, c.pied, c.lamelles, -9, 0);
    d.pose(c.lamelles, ovale(0, -60, 44, 11));
    const chapeau = courbe([-52, -58, 1], [-44, -92], [0, -118], [44, -92], [52, -58, 1], [24, -65], [-24, -65]);
    d.volume(chapeau, c.chapeau, c.ombre, 7, 13);
    d.dans(chapeau, () => d.pose(c.pois, ovale(-22, -88, 9.5, 8), ovale(8, -102, 8.5, 7), ovale(22, -80, 9, 7.5), ovale(-4, -78, 7, 6)));
  });
}

/** Fleur vue de face. */
export function fleur(d: Crayon, x: number, y: number, r: number, petales: number, couleur: string, coeur: string, ombre?: string, angle = HAUT) {
  for (let i = 0; i < petales; i++) {
    const a = angle + (i * 2 * Math.PI) / petales;
    d.pose(ombre && i % 2 ? ombre : couleur, feuille(x, y, r, (r * 5.2) / petales, a));
  }
  d.pose(coeur, ovale(x, y, r * 0.3));
}

/** Rameau : une tige souple et des feuilles de chaque côté. */
export function rameau(d: Crayon, tige: Point[], feuilles: number, longueur: number, largeur: number, couleurs: [string, string], bois: string, ouverture = 0.75, bout = true) {
  d.pose(bois, ruban(...tige));
  const n = tige.length - 1;
  const sur = (t: number) => { const k = Math.min(n - 1, Math.floor(t * n)), u = t * n - k; return [tige[k][0] + (tige[k + 1][0] - tige[k][0]) * u, tige[k][1] + (tige[k + 1][1] - tige[k][1]) * u, Math.atan2(tige[k + 1][1] - tige[k][1], tige[k + 1][0] - tige[k][0])]; };
  for (let i = 0; i < feuilles; i++) {
    const [x, y, a] = sur((i + 0.7) / (feuilles + 0.4)), k = 1 - (0.35 * i) / feuilles;
    d.pose(couleurs[0], feuille(x, y, longueur * k, largeur * k, a - ouverture));
    d.pose(couleurs[1], feuille(x, y, longueur * k, largeur * k, a + ouverture));
  }
  if (bout) { const [x, y, a] = sur(0.999); d.pose(couleurs[0], feuille(x, y, longueur * 0.7, largeur * 0.7, a)); }
}

/** Fougère : une crosse et ses folioles, de la plus grande à la plus petite. */
export function fougere(d: Crayon, x: number, y: number, longueur: number, angle: number, pli: number, couleurs: [string, string], n = 7) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const p = (t: number): [number, number, number] => { const u = longueur * t, v = pli * t * t; return [x + u * c - v * s, y + u * s + v * c, angle + Math.atan2(2 * pli * t, longueur)]; };
  for (let i = n - 1; i >= 0; i--) {
    const [px, py, a] = p((i + 0.8) / (n + 0.3)), k = longueur * 0.36 * (1 - (0.68 * i) / n);
    d.pose(couleurs[0], feuille(px, py, k, k * 0.42, a - 1));
    d.pose(couleurs[1], feuille(px, py, k, k * 0.42, a + 1));
  }
  const [bx, by, ba] = p(0.93);
  d.pose(couleurs[0], feuille(bx, by, longueur * 0.16, longueur * 0.075, ba));
}

/** Touffe d'herbe : quelques brins en éventail. */
export function herbe(d: Crayon, x: number, y: number, h: number, couleurs: string[], brins = 5, large = 11) {
  for (let i = 0; i < brins; i++) {
    const t = brins > 1 ? (i / (brins - 1)) * 2 - 1 : 0, k = h * (1 - 0.3 * Math.abs(t)) * (i % 2 ? 0.82 : 1);
    d.pose(couleurs[i % couleurs.length], ruban([x + t * large * 0.9, y, large], [x + t * h * 0.22, y - k * 0.55, large * 0.8], [x + t * h * 0.52, y - k, 1]));
  }
}

/** Cristal à facettes. */
export function cristal(d: Crayon, x: number, y: number, h: number, l: number, angle: number, [clair, moyen, fonce]: [string, string, string]) {
  d.a(x, y, { angle }, () => {
    const e = l / 2, p = h - l * 0.7;
    d.pose(clair, [-e, 0, -e, -p, -e * 0.25, -p + 6, -e * 0.25, 0]);
    d.pose(moyen, [-e * 0.25, 0, -e * 0.25, -p + 6, e, -p, e, 0]);
    d.pose(fonce, [-e * 0.25, -p + 6, e, -p, 0, -h]);
    d.pose(moyen, [-e, -p, -e * 0.25, -p + 6, 0, -h]);
  });
}

/** Bougie allumée, posée en (x, y). */
export function bougie(d: Crayon, x: number, y: number, h: number, l: number, c: { cire: string; ombre: string; halo?: string; flamme: string; coeur: string }) {
  if (c.halo) d.pose(c.halo, ovale(x, y - h - 20, l * 1.5));
  d.volume([x - l / 2, y, x - l / 2, y - h, x + l / 2, y - h, x + l / 2, y], c.cire, c.ombre, l * 0.35, 0);
  d.pose(c.flamme, courbe([x, y - h - 42, 1], [x + 11, y - h - 18], [x, y - h - 2], [x - 11, y - h - 18]));
  d.pose(c.coeur, courbe([x, y - h - 25, 1], [x + 5.8, y - h - 12], [x, y - h - 4], [x - 5.8, y - h - 12]));
}

/** Galet ou rocher : une forme, son ombre, sa lumière. */
export function rocher(d: Crayon, f: Forme, base: string, ombre: string, clair?: string, k = 12) { d.volume(f, base, ombre, k, k * 0.8, clair, 0.7); }

/** Collines : chaque crête est posée devant la précédente. */
export function plans(d: Crayon, ...liste: [string, ...Point[]][]) {
  for (const [c, ...crete] of liste) d.pose(c, sous(crete));
}

/** Rayons autour d'un point, une couleur sur deux. */
export function rayons(d: Crayon, x: number, y: number, r0: number, r1: number, n: number, couleurs: string[], depart = 0) {
  for (let i = 0; i < n; i++) d.pose(couleurs[i % couleurs.length], secteur(x, y, r0, r1, depart + (i * 2 * Math.PI) / n, depart + ((i + 1) * 2 * Math.PI) / n));
}

// --- Pour les dessins très détaillés ---

/** Remplit une forme d'écailles, posées du bas vers le haut. Une couleur par rang, ou en suivant `choix`. */
export function ecailles(d: Crayon, forme: Forme, [x0, y0, x1, y1]: [number, number, number, number], pas: number, couleurs: string[], choix = (rang: number, i: number) => rang + i) {
  d.dans(forme, () => {
    const n = Math.ceil((y1 - y0) / (pas * 0.62)), m = Math.ceil((x1 - x0) / pas) + 1;
    for (let r = n; r >= 0; r--) for (let i = 0; i <= m; i++) {
      d.pose(couleurs[choix(r, i) % couleurs.length], ovale(x0 + (i - (r % 2 ? 0.5 : 0)) * pas, y0 + r * pas * 0.62, pas * 0.56, pas * 0.66));
    }
  });
}

/** Grande feuille coupée par sa nervure, chaque moitié en bandes qui alternent. */
export function palme(d: Crayon, x: number, y: number, longueur: number, largeur: number, angle: number, couleurs: [string, string, string?], n = 5, pli = 0) {
  d.a(x, y, { angle }, () => {
    const f = feuille(0, 0, longueur, largeur, 0, pli), [a, b, nervure] = couleurs, l = longueur / n, e = largeur * 0.6;
    d.pose(a, f);
    d.dans(f, () => {
      const milieu = (u: number) => pli * 4 * (u / longueur) * (1 - u / longueur);
      for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
        const u = i * l, v = u + l;
        d.pose((i + (s > 0 ? 1 : 0)) % 2 ? a : b, [u, milieu(u), v, milieu(v), v + e * 0.7, milieu(v) + s * e * 1.4, u + e * 0.7, milieu(u) + s * e * 1.4]);
      }
      if (nervure) d.pose(nervure, ruban([0, 0, 13], [longueur * 0.5, pli, 12], [longueur * 0.8, pli * 0.64, 11]));
    });
  });
}

/** Rangée de livres debout, de x0 à x1, posés sur `y`. Tranches, étiquettes et penchés varient avec `hasard`. */
export function livres(d: Crayon, x0: number, x1: number, y: number, h: number, couleurs: string[], ors: string[], hasard: () => number) {
  let x = x0, avant = -1;
  while (x1 - x > 14) {
    let l = 16 + Math.floor(hasard() * 12);
    if (x1 - x - l < 15) l = x1 - x;
    let k = Math.floor(hasard() * couleurs.length);
    if (k === avant) k = (k + 1) % couleurs.length;
    avant = k;
    const t = h * (0.74 + 0.24 * hasard()), haut = y - t, genre = Math.floor(hasard() * 4), or = ors[Math.floor(hasard() * ors.length)];
    d.pose(couleurs[k], [x, y, x, haut, x + l, haut, x + l, y]);
    if (genre === 0) d.pose(or, [x, haut + 12, x + l, haut + 12, x + l, haut + 26, x, haut + 26]);
    if (genre === 1) { d.pose(or, [x, haut + 11, x + l, haut + 11, x + l, haut + 24, x, haut + 24]); d.pose(or, [x, y - 26, x + l, y - 26, x + l, y - 13, x, y - 13]); }
    if (genre === 2) d.pose(or, [x, haut + t * 0.32, x + l, haut + t * 0.32, x + l, haut + t * 0.62, x, haut + t * 0.62]);
    x += l;
  }
}

/** Feuille à deux tons, coupée dans la longueur. */
export function feuille2(d: Crayon, x: number, y: number, longueur: number, largeur: number, angle: number, clair: string, fonce: string) {
  d.a(x, y, { angle }, () => { const f = feuille(0, 0, longueur, largeur, 0); d.pose(clair, f); d.dans(f, () => d.pose(fonce, [0, 0, longueur, 0, longueur, largeur, 0, largeur])); });
}
