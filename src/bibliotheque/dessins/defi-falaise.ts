import { courbe, ovale, plaque, poly, rect, ruban, secteur, sous, suite, type Crayon } from '../crayon';
import { ecailles, feuille2, nuage, rayons } from '../motifs';
import type { Modele } from '../types';

const MURS: [string, string][] = [['Chaux', 'Perle'], ['Abricot', 'Terre'], ['Rosée', 'Corail'], ['Paille', 'Ocre'], ['Ciel', 'Azur'], ['Sauge', 'Olive'], ['Corail', 'Brique'], ['Lavande', 'Violine']];
const VOLETS = ['Cobalt', 'Sapin', 'Brique', 'Violine', 'Canard', 'Pourpre'];

/** Maison : (x, y) est le coin bas gauche. */
function maison(d: Crayon, x: number, y: number, l: number, h: number, g: number) {
  const r = suite(g * 97 + 5), [mur, ombre] = MURS[Math.floor(r() * MURS.length)], volet = VOLETS[Math.floor(r() * VOLETS.length)], porte = VOLETS[Math.floor(r() * VOLETS.length)];
  d.pose(mur, rect(x, y - h, l, h)); d.pose(ombre, rect(x + l - 14, y - h, 14, h));
  const genre = Math.floor(r() * 3), haut = y - h;
  if (genre < 2) {
    // Toit de tuiles : deux ou trois rangs
    const p = genre ? 40 : 28, f = genre ? poly([x - 9, haut + 4], [x + l / 2, haut - p - 14], [x + l + 9, haut + 4]) : poly([x - 9, haut + 4], [x + 12, haut - p], [x + l - 12, haut - p], [x + l + 9, haut + 4]);
    d.pose('Tuile', f); d.dans(f, () => { for (let k = 0; k < 4; k++) for (let i = 0; i < l / 17 + 2; i++) d.pose((k + i) % 2 ? 'Tuile' : 'Brique', rect(x - 14 + i * 18 - (k % 2) * 9, haut + 4 - (k + 1) * 14, 18, 14)); });
    if (r() > 0.4) { d.pose(ombre, rect(x + l * 0.62, haut - p - 16, 16, 30)); d.pose('Brique', rect(x + l * 0.62 - 3, haut - p - 22, 22, 13)); }
  } else {
    // Terrasse : garde-corps, plantes ou dôme
    if (r() > 0.45) { d.pose('Cobalt', secteur(x + l / 2, haut, 0, l * 0.34, Math.PI, 2 * Math.PI)); d.pose('Azur', secteur(x + l / 2, haut, 0, l * 0.34, Math.PI, 1.42 * Math.PI)); d.pose('Paille', ovale(x + l / 2, haut - l * 0.34 - 5, 8)); } else for (let i = 0; i < 3; i++) { const u = x + 14 + (i * (l - 28)) / 2; d.pose(i % 2 ? 'Sapin' : 'Pomme', ovale(u, haut - 16, 13, 14)); d.pose('Brique', rect(u - 9, haut - 13, 18, 13)); }
    d.pose(ombre, rect(x - 4, haut - 4, l + 8, 14));
  }
  const n = l > 84 ? 2 : 1, etages = Math.floor((h - 12) / 52);
  for (let e = 0; e < etages; e++) for (let i = 0; i < n; i++) {
    const cx = x + ((l - 12) * (i + 0.5)) / n, cy = haut + 34 + e * 52;
    if (e === etages - 1 && i === g % n) { d.pose('Paille', courbe([cx - 17, y, 1], [cx - 17, cy], [cx, cy - 17], [cx + 17, cy], [cx + 17, y, 1])); d.pose(porte, courbe([cx - 11, y, 1], [cx - 11, cy + 2], [cx, cy - 9], [cx + 11, cy + 2], [cx + 11, y, 1])); continue; }
    if ((g + e + i) % 3 === 0) { d.pose('Encre', courbe([cx - 10, cy + 14, 1], [cx - 10, cy - 6], [cx, cy - 16], [cx + 10, cy - 6], [cx + 10, cy + 14, 1])); d.pose('Miel', rect(cx - 10, cy, 20, 14)); } else { d.pose('Encre', rect(cx - 8, cy - 15, 16, 29)); if ((g + e) % 2) d.pose('Miel', rect(cx - 8, cy - 1, 16, 15)); d.pose(volet, rect(cx - 21, cy - 15, 13, 29), rect(cx + 8, cy - 15, 13, 29)); }
    if ((g + i + e) % 4 === 1) { d.pose('Terre', rect(cx - 19, cy + 14, 38, 12)); for (let k = 0; k < 3; k++) d.pose(k % 2 ? 'Rosée' : 'Pourpre', ovale(cx - 13 + k * 13, cy + 11, 7)); }
  }
}

