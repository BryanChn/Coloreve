import { courbe, etoile, ovale, plaque, poly, rect, ruban, secteur, sous, suite, type Crayon } from '../crayon';
import { bougie, etoiles, feuille2, livres, palme } from '../motifs';
import type { Modele } from '../types';

const T = Math.PI * 2;
const DOS = ['Grenat', 'Brique', 'Pétrole', 'Sapin', 'Olive', 'Cobalt', 'Prune', 'Lilas', 'Rose', 'Canard', 'Terre'];
const ORS = ['Or', 'Crème', 'Miel', 'Ciel'];

/** Meuble : montants, tablettes et une rangée de livres par étage. `vides` : étage → largeur laissée libre au bout. */
function meuble(d: Crayon, x0: number, x1: number, etages: number[], h: number, graine: number, vides: Record<number, number>) {
  const hasard = suite(graine);
  d.pose('Suie', rect(x0, etages[0] - h - 6, x1 - x0, etages[etages.length - 1] - etages[0] + h + 6));
  etages.forEach((y, i) => {
    const v = vides[i] ?? 0;
    livres(d, x0 + (v < 0 ? -v : 0), x1 - (v > 0 ? v : 0), y, h, DOS, ORS, hasard);
    d.pose('Noyer', rect(x0 - 14, y, x1 - x0 + 28, 14));
  });
  for (const x of [x0 - 15, x1]) d.pose('Chêne', rect(x, etages[0] - h - 20, 15, etages[etages.length - 1] - etages[0] + h + 34));
}

