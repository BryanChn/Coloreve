import { courbe, etoile, ovale, plaque, poly, rect, ruban, secteur, sous, suite, type Crayon } from '../crayon';
import { etoiles, feuille2, nuage } from '../motifs';
import type { Modele } from '../types';

const PI = Math.PI;
type Trio = [string, string, string];

/** Tour de l'école : murs, bandeau, fenêtres allumées, toit à rangées de tuiles. (x, y) : milieu de la base. */
function tour(d: Crayon, x: number, y: number, l: number, h: number, toit: number, [a, b, c]: Trio, fenetres: number, penche = 0) {
  const g = l / 2;
  d.pose('Pierre', rect(x - g, y - h, l, h)); d.pose('Ombre', rect(x + g * 0.44, y - h, g * 0.56, h)); d.pose('Craie', rect(x - g - 5, y - h, l + 10, 14), rect(x - g - 5, y - 14, l + 10, 16));
  for (let i = 0; i < fenetres; i++) { const v = y - h + 34 + (i * (h - 46)) / fenetres; d.pose('Bois', courbe([x - 15, v + 32, 1], [x - 15, v + 6], [x, v - 9], [x + 15, v + 6], [x + 15, v + 32, 1])); d.pose(i % 2 ? 'Flamme' : 'Or', courbe([x - 8.5, v + 28, 1], [x - 8.5, v + 8], [x, v - 1], [x + 8.5, v + 8], [x + 8.5, v + 28, 1])); }
  const s = [x + penche, y - h - toit], f = courbe([x - g - 16, y - h + 4, 1], [x - g * 0.6 + penche * 0.2, y - h - toit * 0.42], [s[0], s[1], 1], [x + g * 0.6 + penche * 0.2, y - h - toit * 0.42], [x + g + 16, y - h + 4, 1]);
  d.pose(a, f); d.dans(f, () => { const n = Math.max(3, Math.round(toit / 24)); for (let j = 0; j < n; j++) for (let i = 0; i < 7; i++) if ((i + j) % 2) d.pose(j % 2 ? b : c, ovale(x - 3 * l * 0.24 + i * l * 0.24, y - h - (j * toit) / n - 4, l * 0.13, toit / n * 0.62)); });
  d.pose('Bois', rect(s[0] - 5.5, s[1] - 28, 11, 32)); d.pose('Or', etoile(s[0], s[1] - 34, 17, 5, 0.5));
}
/** Pont de planches suspendu entre deux points. */
function pont(d: Crayon, x0: number, y0: number, x1: number, y1: number, creux: number) {
  const n = Math.max(4, Math.round(Math.abs(x1 - x0) / 17)), p = (t: number) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + creux * 4 * t * (1 - t)];
  for (let i = 0; i < n; i++) { const [a, b] = p(i / n), [c, e] = p((i + 1) / n); d.pose(i % 2 ? 'Miel' : 'Bois', poly([a, b], [c, e], [c, e + 16], [a, b + 16])); }
  d.trait([x0, y0 - 24, 3], [(x0 + x1) / 2, (y0 + y1) / 2 + creux - 24, 3], [x1, y1 - 24, 3]);
}

