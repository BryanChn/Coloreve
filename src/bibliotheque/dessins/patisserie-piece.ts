import { courbe, ovale, plaque, poly, rect, ruban, secteur, sous, type Crayon } from '../crayon';
import { bougie, etoiles, feuille2, fleur } from '../motifs';
import type { Modele } from '../types';

/** Rose de sucre : des pétales qui s'enroulent. */
function rose(d: Crayon, x: number, y: number, r: number, [clair, moyen, fonce]: [string, string, string]) {
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; d.pose(i % 2 ? moyen : clair, ovale(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.56, r * 0.5, a)); }
  d.pose(moyen, ovale(x, y, r * 0.55)); d.pose(clair, courbe([x - r * 0.42, y - r * 0.1], [x, y - r * 0.46], [x + r * 0.42, y - r * 0.05], [x, y + r * 0.1])); d.pose(fonce, ovale(x, y + r * 0.02, r * 0.21));
}
function fraise(d: Crayon, x: number, y: number, r: number, a = 0) {
  d.a(x, y, { angle: a }, () => { const f = courbe([0, r * 1.15], [-r * 0.9, r * 0.1], [-r * 0.6, -r * 0.7], [r * 0.6, -r * 0.7], [r * 0.9, r * 0.1]); d.volume(f, 'Fraise', 'Grenat', -r * 0.25, 0); d.pose('Feuille', poly([-r * 0.8, -r * 0.75], [-r * 0.2, -r * 0.6], [0, -r * 0.1], [r * 0.2, -r * 0.6], [r * 0.8, -r * 0.75], [0, -r * 1.2])); d.pose('Or', ovale(-r * 0.25, r * 0.2, 5.8), ovale(r * 0.22, r * 0.42, 5.8)); });
}

