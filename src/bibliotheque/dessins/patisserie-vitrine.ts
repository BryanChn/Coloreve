import { courbe, etoile, ovale, plaque, poly, rect, ruban, secteur, suite, type Crayon } from '../crayon';
import { feuille2, fleur, rameau } from '../motifs';
import type { Modele } from '../types';

const PI = Math.PI, L = 1080, H = 1536;
type Trio = [string, string, string];
const ROSE: Trio = ['Dragée', 'Rose', 'Framboise'], VERT: Trio = ['Pistache', 'Mousse', 'Sapin'], JAUNE: Trio = ['Citron', 'Or', 'Caramel'], MAUVE: Trio = ['Parme', 'Lilas', 'Violette'], BLEU: Trio = ['Glacier', 'Lagon', 'Encre'], BRUN: Trio = ['Caramel', 'Praline', 'Chocolat'];

// Chaque gâteau est posé en (0, 0), le milieu de sa base.
function petitGateau(d: Crayon, [a, b, c]: Trio, papier: string) {
  const f = poly([-34, -44], [34, -44], [25, 0], [-25, 0]); d.pose(papier, f); d.dans(f, () => { for (let i = 0; i < 2; i++) d.pose('Lait', poly([-22 + i * 27, -50], [-6 + i * 27, -50], [-4 + i * 18, 4], [-17 + i * 18, 4])); });
  d.volume(courbe([-43, -42], [-34, -66], [0, -76], [34, -66], [43, -42], [0, -34]), a, b, -9, -6); d.volume(courbe([-29, -68], [-20, -88], [0, -96], [20, -88], [29, -68], [0, -60]), a, b, -8, -5); d.pose(c, ovale(0, -100, 13));
}
function macaron(d: Crayon, [a, b]: Trio, x: number, y: number) {
  d.pose(a, courbe([x - 36, y - 33, 1], [x - 26, y - 54], [x + 26, y - 54], [x + 36, y - 33, 1])); d.pose('Lait', plaque(x - 34, y - 34, 68, 13, 5)); d.pose(b, courbe([x - 36, y - 21, 1], [x + 36, y - 21, 1], [x + 27, y], [x - 27, y]));
}
function part(d: Crayon, [a, b, c]: Trio) {
  d.pose(a, poly([-54, -66], [38, -84], [54, -62], [-54, -44])); d.pose('Lait', poly([-54, -46], [54, -64], [54, -48], [-54, -32])); d.pose(b, poly([-54, -33], [54, -49], [54, -33], [-54, -18])); d.pose(c, poly([-54, -19], [54, -34], [54, 0], [-54, 0])); d.volume(ovale(22, -88, 15), 'Fraise', 'Grenat', -5, -4); d.pose('Lait', courbe([-40, -62], [-30, -84], [-8, -80], [-4, -68], [-20, -62]));
}
function eclair(d: Crayon, [a, b]: Trio) {
  d.volume(plaque(-62, -40, 124, 40, 19), 'Caramel', 'Praline', 0, -12); d.pose(a, courbe([-56, -26], [-46, -46], [0, -50], [46, -46], [56, -26], [30, -20], [10, -27], [-14, -19], [-36, -26])); for (const x of [-32, 0, 32]) d.pose(b, ruban([x - 9, -30, 12], [x + 7, -42, 12]));
}
function choux(d: Crayon, [a, b]: Trio) {
  d.volume(courbe([-46, -14], [-40, -46], [0, -58], [40, -46], [46, -14], [0, 0]), 'Caramel', 'Praline', -7, -9); d.pose(a, courbe([-42, -30], [-26, -60], [26, -60], [42, -30], [26, -20], [12, -30], [-4, -18], [-22, -30]));
  for (const x of [-20, 0, 20]) d.pose('Lait', ovale(x, -58, 12.5, 11)); d.volume(ovale(0, -80, 25, 21), a, b, -6, -6); d.pose('Lait', ovale(0, -106, 11));
}
function tartelette(d: Crayon, [a, b, c]: Trio) {
  d.pose('Caramel', poly([-54, -30], [54, -30], [40, 0], [-40, 0])); for (let i = 0; i < 4; i++) d.pose('Praline', poly([-46 + i * 25, -30], [-34 + i * 25, -30], [-27 + i * 18, 0], [-37 + i * 19, 0])); d.pose('Lait', ovale(0, -32, 56, 13));
  for (const [x, k] of [[-34, a], [-11, b], [12, a], [35, b]] as const) d.volume(ovale(x, -44, 15), k, c, -4, -4); for (const [x, k] of [[-22, b], [1, a], [24, b]] as const) d.pose(k, ovale(x, -62, 13)); feuille2(d, 6, -70, 34, 24, -1.1, 'Pistache', 'Sapin');
}
function croissant(d: Crayon) {
  d.pose('Praline', courbe([-62, 0], [-54, -34], [-24, -56], [24, -56], [54, -34], [62, 0], [40, -4], [24, -20], [-24, -20], [-40, -4])); for (const [x, y, a, l] of [[-48, -20, -0.9, 14], [-27, -38, -0.45, 17], [0, -44, 0, 19], [27, -38, 0.45, 17], [48, -20, 0.9, 14]]) d.a(x, y, { angle: a }, () => d.pose('Caramel', ovale(0, 0, l * 0.62, l * 1.15)));
}
function gateauRond(d: Crayon, [a, b, c]: Trio, r = 74, h = 74) {
  d.pose('Or', ovale(0, -4, r + 16, 11)); d.pose(b, courbe([-r, -8, 1], [0, 4], [r, -8, 1], [r, -h, 1], [-r, -h, 1])); for (let i = 0; i < 5; i++) d.pose(i % 2 ? a : c, rect(-r + 6 + i * (r * 2 - 8) / 5, -34, (r * 2) / 5 - 10, 22));
  const p: [number, number, number?][] = [[-r - 4, -h - 4, 1]]; for (let i = 0; i <= 6; i++) p.push([-r - 2 + (i * (2 * r + 4)) / 6, -h + (i % 2 ? 30 : 12)]); p.push([r + 4, -h - 4, 1]); d.pose(a, courbe(...p)); d.pose('Lait', ovale(0, -h - 3, r + 4, 15));
  for (let i = 0; i < 4; i++) d.volume(ovale(-r * 0.68 + i * r * 0.45, -h - 16, 15), 'Fraise', 'Grenat', -4, -4);
}
function bocal(d: Crayon, bonbons: string[], h: () => number) {
  d.pose('Glacier', plaque(-40, -96, 80, 96, 16)); d.dans(plaque(-33, -80, 66, 74, 11), () => { d.pose('Encre', rect(-40, -90, 80, 100)); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) d.pose(bonbons[Math.floor(h() * bonbons.length)], ovale(-33 + i * 21 + (j % 2 ? 10 : 0), -72 + j * 17, 11, 9.5)); }); d.pose('Rose', plaque(-34, -112, 68, 20, 5)); d.pose('Or', ovale(0, -119, 12));
}

