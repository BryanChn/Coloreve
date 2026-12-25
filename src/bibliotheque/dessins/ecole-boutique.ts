import { courbe, etoile, feuille, ovale, plaque, poly, rect, ruban, secteur, suite, type Crayon } from '../crayon';
import { bougie, cristal, feuille2, livres } from '../motifs';
import type { Modele } from '../types';

const PI = Math.PI, L = 1080, H = 1536;
type Duo = [string, string];
const DUOS: Duo[] = [['Rubis', 'Grenat'], ['Émeraude', 'Bouteille'], ['Azur', 'Cobalt'], ['Lilas', 'Violette'], ['Or', 'Ambre'], ['Rose', 'Magenta'], ['Tilleul', 'Émeraude'], ['Turquoise', 'Azur']];

/** Fiole posée en (0, 0) ; `forme` : ronde, conique, droite ou goutte. */
function fiole(d: Crayon, forme: number, [a, b]: Duo) {
  const f = [ovale(0, -30, 32, 30), poly([-12, -66], [12, -66], [34, 0], [-34, 0]), plaque(-24, -70, 48, 70, 9), courbe([0, -84], [30, -28], [18, -2], [-18, -2], [-30, -28])][forme], haut = [-58, -64, -68, -74][forme];
  d.pose('Verre', rect(-10, haut - 20, 20, 32)); d.pose('Verre', f); d.dans(f, () => { const g = f.map((v, i) => (i % 2 ? -34 + (v + 34) * 0.8 : v * 0.78)); d.dans(g, () => { d.pose(a, rect(-50, -46, 100, 60)); d.pose(b, rect(4, -46, 60, 60)); d.pose('Lait', ovale(-9, -26, 7), ovale(9, -14, 6.5)); }); });
  d.pose('Chêne', plaque(-13, haut - 34, 26, 18, 4));
}
function chapeau(d: Crayon, [a, b]: Duo) {
  d.pose(b, ovale(0, -6, 62, 13)); const c = courbe([-38, -10, 1], [-24, -60], [-10, -104], [26, -128], [44, -104], [24, -94], [24, -60], [38, -10, 1], [0, -2]); d.volume(c, a, b, -9, 0); d.dans(c, () => d.pose('Or', courbe([-44, -34, 1], [0, -24], [44, -34, 1], [44, -14, 1], [0, -4], [-44, -14, 1]))); d.pose('Lait', etoile(4, -66, 15, 5, 0.5));
}
function boule(d: Crayon, [a, b]: Duo) {
  d.pose('Ambre', poly([-32, 0], [32, 0], [20, -24], [-20, -24])); d.pose(b, ovale(0, -58, 42)); d.pose(a, ovale(-4, -62, 34)); d.pose('Lait', courbe([-24, -56], [-8, -76], [12, -60], [22, -72], [16, -46], [-6, -52])); d.pose('Or', etoile(-2, -40, 13, 4, 0.5));
}
function chaudron(d: Crayon, [a, b]: Duo) {
  d.pose('Encre', rect(-40, -14, 16, 16), rect(24, -14, 16, 16)); d.volume(courbe([-50, -66, 1], [50, -66, 1], [58, -34], [34, -6], [-34, -6], [-58, -34]), 'Ardoise', 'Encre', -14, 0); d.pose('Encre', plaque(-60, -80, 120, 20, 8)); d.pose(a, courbe([-50, -78, 1], [-36, -98], [-10, -90], [14, -104], [38, -90], [50, -78, 1])); d.pose(b, ovale(-22, -106, 10), ovale(12, -118, 12), ovale(34, -106, 8)); d.pose('Or', etoile(0, -36, 17, 5, 0.5));
}
function oeuf(d: Crayon, [a, b]: Duo) {
  d.pose('Miel', courbe([-46, -14], [-30, -30], [30, -30], [46, -14], [30, 0], [-30, 0])); const f = courbe([0, -104], [28, -66], [32, -34], [0, -12], [-32, -34], [-28, -66]); d.pose(a, f); d.dans(f, () => { for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2) d.pose(b, ovale(-30 + i * 20 + (j % 2) * 3, -96 + j * 16, 10, 9)); }); d.pose('Chêne', ruban([-46, -12, 10], [0, -2, 12], [46, -12, 10]));
}
/** Chouette perchée, vue de face. */
function chouette(d: Crayon) {
  const c = courbe([0, -150], [46, -130], [54, -70], [34, -12], [0, 0], [-34, -12], [-54, -70], [-46, -130]); d.volume(c, 'Miel', 'Chêne', -10, 0); d.pose('Lait', courbe([0, -86], [28, -74], [26, -30], [0, -10], [-26, -30], [-28, -74])); for (const [x, y] of [[-12, -64], [12, -64], [0, -48], [-12, -32], [12, -32]]) d.pose('Miel', secteur(x, y, 0, 10, 0, PI));
  for (const s of [-1, 1]) { d.pose('Chêne', poly([s * 14, -140], [s * 50, -168], [s * 46, -120])); d.pose('Lait', ovale(s * 20, -112, 22)); d.pose('Or', ovale(s * 19, -112, 14)); d.encre(ovale(s * 18, -112, 7)); d.pose('Chêne', courbe([s * 40, -84], [s * 58, -50], [s * 36, -14], [s * 34, -50])); } d.pose('Ambre', poly([-9, -104], [9, -104], [0, -84]));
}