export default {
  fond: 'Encre',
  couleurs: {
    Encre: '#232a4a', Cobalt: '#35589c', Ciel: '#9cc4dd', Canard: '#3b8c9b', Pétrole: '#1f4f5f', Sapin: '#2c6b4f', Olive: '#7f8a3e', Tilleul: '#b9c66f',
    Suie: '#33222b', Noyer: '#63402f', Chêne: '#96643f', Terre: '#c28657', Miel: '#e0a94b', Or: '#f3cf6b', Crème: '#f8edd3', Sable: '#dcc7a1',
    Brique: '#c65a3c', Grenat: '#9a2b3b', Bordeaux: '#5f1b33', Rose: '#e39c9a', Prune: '#6b3a68', Lilas: '#a58bc0', Orange: '#ef8b3f', Perle: '#c3bfca',
  },
  dessiner(d) {
    // Mur du fond : papier peint à losanges
    for (let r = 0; r < 14; r++) for (let i = 0; i < 9; i++) { const x = 190 + i * 44 + (r % 2) * 22, y = 20 + r * 44; d.pose('Prune', poly([x, y - 20], [x + 15, y], [x, y + 20], [x - 15, y])); }
    // Grande fenêtre ronde
    d.pose('Noyer', ovale(360, 214, 162)); d.pose('Terre', ovale(360, 214, 148)); const vitre = ovale(360, 214, 132); d.pose('Encre', vitre);
    d.dans(vitre, () => {
      d.pose('Cobalt', ovale(410, 180, 150)); d.pose('Canard', ovale(410, 180, 108)); d.pose('Ciel', ovale(410, 176, 68)); d.pose('Crème', ovale(410, 172, 44)); d.pose('Sable', ovale(398, 160, 9), ovale(422, 182, 11), ovale(402, 190, 7));
      etoiles(d, 'Or', [276, 140, 16], [320, 110, 15], [262, 196, 15], [312, 176, 15], [476, 252, 15], [336, 226, 15]);
      d.pose('Pétrole', sous([[200, 300], [280, 252], [350, 290], [430, 260], [520, 300]]));
      for (const [x, y, h] of [[258, 320, 60], [292, 326, 74], [330, 340, 56], [398, 340, 60], [432, 330, 78], [468, 320, 58]]) { d.pose('Sapin', poly([x, y - h], [x + 19, y + 14], [x - 19, y + 14])); d.pose('Olive', poly([x, y - h], [x, y + 14], [x - 19, y + 14])); }
    });
    for (const a of [0, 1, 2, 3]) d.a(360, 214, { angle: (a * T) / 8 }, () => d.pose('Noyer', rect(-138, -6.5, 276, 13)));
    d.pose('Miel', ovale(360, 214, 26)); d.pose('Brique', etoile(360, 214, 22, 8, 0.55));
    for (let i = 0; i < 24; i++) d.pose(i % 2 ? 'Miel' : 'Grenat', ovale(360 + Math.cos((i * T) / 24) * 155, 214 + Math.sin((i * T) / 24) * 155, 7.2));
    // Meuble bas sous la fenêtre
    meuble(d, 206, 514, [482, 574, 666], 78, 11, { 0: 96, 1: -64, 2: 70 });
    // Objets du meuble bas
    d.pose('Canard', courbe([438, 482, 1], [428, 450], [448, 428, 1], [476, 428, 1], [496, 450], [486, 482, 1])); d.pose('Ciel', rect(436, 446, 52, 13)); for (const [a, c] of [[-2.2, 'Tilleul'], [-1.57, 'Olive'], [-0.9, 'Tilleul']] as const) feuille2(d, 462, 430, 40, 20, a, c, 'Sapin');
    d.pose('Sable', plaque(214, 508, 46, 66, 8)); d.pose('Brique', rect(214, 530, 46, 16)); d.pose('Grenat', plaque(224, 500, 26, 14, 4)); d.pose('Crème', ovale(237, 559, 8));
    for (const [i, c, l] of [[0, 'Grenat', 62], [1, 'Miel', 52], [2, 'Cobalt', 60], [3, 'Rose', 46]] as const) d.pose(c, rect(449, 651 - i * 15, l, 15));
    // Colonnes de livres
    const etages = [108, 206, 304, 402, 500, 598, 696, 794];
    meuble(d, 16, 176, etages, 80, 3, { 1: 58, 3: -60, 5: 56, 7: -50 }); meuble(d, 544, 704, etages, 80, 8, { 0: -58, 2: 60, 4: -54, 6: 60 });
    // Petites choses rangées entre les livres
    const plante = (x: number, y: number, pot: string, bord: string) => { for (const a of [-2.5, -2, -1.57, -1.1, -0.6]) feuille2(d, x, y - 28, 40, 19, a, 'Tilleul', 'Sapin'); d.pose(pot, poly([x - 20, y - 32], [x + 20, y - 32], [x + 14, y], [x - 14, y])); d.pose(bord, rect(x - 22, y - 38, 44, 13)); };
    const fiole = (x: number, y: number, c: string, clair: string) => { d.pose('Perle', plaque(x - 7, y - 62, 14, 30, 3)); d.pose('Terre', plaque(x - 9, y - 70, 18, 14, 3)); d.pose('Perle', ovale(x, y - 22, 23, 22)); d.pose(c, secteur(x, y - 22, 0, 22, 0, Math.PI)); d.pose(clair, ovale(x - 5, y - 32, 7)); };
    const globe = (x: number, y: number) => { d.pose('Miel', rect(x - 6.5, y - 16, 13, 12), plaque(x - 18, y - 12, 36, 13, 4)); d.pose('Miel', ovale(x, y - 40, 29)); d.pose('Canard', ovale(x, y - 40, 23)); d.dans(ovale(x, y - 40, 23), () => { d.pose('Tilleul', courbe([x - 22, y - 56], [x - 4, y - 60], [x + 2, y - 42], [x - 12, y - 34]), courbe([x + 6, y - 40], [x + 22, y - 44], [x + 20, y - 24], [x + 8, y - 22])); }); };
    const sablier = (x: number, y: number) => { d.pose('Miel', rect(x - 19, y - 70, 38, 13), rect(x - 19, y - 13, 38, 13)); d.pose('Ciel', poly([x - 15, y - 57], [x + 15, y - 57], [x + 4, y - 35], [x + 15, y - 13], [x - 15, y - 13], [x - 4, y - 35])); d.pose('Orange', poly([x - 13, y - 13], [x + 13, y - 13], [x, y - 32])); };
    plante(147, 206, 'Brique', 'Orange'); fiole(45, 402, 'Grenat', 'Rose'); globe(147, 598); sablier(40, 794);
    fiole(573, 108, 'Canard', 'Ciel'); globe(674, 304); sablier(570, 500); plante(674, 696, 'Cobalt', 'Ciel');
    // Lampes suspendues
    for (const [x, y] of [[212, 58], [508, 58]]) { d.pose('Suie', rect(x - 6.5, -4, 13, y - 16)); d.pose('Or', ovale(x, y + 14, 34)); d.pose('Orange', courbe([x - 24, y + 10, 1], [x - 18, y - 16], [x, y - 24], [x + 18, y - 16], [x + 24, y + 10, 1])); d.pose('Grenat', rect(x - 26, y + 6, 52, 13)); d.pose('Crème', ovale(x, y + 27, 9)); }
    // Parquet
    const lames = ['Chêne', 'Terre', 'Noyer', 'Chêne', 'Terre'];
    for (let r = 0; r < 7; r++) { const y = 808 + r * 32; d.pose(lames[r % 5], rect(0, y, 720, 34)); for (let i = 0; i < 6; i++) d.pose(lames[(r * 2 + i * 3 + 1) % 5], rect(-40 + i * 138 + (r % 3) * 46, y, 70, 32)); }
    // Tapis
    d.pose('Bordeaux', ovale(360, 930, 330, 92)); d.pose('Grenat', ovale(360, 930, 308, 80));
    for (let i = 0; i < 36; i++) { const a = (i * T) / 36; d.pose(i % 2 ? 'Or' : 'Rose', ovale(360 + Math.cos(a) * 288, 930 + Math.sin(a) * 69, 10, 7.5)); }
    d.pose('Pétrole', ovale(360, 930, 260, 56)); for (let i = 0; i < 22; i++) d.pose(i % 2 ? 'Canard' : 'Cobalt', secteur(360, 930, 0, 236, (i * T) / 22, ((i + 1) * T) / 22, 0.2));
    // Bureau
    d.pose('Noyer', rect(196, 742, 328, 160)); d.pose('Chêne', rect(180, 724, 360, 24)); d.pose('Terre', rect(180, 724, 360, 12));
    for (const x of [208, 412]) for (let i = 0; i < 3; i++) { d.pose('Terre', plaque(x, 756 + i * 46, 100, 38, 4)); d.pose('Chêne', plaque(x + 10, 764 + i * 46, 80, 22, 4)); d.pose('Or', ovale(x + 50, 775 + i * 46, 7.5)); }
    d.pose('Suie', rect(320, 756, 80, 146)); d.pose('Bordeaux', courbe([326, 902, 1], [326, 800], [360, 780], [394, 800], [394, 902, 1])); d.pose('Rose', etoile(360, 838, 20, 6, 0.55));
    // Livre ouvert et bougie
    d.symetrie(360, (c) => { d.pose('Grenat', poly([360, 722], [272, 712], [262, 664], [360, 676])); d.pose('Crème', courbe([360, 716, 1], [316, 704], [274, 706, 1], [270, 656, 1], [314, 654], [360, 668, 1])); d.pose(c > 0 ? 'Miel' : 'Ciel', plaque(286, 664, 24, 24, 3)); for (const y of [670, 688]) d.trait([318, y, 2.2], [350, y + 6, 2.2]); });
    bougie(d, 226, 724, 44, 24, { cire: 'Crème', ombre: 'Sable', halo: 'Miel', flamme: 'Orange', coeur: 'Or' });
    d.pose('Cobalt', courbe([476, 724, 1], [472, 696], [498, 696], [494, 724, 1])); d.pose('Ciel', ruban([486, 698, 12], [500, 664, 17], [522, 634, 2]));
    // Chat endormi sur le tapis
    d.volume(courbe([196, 926], [214, 886], [270, 870], [322, 888], [340, 924], [310, 948], [226, 950]), 'Orange', 'Brique', -4, 10); d.dans(courbe([196, 926], [214, 886], [270, 870], [322, 888], [340, 924], [310, 948], [226, 950]), () => { for (const x of [268, 292, 316]) d.pose('Brique', ruban([x, 866, 13], [x + 6, 884, 13], [x + 2, 906, 3])); });
    d.pose('Orange', courbe([190, 926], [184, 890, 1], [206, 900], [226, 900], [248, 890, 1], [244, 926], [218, 944])); d.pose('Crème', ovale(217, 929, 17, 11)); d.pose('Rose', ovale(217, 922, 6.5, 5.8)); d.trait([194, 912, 1.5], [202, 917, 3], [210, 912, 1.5]); d.trait([224, 912, 1.5], [232, 917, 3], [240, 912, 1.5]); d.pose('Orange', ruban([332, 928, 20], [300, 956, 20], [252, 956, 18])); d.pose('Crème', ovale(250, 956, 13, 10));
    // Piles de livres au sol, plantes
    [['Pétrole', 128], ['Or', 112], ['Grenat', 120], ['Lilas', 98], ['Sapin', 106]].forEach(([c, l], i) => { const x = 26 + (i % 2) * 8, y = 990 - i * 20; d.pose(c as string, rect(x, y, l as number, 20)); d.pose('Crème', rect(x + (l as number) - 20, y, 14, 20)); });
    [['Brique', 120], ['Cobalt', 106], ['Tilleul', 114], ['Prune', 92]].forEach(([c, l], i) => { const x = 574 + (i % 2) * 8, y = 992 - i * 20; d.pose(c as string, rect(x, y, l as number, 20)); d.pose('Miel', rect(x + 12, y, 14, 20)); });
    for (const [a, l] of [[-2.6, 104], [-0.5, 90], [-2.15, 130], [-1, 118], [-1.57, 136]]) palme(d, 652, 880, l, 46, a, ['Sapin', 'Tilleul'], 4);
    d.pose('Canard', poly([614, 868], [690, 868], [678, 934], [626, 934])); d.pose('Ciel', rect(608, 858, 88, 17)); for (let i = 0; i < 4; i++) d.pose('Or', poly([620 + i * 17, 898], [629 + i * 17, 884], [638 + i * 17, 898], [629 + i * 17, 912]));
  },
} satisfies Modele;