export default {
  fond: 'Lavande',
  couleurs: {
    Encre: '#29264a', Cobalt: '#2f55a4', Azur: '#5c9ad3', Ciel: '#aed6ea', Canard: '#1f7583', Lagon: '#4fb3b5', Écume: '#d3efe6', Lavande: '#b3a5dc', Violine: '#6c4a93', Pourpre: '#b1336b',
    Rosée: '#f3b0b0', Corail: '#ea7a63', Brique: '#a93c33', Tuile: '#d15f35', Abricot: '#f7b277', Miel: '#f6c445', Paille: '#fbe6a0', Chaux: '#fbf5ea', Perle: '#c9c3d2',
    Ocre: '#cf9a4c', Terre: '#8a573a', Sapin: '#2a634a', Olive: '#7d8a45', Sauge: '#b5cda0', Pomme: '#86b84e',
  },
  dessiner(d) {
    // Couchant
    rayons(d, 170, 230, 330, 800, 22, ['Lavande', 'Rosée'], 0.1); rayons(d, 170, 230, 190, 330, 22, ['Rosée', 'Abricot'], 0.1); rayons(d, 170, 230, 100, 190, 18, ['Abricot', 'Paille']); d.pose('Miel', ovale(170, 230, 100)); d.pose('Paille', ovale(170, 230, 78)); d.pose('Chaux', ovale(170, 230, 50));
    nuage(d, 30, 200, 96, [30, 44, 26], 'Chaux', 'Rosée'); nuage(d, 236, 380, 60, [24, 34, 22], 'Chaux', 'Lavande'); nuage(d, -30, 110, 330, [22, 34, 20], 'Rosée', 'Corail');
    // Mer, îles
    d.pose('Violine', sous([[-20, 430], [60, 392], [140, 420], [220, 440], [300, 440]])); d.pose('Lavande', sous([[60, 440], [180, 404], [280, 430], [420, 440]]));
    d.pose('Canard', rect(0, 436, 720, 600)); ecailles(d, rect(0, 436, 720, 600), [0, 436, 720, 1040], 52, ['Canard', 'Lagon', 'Cobalt', 'Azur', 'Lagon'], (r, i) => r * 2 + i);
    for (let i = 0; i < 7; i++) d.pose(i % 2 ? 'Miel' : 'Paille', plaque(170 - 60 + (i % 3) * 12, 446 + i * 26, 110 - i * 9, 14, 7));
    // Falaise
    d.pose('Terre', courbe([720, 60, 1], [600, 90], [500, 170], [430, 280], [330, 380], [270, 500], [200, 620], [150, 760], [110, 880], [190, 960], [740, 1040, 1], [740, 60, 1]));
    for (const [x, y, k] of [[250, 600, 1], [196, 740, 1.1], [170, 850, 1.2], [330, 440, 0.9], [440, 330, 0.8]]) { d.pose('Ocre', courbe([x - 40 * k, y], [x - 6 * k, y - 34 * k], [x + 34 * k, y - 10 * k], [x + 20 * k, y + 34 * k], [x - 26 * k, y + 36 * k])); }
    // Maisons en terrasses, du haut vers le bas
    const rangs: [number, number, number][] = [[176, 548, 712], [288, 452, 712], [400, 366, 712], [512, 306, 712], [624, 258, 712], [736, 214, 712], [850, 190, 712]];
    let g = 3;
    for (const [y, x0, x1] of rangs) {
      const h = suite(y); let x = x0;
      while (x1 - x > 56) { let l = 66 + Math.floor(h() * 40); if (x1 - x - l < 60) l = x1 - x; maison(d, x, y, l, 72 + Math.floor(h() * 2) * 30, g++); x += l; }
      // Muret et verdure sous chaque rang
      d.pose('Sauge', rect(x0 - 12, y - 1, x1 - x0 + 30, 15)); 
      for (let i = 0; i < (x1 - x0) / 74; i++) { const u = x0 + 4 + i * 74; for (const [a, c] of [[-2.3, 0], [-1.57, 1], [-0.85, 0]]) feuille2(d, u, y + 6, 32, 17, a, c ? 'Pomme' : 'Sapin', c ? 'Olive' : 'Pomme'); }
    }
    // Escalier vers le port
    for (let i = 0; i < 9; i++) d.pose(i % 2 ? 'Perle' : 'Chaux', rect(236 - i * 8, 862 + i * 13, 74, 13));
    // Quai
    d.pose('Ocre', rect(150, 940, 580, 26)); for (let i = 0; i < 13; i++) d.pose(i % 2 ? 'Terre' : 'Abricot', rect(150 + i * 46, 962, 46, 26)); for (let i = 0; i < 7; i++) d.pose('Terre', rect(176 + i * 84, 986, 17, 50));
    // Étals du quai
    for (const [x, a, b] of [[330, 'Brique', 'Chaux'], [450, 'Cobalt', 'Paille'], [570, 'Sapin', 'Chaux']] as const) { d.pose('Terre', rect(x, 880, 96, 60)); for (let i = 0; i < 6; i++) d.pose(['Miel', 'Corail', 'Pomme', 'Pourpre'][(i + x) % 4], ovale(x + 12 + i * 14.5, 914, 8)); d.pose('Ocre', rect(x, 920, 96, 20)); for (let i = 0; i < 6; i++) { d.pose(i % 2 ? a : b, courbe([x - 6 + i * 18, 862, 1], [x + 12 + i * 18, 862, 1], [x + 12 + i * 18, 886], [x + 3 + i * 18, 896], [x - 6 + i * 18, 886])); } }
    // Voiliers
    const bateau = (x: number, y: number, k: number, c: string, v: string, w: string) => d.a(x, y, { echelle: k }, () => { d.pose('Terre', rect(-6.5, -128, 13, 116)); d.pose(v, courbe([-10, -122, 1], [-54, -60], [-60, -22, 1], [-10, -22, 1])); d.pose(w, courbe([-26, -82, 1], [-10, -82, 1], [-10, -52, 1], [-46, -52, 1])); d.pose(w, courbe([10, -112, 1], [44, -60], [48, -26, 1], [10, -26, 1])); d.pose(v, poly([10, -66], [36, -66], [44, -46], [10, -46])); d.pose(c, courbe([-72, -14, 1], [72, -14, 1], [50, 22], [0, 28], [-50, 22])); d.pose('Chaux', courbe([-72, -14, 1], [72, -14, 1], [66, -1, 1], [-66, -1, 1])); for (const u of [-30, 0, 30]) d.pose('Paille', ovale(u, 11, 7)); d.pose('Écume', ruban([-90, 30, 2], [-30, 32, 15], [30, 32, 15], [90, 30, 2])); });
    bateau(86, 610, 0.9, 'Brique', 'Chaux', 'Corail'); bateau(80, 850, 1.05, 'Cobalt', 'Paille', 'Miel'); bateau(236, 468, 0.55, 'Violine', 'Chaux', 'Rosée');
    // Mouettes
    for (const [x, y] of [[330, 180], [400, 130], [300, 250]]) d.pose('Chaux', courbe([x - 40, y - 12, 1], [x - 18, y - 16], [x, y, 1], [x + 18, y - 16], [x + 40, y - 12, 1], [x + 20, y - 3], [x, y + 15], [x - 20, y - 3]));
  },
} satisfies Modele;