export default {
  fond: 'Noyer', largeur: L, hauteur: H,
  couleurs: {
    Noyer: '#3d2730', Bois: '#6b4036', Chêne: '#94603f', Miel: '#cf9a5b', Encre: '#211b35', Ardoise: '#4d4b6b', Verre: '#bfdfe4', Lait: '#fdf1dc', Or: '#f5bd46', Ambre: '#c9772d', Rubis: '#d53a45', Grenat: '#861f3f', Rose: '#f39fb0', Magenta: '#b93a7a',
    Lilas: '#b596df', Violette: '#65409a', Azur: '#4c9ed0', Cobalt: '#2c4c94', Turquoise: '#74cfc3', Émeraude: '#3a9a6c', Bouteille: '#1e5a50', Tilleul: '#b4d468',
  },
  dessiner(d) {
    const h = suite(73), a = (x: number, y: number, k: number, f: () => void) => d.a(x, y, { echelle: k }, f);
    // Mur de lattes, poutres
    for (let i = 0; i < 12; i++) d.pose('Bois', rect(i * 92 + 6, -10, 70, 1100)); d.pose('Chêne', rect(0, 0, L, 40)); for (let i = 0; i < 9; i++) d.pose('Miel', rect(i * 122 + 6, 8, 108, 20));
    // Œil-de-bœuf au centre : nuit, comète, planètes
    d.pose('Chêne', ovale(540, 262, 190)); d.pose('Or', ovale(540, 262, 172)); d.pose('Cobalt', ovale(540, 262, 156)); d.dans(ovale(540, 262, 156), () => { d.pose('Violette', courbe([360, 330], [520, 260], [720, 300], [720, 460], [360, 460])); d.pose('Lait', ovale(600, 210, 48)); d.pose('Cobalt', ovale(622, 196, 40)); d.pose('Rose', ovale(456, 300, 30)); d.pose('Or', courbe([402, 316], [456, 290], [512, 276], [458, 312])); d.pose('Turquoise', ovale(560, 352, 22)); d.pose('Lait', etoile(460, 190, 24, 5, 0.5), etoile(520, 230, 17, 4, 0.42), etoile(646, 320, 18, 4, 0.42), etoile(410, 240, 16, 4, 0.42), etoile(520, 390, 16, 4, 0.42), etoile(560, 136, 16, 4, 0.42)); d.pose('Azur', ruban([446, 200, 22], [400, 226, 14], [360, 262, 4])); });
    d.pose('Chêne', rect(532, 104, 16, 318), rect(384, 254, 314, 16)); for (let i = 0; i < 12; i++) { const t = (i * PI) / 6 + 0.26; d.pose('Ambre', ovale(540 + Math.cos(t) * 181, 262 + Math.sin(t) * 181, 11)); }
    // Lampes suspendues
    for (const [x, y, k] of [[330, 150, 0], [750, 150, 3]]) { d.pose('Encre', rect(x - 6, 40, 12, y - 60)); d.pose('Ambre', poly([x - 34, y], [x + 34, y], [x + 14, y - 34], [x - 14, y - 34])); d.pose(DUOS[k][0], courbe([x - 36, y, 1], [x + 36, y, 1], [x + 26, y + 60], [x - 26, y + 60])); d.pose('Or', ovale(x, y + 28, 20, 24)); d.pose('Lait', ovale(x, y + 32, 9, 13)); d.pose('Ambre', plaque(x - 24, y + 58, 48, 15, 5)); }
    // Étagères de gauche et de droite
    const planche = (x0: number, x1: number, y: number) => { d.pose('Miel', rect(x0, y, x1 - x0, 16)); d.pose('Chêne', rect(x0, y + 16, x1 - x0, 12)); };
    const R: [number, number, number, number][] = [[24, 300, 190, 0], [780, 1056, 190, 1], [24, 330, 350, 2], [750, 1056, 350, 3], [24, 340, 520, 4], [740, 1056, 520, 5], [24, 1056, 700, 6], [24, 1056, 880, 7]];
    for (const [x0, x1, y] of R) { d.pose('Encre', rect(x0, y - 142, x1 - x0, 142)); for (let x = x0 + 10; x + 40 < x1; x += 80) d.pose('Ardoise', rect(x, y - 142, 38, 142)); }
    for (const [x0, , y, r] of R.slice(0, 6)) {
      if (r === 0 || r === 3) for (let i = 0; i < 3; i++) a(x0 + 52 + i * 88, y, 1.12, () => fiole(d, (i + r) % 4, DUOS[(i * 3 + r) % 8]));
      if (r === 1) livres(d, 792, 1044, y, 130, ['Rubis', 'Émeraude', 'Cobalt', 'Violette', 'Ambre', 'Magenta', 'Bouteille'], ['Or', 'Lait'], h);
      if (r === 2) { a(92, y, 1.04, () => chapeau(d, DUOS[3])); a(232, y, 1.04, () => chapeau(d, DUOS[1])); }
      if (r === 4) { a(84, y, 1.1, () => oeuf(d, DUOS[7])); a(184, y, 1.1, () => oeuf(d, DUOS[0])); a(284, y, 1.1, () => oeuf(d, DUOS[4])); }
      if (r === 5) { a(804, y, 1.2, () => boule(d, DUOS[3])); a(914, y, 1.2, () => boule(d, DUOS[7])); a(1008, y, 1.05, () => boule(d, DUOS[5])); }
    }
    livres(d, 36, 330, 700, 134, ['Rubis', 'Cobalt', 'Émeraude', 'Violette', 'Ambre', 'Magenta'], ['Or', 'Lait', 'Rose'], h); livres(d, 760, 1044, 700, 134, ['Bouteille', 'Magenta', 'Cobalt', 'Ambre', 'Rubis', 'Violette'], ['Or', 'Lait', 'Turquoise'], h);
    for (let i = 0; i < 4; i++) a(388 + i * 98, 700, 1.16, () => fiole(d, (i * 3 + 1) % 4, DUOS[(i * 5 + 2) % 8]));
    for (let i = 0; i < 3; i++) a(100 + i * 146, 880, 1.02, () => chaudron(d, DUOS[[1, 5, 2][i]])); for (const [i, x] of [560, 668, 770].entries()) a(x, 880, 1.12, () => chapeau(d, DUOS[[0, 2, 5][i]])); for (let i = 0; i < 3; i++) for (const [u, t, k] of [[-20, -0.3, 80], [0, 0, 112], [20, 0.3, 78]]) cristal(d, 850 + i * 78 + u, 880, k, 32, t, [['Lait', 'Turquoise', 'Azur'], ['Lait', 'Rose', 'Magenta'], ['Lait', 'Lilas', 'Violette']][i] as [string, string, string]);
    for (const [x0, x1, y] of R) planche(x0, x1, y);
    // Herbes suspendues sous la fenêtre
    for (let i = 0; i < 4; i++) { const x = 420 + i * 80; d.pose('Ambre', rect(x - 6, 462, 12, 26)); for (const [t, c] of [[1.05, 'Émeraude'], [1.57, 'Tilleul'], [2.1, 'Bouteille']] as const) d.pose(c, feuille(x, 484, 66, 26, t)); d.pose(i % 2 ? 'Rose' : 'Lilas', ovale(x, 488, 12)); } d.pose('Miel', rect(374, 450, 332, 16));
    // Comptoir
    d.pose('Miel', rect(0, 1130, L, 34)); d.pose('Chêne', rect(0, 1164, L, 380)); for (let i = 0; i < 4; i++) { const x = 24 + i * 262; d.pose('Bois', rect(x, 1186, 246, 220)); d.pose('Miel', rect(x + 14, 1200, 218, 192)); d.pose('Chêne', rect(x + 28, 1214, 190, 164)); d.pose('Or', etoile(x + 123, 1296, 62, 8, 0.6)); d.pose(DUOS[i * 2 % 8][1], ovale(x + 123, 1296, 32)); d.pose(DUOS[i * 2 % 8][0], etoile(x + 123, 1296, 26, 5, 0.5)); for (const [u, v] of [[44, 230], [202, 230], [44, 362], [202, 362]]) d.pose('Ambre', ovale(x + u, 1000 + v, 9)); }
    // Sur le comptoir : balance, grimoire ouvert, chouette, chandelles, plume, pièces
    a(150, 1130, 1.24, () => chouette(d)); d.pose('Or', rect(338, 950, 14, 170)); d.pose('Ambre', plaque(300, 1112, 90, 20, 7)); d.pose('Or', ruban([262, 968, 11], [345, 950, 16], [428, 968, 11])); d.pose('Rubis', ovale(345, 944, 15)); for (const [x, y] of [[262, 1040], [428, 1040]]) { d.trait([x, 968, 3], [x - 34, y, 3]); d.trait([x, 968, 3], [x + 34, y, 3]); d.pose('Ambre', secteur(x, y, 0, 42, 0, PI, 0.62)); } for (const [x, y, c] of [[248, 1028, 'Turquoise'], [274, 1026, 'Rose'], [414, 1028, 'Tilleul'], [440, 1026, 'Lilas']] as const) d.pose(c, ovale(x, y, 14, 13));
    d.pose('Grenat', poly([486, 1130], [470, 1056], [770, 1056], [754, 1130])); for (const s of [-1, 1]) { const f = courbe([620, 1040, 1], [620 + s * 70, 1020], [620 + s * 146, 1036, 1], [620 + s * 132, 1112, 1], [620 + s * 62, 1100], [620, 1120, 1]); d.pose('Lait', f); for (let j = 0; j < 3; j++) d.trait([620 + s * 22, 1052 + j * 17, 3], [620 + s * 70, 1044 + j * 17, 3], [620 + s * 120, 1052 + j * 17, 3]); } d.pose('Rubis', poly([610, 1040], [630, 1040], [632, 1150], [620, 1138], [608, 1150]));
    for (const [x, k, c] of [[818, 120, 'Rose'], [868, 80, 'Lilas'], [914, 150, 'Turquoise']] as const) bougie(d, x, 1130, k, 34, { cire: 'Lait', ombre: c, flamme: 'Or', coeur: 'Lait' }); d.pose('Cobalt', plaque(972, 1078, 62, 54, 12)); d.pose('Azur', plaque(984, 1062, 38, 20, 5)); d.pose('Verre', feuille(1002, 1066, 150, 40, -1.35, 12)); d.pose('Azur', feuille(1002, 1066, 100, 16, -1.35, 8));
    // Au sol : carrelage, balais, panier, chat
    for (let j = 0; j < 2; j++) for (let i = 0; i < 12; i++) d.pose((i + j) % 2 ? 'Lilas' : 'Violette', rect(i * 90, 1424 + j * 56, 90, 58));
    d.pose('Bois', poly([740, 1400], [1010, 1400], [980, 1520], [770, 1520])); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) d.pose((i + j) % 2 ? 'Miel' : 'Chêne', rect(782 + i * 32, 1410 + j * 36, 32, 34)); d.pose('Miel', plaque(730, 1386, 290, 26, 10)); for (const [x, c, e] of [[790, 'Émeraude', 'Bouteille'], [850, 'Rubis', 'Grenat'], [910, 'Azur', 'Cobalt'], [966, 'Or', 'Ambre']] as const) { d.pose(c, plaque(x - 26, 1318, 40, 74, 8)); d.pose(e, rect(x - 26, 1340, 40, 16)); d.pose('Lait', ovale(x - 6, 1318, 21, 9)); }
    for (const [x, t, c, e] of [[70, 0.05, 'Miel', 'Ambre'], [140, -0.06, 'Tilleul', 'Émeraude']] as const) d.a(x, 1500, { angle: t }, () => { d.pose('Bois', rect(-9, -310, 18, 190)); for (const u of [-34, -17, 0, 17, 34]) d.pose((u + 34) % 2 ? c : u ? e : c, ruban([u * 0.3, -136, 14], [u, -70, 20], [u * 1.1, 10, 13])); d.pose('Rubis', plaque(-20, -140, 40, 20, 6)); });
    const c = courbe([350, 1520, 1], [340, 1440], [380, 1390], [460, 1384], [530, 1420], [540, 1520, 1]); d.pose('Encre', ruban([530, 1506, 26], [600, 1510, 24], [628, 1460, 20], [604, 1430, 12])); d.volume(c, 'Ardoise', 'Encre', -14, 0); d.pose('Ardoise', poly([350, 1370], [342, 1300], [388, 1336]), poly([450, 1370], [458, 1300], [412, 1336])); d.pose('Rose', poly([358, 1356], [353, 1322], [378, 1340]), poly([442, 1356], [447, 1322], [422, 1340])); d.volume(ovale(400, 1378, 62, 50), 'Ardoise', 'Encre', -5, -8); for (const x of [376, 424]) { d.pose('Tilleul', ovale(x, 1372, 14, 13)); d.encre(ovale(x, 1372, 4, 11)); } d.pose('Lait', ovale(400, 1398, 24, 14)); d.pose('Rose', ovale(400, 1390, 8, 6)); d.pose('Magenta', ruban([356, 1420, 15], [400, 1432, 16], [444, 1420, 15])); d.pose('Or', ovale(400, 1440, 12)); d.pose('Lait', ovale(376, 1512, 24, 13), ovale(436, 1512, 24, 13));
    feuille2(d, 660, 1500, 80, 40, -0.9, 'Tilleul', 'Émeraude'); feuille2(d, 660, 1500, 80, 40, -2.2, 'Émeraude', 'Bouteille'); a(660, 1524, 0.9, () => fiole(d, 0, DUOS[0]));
  },
} satisfies Modele;