export default {
  fond: 'Nuit',
  couleurs: {
    Nuit: '#2f2b55', Indigo: '#4c4683', Lilas: '#8c7fc0', Glaçage: '#fbf1e6', Ivoire: '#ecd5bb', Dragée: '#f6bfc6', Rose: '#e57f98', Framboise: '#b23a62', Grenat: '#7a1f3f', Fraise: '#db3445', Pêche: '#f6a97c',
    Or: '#f0bb45', Bronze: '#a8713a', Feuille: '#5b9a5f', Sapin: '#2b5f52', Menthe: '#9dd2bd', Lagon: '#4a97a8', Flamme: '#fdeb9c',
  },
  dessiner(d) {
    const X = 360, PI = Math.PI;
    // Salle de fête : tentures, guirlande de lampions
    for (let i = 0; i < 8; i++) d.pose('Indigo', ruban([i * 104 - 4, -20, 40], [i * 104 + 6, 400, 46], [i * 104 - 4, 880, 40]));
    d.pose('Lilas', ovale(X, 440, 316, 420)); d.pose('Dragée', ovale(X, 440, 268, 374));
    d.trait([-10, 70, 3], [120, 130, 3], [260, 80, 3], [360, 60, 3], [460, 80, 3], [600, 130, 3], [730, 70, 3]);
    for (const [x, y, c] of [[50, 118, 'Or'], [130, 146, 'Rose'], [210, 118, 'Menthe'], [510, 118, 'Menthe'], [590, 146, 'Rose'], [670, 118, 'Or']] as const) { d.pose(c, ovale(x, y, 24, 28)); d.pose('Flamme', ovale(x, y, 9, 25)); d.pose('Bronze', plaque(x - 11, y - 36, 22, 13, 3)); }
    etoiles(d, 'Flamme', [30, 260, 17], [690, 250, 19], [44, 520, 16], [682, 560, 17], [110, 330, 16], [622, 370, 15]);
    // Table et présentoir
    d.pose('Framboise', sous([[-20, 886], [360, 868], [740, 886]])); for (let i = 0; i < 8; i++) d.pose(i % 2 ? 'Dragée' : 'Rose', secteur(i * 103, 1034, 0, 50, PI, 2 * PI));
    d.pose('Bronze', poly([300, 900], [420, 900], [446, 960], [274, 960])); d.pose('Or', ovale(X, 962, 118, 18)); d.volume(courbe([70, 878, 1], [650, 878, 1], [590, 916], [130, 916]), 'Or', 'Bronze', 0, -12); d.pose('Flamme', ovale(X, 878, 292, 20));
    // Quatre étages
    const etage = (y: number, l: number, h: number, base: string, ombre: string, n: number, deco: (i: number, x: number, k: number) => void) => {
      d.pose(base, courbe([X - l, y, 1], [X, y + 22], [X + l, y, 1], [X + l, y - h, 1], [X, y - h + 16], [X - l, y - h, 1])); d.pose(ombre, courbe([X + l * 0.78, y + 8, 1], [X + l, y, 1], [X + l, y - h, 1], [X + l * 0.78, y - h + 6, 1]));
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * 2 - 1; deco(i, X + t * l, 1 - t * t); }
      // Glaçage qui coule, puis perles à la base
      const p: [number, number, number?][] = [[X - l - 6, y - h - 6, 1]]; d.pose('Glaçage', ovale(X, y - h, l + 5, 17));
      for (let i = 0; i <= n; i++) { const t = (i / n) * 2 - 1; p.push([X + t * (l + 4), y - h + 30 + 14 * (1 - t * t) + (i % 2 ? 20 : -4)]); } p.push([X + l + 6, y - h - 6, 1]); d.pose('Glaçage', courbe(...p));
      const m = Math.round(l / 12); for (let i = 0; i < m; i++) { const t = ((i + 0.5) / m) * 2 - 1; d.pose(i % 2 ? 'Glaçage' : 'Ivoire', ovale(X + t * l, y + 15 * (1 - t * t) - 2, l / m + 1.5, 12)); }
    };
    etage(874, 244, 174, 'Dragée', 'Rose', 5, (i, x, k) => { d.pose(i % 2 ? 'Framboise' : 'Rose', secteur(x, 764 + k * 14, 40, 56, 0.1, PI - 0.1)); rose(d, x, 800 + k * 14, 33, i % 2 ? ['Pêche', 'Or', 'Bronze'] : ['Glaçage', 'Rose', 'Framboise']); });
    etage(690, 188, 152, 'Menthe', 'Lagon', 8, (i, x, k) => { d.pose(i % 2 ? 'Lagon' : 'Glaçage', poly([x, 602 + k * 14], [x + 19, 634 + k * 14], [x, 666 + k * 14], [x - 19, 634 + k * 14])); d.pose('Or', ovale(x, 634 + k * 14, 8)); });
    etage(530, 134, 136, 'Pêche', 'Rose', 6, (i, x, k) => { d.pose(i % 2 ? 'Fraise' : 'Glaçage', rect(x - 9, 420, 18, 112 + k * 14)); });
    etage(388, 84, 112, 'Lilas', 'Indigo', 3, (i, x, k) => fleur(d, x, 346 + k * 10, 28, 5, i % 2 ? 'Flamme' : 'Glaçage', 'Framboise'));
    // Fruits et fleurs en cascade
    for (const [x, y, a] of [[286, 262, 2.6], [434, 262, 0.1], [486, 396, 0], [540, 548, 0], [592, 716, 0], [234, 396, 2.4], [178, 556, 2.4]]) { feuille2(d, x, y, 58, 32, a, 'Feuille', 'Sapin'); feuille2(d, x, y, 52, 28, a + 0.9, 'Sapin', 'Feuille'); }
    for (const [x, y, r] of [[456, 372, 34], [508, 526, 36], [562, 690, 40], [212, 540, 32]]) rose(d, x, y, r, ['Dragée', 'Rose', 'Grenat']);
    for (const [x, y, r, a] of [[482, 410, 24, 0.3], [544, 560, 25, -0.3], [596, 742, 25, 0.2], [246, 392, 24, -0.2], [176, 566, 24, 0.3], [140, 712, 26, -0.2]]) fraise(d, x, y, r, a);
    // Sommet : fraises et bougies
    for (const [x, h] of [[312, 64], [360, 84], [408, 64]]) bougie(d, x, 262, h, 17, { cire: 'Glaçage', ombre: 'Rose', flamme: 'Or', coeur: 'Flamme' });
    for (const [x, a] of [[294, -0.3], [336, 0.1], [384, -0.1], [426, 0.3]]) fraise(d, x, 262, 24, a);
    // Au pied : macarons et tasses
    for (const [x, y, a, b] of [[70, 944, 'Menthe', 'Lagon'], [142, 962, 'Pêche', 'Bronze'], [582, 962, 'Lilas', 'Indigo'], [654, 944, 'Dragée', 'Rose']] as const) { d.pose(a, courbe([x - 36, y, 1], [x - 26, y - 25], [x + 26, y - 25], [x + 36, y, 1])); d.pose('Glaçage', plaque(x - 34, y - 2, 68, 12, 5)); d.pose(b, courbe([x - 36, y + 9, 1], [x + 36, y + 9, 1], [x + 26, y + 32], [x - 26, y + 32])); }
  },
} satisfies Modele;