export default {
  fond: 'Nuit',
  couleurs: {
    Nuit: '#1f2a5c', Indigo: '#3a4690', Lavande: '#8583c9', Lune: '#fdf3d3', Halo: '#e2cfa0', Pierre: '#cbbdc9', Ombre: '#97869f', Craie: '#f3e7e4', Bois: '#6a4236', Écorce: '#8c5c44', Miel: '#c99258', Racine: '#4a2f35',
    Or: '#f2b33c', Flamme: '#fde58c', Brique: '#c9523f', Grenat: '#8a2f43', Corail: '#ee8d6c', Lagon: '#2b7f96', Turquoise: '#66c4c4', Prune: '#6d3f8a', Sapin: '#1d5650', Fougère: '#37845b', Feuille: '#74b257', Tilleul: '#bcd86b',
  },
  dessiner(d) {
    const h = suite(17), ROUGE: Trio = ['Brique', 'Grenat', 'Corail'], BLEU: Trio = ['Lagon', 'Sapin', 'Turquoise'], VIOLET: Trio = ['Prune', 'Grenat', 'Lavande'];
    d.pose('Indigo', ovale(360, 330, 430)); d.pose('Halo', ovale(560, 150, 112)); d.pose('Lune', ovale(560, 150, 94)); d.pose('Halo', ovale(530, 130, 20), ovale(590, 180, 26), ovale(580, 112, 13));
    etoiles(d, 'Lune', [50, 50, 20], [150, 110, 16], [240, 40, 18], [380, 60, 16], [680, 50, 18], [40, 240, 17], [690, 290, 18], [100, 180, 15], [30, 440, 16], [694, 470, 16], [430, 26, 15], [660, 400, 15]);
    nuage(d, 20, 190, 330, [26, 44, 28], 'Lavande', 'Indigo'); nuage(d, 560, 720, 360, [24, 40, 30], 'Lavande', 'Indigo');
    // Lac et collines
    d.pose('Sapin', sous([[-20, 730], [150, 660], [300, 720], [470, 700], [610, 650], [740, 720]])); for (let i = 0; i < 11; i++) { const x = i * 70 + 6, y = 742 - 16 * Math.sin(i * 1.3), k = 62 + (i % 3) * 16; d.pose(i % 2 ? 'Fougère' : 'Feuille', poly([x - 26, y + 24], [x, y - k], [x + 26, y + 24])); }
    d.pose('Lagon', rect(-10, 768, 740, 270)); for (let k = 0; k < 24; k++) { const x = h() * 700, y = 786 + h() * 220, l = 50 + h() * 70; d.pose(['Turquoise', 'Indigo', 'Flamme', 'Turquoise'][k % 4], courbe([x, y, 1], [x + l / 2, y - 8], [x + l, y, 1], [x + l / 2, y + 8])); }
    // Île et racines
    d.volume(courbe([70, 880, 1], [160, 806], [360, 780], [560, 806], [650, 880, 1], [540, 922], [360, 936], [180, 922]), 'Fougère', 'Sapin', 0, -20);
    for (const [x, y, w] of [[130, 878, 30], [210, 900, 34], [500, 902, 34], [596, 878, 30]]) d.pose('Écorce', ruban([360 + (x - 360) * 0.25, 730, w * 1.7], [360 + (x - 360) * 0.6, 830, w * 1.3], [x, y, 9]));
    // Tronc, écorce, branches
    for (const p of [[[330, 560, 70], [210, 480, 52], [120, 420, 34]], [[390, 540, 74], [520, 460, 54], [620, 430, 34]], [[360, 500, 80], [350, 340, 60], [370, 220, 34]]] as const) d.pose('Écorce', ruban(...p));
    const tronc = courbe([262, 890, 1], [296, 760], [286, 620], [262, 500], [458, 500], [434, 620], [424, 760], [470, 890, 1]); d.volume(tronc, 'Écorce', 'Bois', -26, 0);
    d.dans(tronc, () => { for (const [x, y, l] of [[300, 560, 90], [334, 640, 110], [400, 600, 100], [306, 740, 100], [420, 740, 90], [350, 800, 80]]) d.pose((x + y) % 4 ? 'Miel' : 'Bois', ruban([x, y - l / 2, 4], [x + 7, y, 13], [x - 4, y + l / 2, 4])); });
    // Feuillage : grosses touffes de feuilles, des plus sombres aux plus claires
    const touffe = (x: number, y: number, r: number, n: number) => { d.pose('Sapin', ovale(x, y, r * 1.04, r * 0.76)); for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.4) / n), u = x + Math.cos(a) * r * 0.86 * q, v = y + Math.sin(a) * r * 0.62 * q, haut = v < y - r * 0.12; feuille2(d, u, v, 50, 30, -PI / 2 + (u - x) / r + (i % 2 ? 0.4 : -0.4), haut ? 'Tilleul' : 'Feuille', haut ? 'Feuille' : 'Fougère'); } };
    touffe(120, 400, 112, 17); touffe(612, 410, 112, 17); touffe(230, 300, 118, 18); touffe(500, 310, 118, 18); touffe(366, 206, 126, 20);
    // L'école, nichée dans l'arbre
    tour(d, 366, 330, 88, 118, 118, VIOLET, 2, 10); tour(d, 238, 400, 74, 104, 92, BLEU, 2, -8); tour(d, 494, 410, 76, 110, 96, ROUGE, 2, 10); tour(d, 112, 470, 64, 78, 80, ROUGE, 1, -8); tour(d, 618, 480, 66, 84, 80, BLEU, 1, 8);
    // Grande salle
    d.pose('Pierre', rect(272, 400, 188, 150)); d.pose('Ombre', rect(420, 400, 40, 150)); const pignon = poly([254, 408], [366, 316], [478, 408]); d.pose('Lagon', pignon); d.dans(pignon, () => { for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) if ((i + j) % 2) d.pose(j % 2 ? 'Sapin' : 'Turquoise', ovale(262 + i * 26, 404 - j * 24, 14, 14)); }); d.pose('Craie', rect(252, 402, 228, 15));
    d.pose('Bois', ovale(366, 458, 40)); for (let i = 0; i < 8; i++) d.pose(['Flamme', 'Or', 'Corail', 'Turquoise'][i % 4], secteur(366, 458, 10, 31, (i * PI) / 4 + 0.08, ((i + 1) * PI) / 4 - 0.08)); d.pose('Lune', ovale(366, 458, 10));
    for (const x of [300, 432]) { d.pose('Bois', courbe([x - 16, 530, 1], [x - 16, 440], [x, 424], [x + 16, 440], [x + 16, 530, 1])); d.pose('Or', courbe([x - 9, 524, 1], [x - 9, 446], [x, 434], [x + 9, 446], [x + 9, 524, 1])); } d.pose('Craie', rect(258, 546, 216, 16)); for (let i = 0; i < 9; i++) d.pose(i % 2 ? 'Miel' : 'Bois', rect(256 + i * 24.5, 562, 24.5, 18));
    pont(d, 142, 474, 262, 552, 16); pont(d, 470, 552, 590, 484, 16);
    // Porte au pied du tronc, escalier
    d.pose('Craie', courbe([318, 868, 1], [318, 772], [364, 730], [410, 772], [410, 868, 1])); d.pose('Grenat', courbe([330, 868, 1], [330, 778], [364, 746], [398, 778], [398, 868, 1])); d.pose('Brique', rect(357, 750, 14, 118)); d.pose('Or', ovale(384, 816, 8)); for (let j = 0; j < 4; j++) d.pose(j % 2 ? 'Craie' : 'Pierre', rect(306 - j * 9, 866 + j * 15, 116 + j * 18, 15));
    // Lampions suspendus aux branches
    for (const [x, y, c] of [[70, 510, 'Or'], [170, 540, 'Corail'], [216, 480, 'Flamme'], [520, 540, 'Flamme'], [570, 570, 'Or'], [668, 520, 'Corail']] as const) { d.trait([x, y - 60, 3], [x, y - 20, 3]); d.pose(c, ovale(x, y, 19, 23)); d.pose('Lune', ovale(x, y + 1, 7, 13)); d.pose('Bois', plaque(x - 11, y - 30, 22, 13, 3)); }
    // Barques de papier et élèves en cape
    const barque = (x: number, y: number, k: number, c: string) => d.a(x, y, { echelle: k }, () => { d.pose(c, courbe([-22, -10, 1], [-18, -52], [0, -66], [18, -52], [22, -10, 1])); d.pose('Miel', ovale(0, -66, 14)); d.pose('Racine', poly([-24, -72], [24, -72], [6, -110])); d.pose('Craie', poly([-66, -26], [-30, -10], [30, -10], [66, -26], [40, 18], [-40, 18])); d.pose('Pierre', poly([0, -10], [30, -10], [66, -26], [40, 18], [0, 18])); d.pose('Bois', rect(38, -76, 10, 56)); d.pose('Or', ovale(43, -84, 13)); });
    barque(130, 984, 1, 'Grenat'); barque(560, 990, 1.05, 'Prune'); barque(346, 1000, 0.85, 'Indigo');
    // Chouettes en vol
    for (const [x, y, k] of [[96, 90, 1], [450, 120, 0.9]]) d.a(x, y, { echelle: k }, () => { d.pose('Miel', courbe([0, 0], [-34, -26], [-62, -4], [-30, 8]), courbe([0, 0], [34, -26], [62, -4], [30, 8])); d.pose('Écorce', ovale(0, 4, 17, 21)); d.pose('Lune', ovale(-7, -4, 7), ovale(7, -4, 7)); });
  },
} satisfies Modele;