export default {
  fond: 'Brique', largeur: L, hauteur: H,
  couleurs: {
    Brique: '#8a4a4c', Rouille: '#6b3440', Encre: '#2b2745', Violette: '#5a3f86', Lilas: '#9b7cc4', Parme: '#d3bfe6', Glacier: '#c5e4ea', Lagon: '#3f97a8', Sapin: '#2a6055', Mousse: '#6aa361', Pistache: '#b9d483', Lait: '#fff4e2',
    Citron: '#fbe07a', Or: '#f0af3a', Caramel: '#d3904f', Praline: '#a4643a', Chocolat: '#5b352f', Dragée: '#f9c2c8', Rose: '#ea8099', Framboise: '#b8305f', Fraise: '#e0383f', Grenat: '#7e1b3a',
  },
  dessiner(d) {
    const h = suite(31), a = (x: number, y: number, k: number, f: () => void) => d.a(x, y, { echelle: k }, f);
    // Façade de briques et enseigne
    for (let j = 0; j < 7; j++) for (let i = -1; i < 12; i++) if (h() < 0.62) d.pose('Rouille', rect(i * 96 + (j % 2 ? 48 : 0) + 3, j * 44 + 2, 90, 38));
    d.pose('Sapin', plaque(150, 34, 780, 156, 26)); d.pose('Or', plaque(166, 50, 748, 124, 18)); d.pose('Encre', plaque(180, 64, 720, 96, 12));
    a(540, 152, 0.92, () => croissant(d)); a(410, 154, 0.72, () => petitGateau(d, ROSE, 'Lagon')); a(670, 154, 0.72, () => petitGateau(d, MAUVE, 'Rose')); a(290, 148, 1.05, () => macaron(d, VERT, 0, 0)); a(790, 148, 1.05, () => macaron(d, JAUNE, 0, 0)); for (const [x, y, r] of [[218, 112, 22], [352, 92, 16], [476, 88, 16], [604, 88, 16], [728, 92, 16], [862, 112, 22]]) d.pose('Citron', etoile(x, y, r, 4, 0.45));
    // Lanternes
    for (const x of [74, 1006]) { d.pose('Encre', rect(x - 9, 40, 18, 40), poly([x - 34, 100], [x + 34, 100], [x + 16, 74], [x - 16, 74]), rect(x - 34, 178, 68, 14)); d.pose('Or', rect(x - 28, 100, 56, 78)); d.pose('Citron', ovale(x, 142, 17, 28)); }
    // Store rayé
    for (let i = 0; i < 12; i++) { const x = i * 90; d.pose(i % 2 ? 'Lait' : 'Framboise', poly([x * 0.92 + 43, 226], [(x + 90) * 0.92 + 43, 226], [x + 90, 330], [x, 330])); d.pose(i % 2 ? 'Dragée' : 'Rose', secteur(x + 45, 330, 0, 45, 0, PI)); } d.pose('Or', rect(36, 214, 1008, 17));
    // Vitrine : cadre, fond de nuit, étagères
    d.pose('Sapin', rect(20, 392, 1040, 1010)); d.pose('Mousse', rect(36, 408, 1008, 978)); d.pose('Encre', rect(52, 424, 976, 946)); 
    for (let i = 0; i < 8; i++) d.pose('Violette', rect(70 + i * 122, 424, 60, 946));
    const planche = (y: number) => { d.pose('Glacier', rect(52, y, 976, 15)); for (let i = 0; i < 20; i++) d.pose(i % 2 ? 'Lait' : 'Dragée', secteur(52 + i * 48.8 + 24.4, y + 14, 0, 24, 0, PI)); };
    // Guirlande de lampes
    for (let i = 0; i < 13; i++) { const x = 84 + i * 76, y = 446 + 14 * Math.sin((i * PI) / 3); d.pose(['Or', 'Rose', 'Lagon'][i % 3], ovale(x, y, 15, 18)); d.pose('Citron', ovale(x, y + 2, 7)); }
    // Rang 1 : bocaux et gâteau ; rang 2 : petits gâteaux ; rang 3 : macarons ; rang 4 : tartes et éclairs ; rang 5 : grands gâteaux
    planche(620); [['Fraise', 'Citron', 'Lait'], ['Lagon', 'Parme', 'Dragée'], ['Pistache', 'Or', 'Lait'], ['Rose', 'Violette', 'Citron']].forEach((b, i) => a([110, 214, 866, 970][i], 620, 1.12, () => bocal(d, b, h)));
    a(362, 612, 1.16, () => gateauRond(d, ROSE)); a(718, 612, 1.16, () => gateauRond(d, BLEU)); a(540, 616, 1.3, () => choux(d, VERT));
    planche(800); ([[ROSE, 'Lagon'], [VERT, 'Rose'], [JAUNE, 'Violette'], [MAUVE, 'Or'], [BLEU, 'Framboise'], [ROSE, 'Mousse'], [BRUN, 'Lagon'], [VERT, 'Fraise'], [MAUVE, 'Rose']] as [Trio, string][]).forEach(([c, p], i) => a(106 + i * 108.5, 800, 1.12, () => petitGateau(d, c, p)));
    planche(980); const M = [ROSE, VERT, JAUNE, MAUVE, BLEU, BRUN]; for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) for (let i = 0; i < 3 - j; i++) macaron(d, M[(k * 2 + i + j * 4) % 6], [104, 460, 816][k] + i * 78 + j * 39, 980 - j * 56); for (const [x, c] of [[372, ROSE], [730, MAUVE]] as const) a(x, 980, 1.15, () => choux(d, c));
    planche(1160); a(124, 1160, 1.12, () => tartelette(d, ['Fraise', 'Rose', 'Grenat'])); a(262, 1160, 1.08, () => eclair(d, BRUN)); a(402, 1160, 1.12, () => part(d, ROSE)); a(540, 1160, 1.12, () => tartelette(d, ['Lagon', 'Lilas', 'Encre'])); a(680, 1160, 1.12, () => part(d, VERT)); a(818, 1160, 1.08, () => eclair(d, ROSE)); a(956, 1160, 1.12, () => tartelette(d, ['Citron', 'Or', 'Caramel']));
    d.pose('Praline', rect(52, 1346, 976, 40)); for (let i = 0; i < 10; i++) d.pose('Caramel', rect(58 + i * 98, 1351, 86, 20));
    a(180, 1338, 1.4, () => gateauRond(d, VERT)); a(900, 1338, 1.4, () => gateauRond(d, MAUVE)); a(400, 1346, 1.25, () => croissant(d)); a(680, 1346, 1.25, () => croissant(d));
    // Croquembouche au centre
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5 - j; i++) d.volume(ovale(540 - (4 - j) * 21 + i * 42, 1322 - j * 34, 23), j % 2 ? 'Or' : 'Caramel', 'Praline', -7, -7); d.pose('Citron', etoile(540, 1162, 26, 5, 0.5));
    // Trottoir, pots de fleurs, chat
    d.pose('Lilas', rect(0, 1402, L, 140)); for (let j = 0; j < 3; j++) for (let i = -1; i < 9; i++) if ((i + j) % 3) d.pose(j % 2 ? 'Parme' : 'Violette', plaque(i * 134 + j * 46, 1408 + j * 44, 120, 36, 8));
    for (const [x, c] of [[92, ROSE], [988, MAUVE]] as const) { for (const [u, k] of [[-0.45, 200], [0, 230], [0.45, 200]]) rameau(d, [[x, 1420, 12], [x + u * 60, 1420 - k * 0.5, 11], [x + u * 160, 1420 - k, 10]], 4, 60, 30, ['Mousse', 'Pistache'], 'Sapin'); for (const [u, v] of [[-62, 1236], [4, 1196], [66, 1240], [-34, 1310], [40, 1316]]) fleur(d, x + u, v, 36, 6, c[0], 'Or', c[1]); d.volume(poly([x - 56, 1410], [x + 56, 1410], [x + 42, 1510], [x - 42, 1510]), 'Lagon', 'Sapin', 14, 0); d.pose('Glacier', plaque(x - 64, 1392, 128, 26, 8)); }
    const chat = courbe([300, 1500, 1], [292, 1440], [310, 1390], [350, 1380], [392, 1400], [404, 1450], [400, 1500, 1]); d.pose('Caramel', ruban([396, 1490, 24], [452, 1486, 22], [470, 1440, 20], [448, 1416, 13])); d.volume(chat, 'Or', 'Caramel', -12, 0); for (const y of [1420, 1448, 1476]) d.pose('Praline', ruban([396, y, 14], [364, y + 4, 12], [350, y + 2, 5]));
    d.pose('Or', poly([296, 1356], [300, 1300], [334, 1330]), poly([392, 1356], [388, 1300], [354, 1330])); d.pose('Rose', poly([305, 1344], [307, 1318], [324, 1334]), poly([383, 1344], [381, 1318], [364, 1334])); d.volume(ovale(344, 1366, 54, 45), 'Or', 'Caramel', -5, -8); d.pose('Praline', poly([336, 1322], [352, 1322], [344, 1346])); d.pose('Lait', ovale(344, 1384, 26, 17)); d.pose('Encre', ovale(322, 1364, 7, 9), ovale(366, 1364, 7, 9)); d.pose('Framboise', ovale(344, 1376, 8, 6)); d.pose('Framboise', ruban([306, 1404, 14], [344, 1414, 15], [384, 1404, 14])); d.pose('Citron', ovale(344, 1420, 10));
  },
} satisfies Modele;
