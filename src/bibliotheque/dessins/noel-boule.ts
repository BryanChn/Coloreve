import { courbe, etoile, feuille, ovale, plaque, poly, rect, ruban, sous } from '../crayon';
import { bougie, etoiles } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Prune',
  couleurs: {
    Prune: '#472a48', Raisin: '#7a4a72', Nuit: '#2c3b6c', Bleuet: '#5e7ab3', Givre: '#a9cbe0', Neige: '#f5f2ee', Lueur: '#fbe4a4', Or: '#e5aa42',
    Cuivre: '#b06c3a', Bois: '#754636', Suie: '#3d2a33', Houx: '#b5323f', Bordeaux: '#6f1f35', Rose: '#e4a19c', Sapin: '#2d5d4e', Aiguille: '#5a8f63', Biche: '#c99463',
  },
  dessiner(d) {
    // Mur et lumières floues
    for (const [x, y, r, c] of [[60, 80, 50, 'Raisin'], [190, 40, 34, 'Cuivre'], [330, 70, 42, 'Raisin'], [500, 36, 36, 'Cuivre'], [640, 90, 54, 'Raisin'], [40, 240, 34, 'Cuivre'], [690, 250, 36, 'Cuivre'], [36, 420, 44, 'Raisin'], [694, 440, 44, 'Raisin'], [30, 590, 30, 'Cuivre'], [700, 600, 30, 'Cuivre']] as const) { d.pose(c, ovale(x, y, r)); d.pose(c === 'Cuivre' ? 'Or' : 'Rose', ovale(x - r * 0.2, y - r * 0.2, r * 0.42)); }
    // Table
    d.pose('Bois', sous([[-20, 770], [360, 756], [740, 770]])); for (const y of [828, 900, 976]) d.pose('Cuivre', ruban([-10, y, 13], [360, y - 6, 14], [730, y, 13]));
    // Verre
    const verre = ovale(360, 400, 312); d.pose('Givre', verre); d.pose('Nuit', ovale(360, 400, 294));
    d.dans(ovale(360, 400, 294), () => {
      d.pose('Bleuet', ovale(360, 480, 260, 240)); d.pose('Lueur', ovale(470, 230, 58)); d.croissant(ovale(470, 230, 58), 'Or', 9, 9);
      etoiles(d, 'Neige', [230, 190, 16], [320, 150, 15], [380, 220, 15], [180, 280, 15], [560, 300, 15], [280, 260, 14], [420, 140, 14]);
      d.pose('Givre', sous([[40, 480], [150, 420], [260, 470], [380, 400], [500, 460], [600, 420], [700, 480]]));
      const sapin = (x: number, y: number, k: number) => d.a(x, y, { echelle: k }, () => { d.pose('Bois', rect(-9, -20, 18, 30)); for (let e = 2; e >= 0; e--) { const t = -150 + e * 40, l = 36 + e * 15; d.volume(poly([0, t - 10], [l, t + 62], [-l, t + 62]), 'Sapin', 'Aiguille', -12, 0); d.pose('Neige', courbe([0, t - 14, 1], [l * 0.5, t + 26], [l * 0.24, t + 22], [0, t + 34], [-l * 0.24, t + 22], [-l * 0.5, t + 26])); } });
      sapin(118, 560, 0.95); sapin(186, 540, 1.2); sapin(566, 530, 1.05); sapin(624, 560, 0.9); sapin(260, 520, 0.8);
      // Chalet
      d.pose('Suie', rect(456, 316, 32, 90)); d.pose('Neige', plaque(448, 300, 48, 20, 8)); d.pose('Givre', ovale(478, 278, 15, 12), ovale(500, 250, 20, 16));
      d.pose('Cuivre', poly([316, 580], [316, 440], [410, 344], [504, 440], [504, 580])); for (const y of [466, 500, 534]) d.pose('Biche', rect(316, y, 188, 15)); d.pose('Bois', poly([410, 344], [470, 406], [350, 406]));
      d.pose('Bordeaux', poly([288, 460], [410, 324], [532, 460], [508, 466], [410, 358], [312, 466])); d.pose('Neige', courbe([280, 456, 1], [410, 300, 1], [540, 456, 1], [506, 430], [470, 398], [440, 372], [410, 342, 1], [380, 372], [350, 398], [314, 430]));
      d.pose('Bois', courbe([384, 584, 1], [384, 506], [410, 482], [436, 506], [436, 584, 1])); d.pose('Houx', courbe([394, 584, 1], [394, 510], [410, 494], [426, 510], [426, 584, 1])); d.pose('Aiguille', ovale(410, 526, 15)); d.pose('Lueur', ovale(410, 384, 14));
      for (const x of [334, 454]) { d.pose('Bois', plaque(x - 5, 484, 42, 50, 4)); d.pose('Lueur', rect(x + 2, 491, 28, 36)); d.trait([x + 16, 491, 2.4], [x + 16, 527, 2.4]); d.trait([x + 2, 509, 2.4], [x + 30, 509, 2.4]); d.pose('Neige', plaque(x - 9, 532, 50, 14, 5)); }
      d.pose('Neige', sous([[40, 590], [180, 560], [360, 578], [540, 560], [700, 590]])); d.pose('Givre', courbe([392, 582, 1], [430, 582, 1], [430, 620], [380, 660], [400, 710, 1], [310, 710, 1], [320, 650], [390, 616]));
      // Biche
      d.a(216, 640, { echelle: 1.15 }, () => {
        for (const x of [-34, -20, 22, 36]) d.pose('Biche', ruban([x, -30, 15], [x + 1, 6, 12], [x, 38, 11])); d.volume(courbe([-50, -54], [-30, -66], [20, -64], [48, -58], [50, -32], [20, -20], [-30, -22], [-52, -34]), 'Biche', 'Cuivre', 0, 12); d.pose('Neige', ovale(-52, -50, 9));
        d.pose('Biche', courbe([22, -46], [34, -84], [44, -112], [62, -112], [62, -80], [52, -40])); d.pose('Biche', courbe([38, -122], [58, -132], [78, -122], [96, -108], [90, -98], [64, -98], [44, -104])); d.pose('Rose', feuille(46, -122, 34, 18, -2.5)); d.pose('Biche', feuille(54, -126, 34, 18, -1.9)); d.pose('Suie', ovale(93, -105, 6.5, 6)); d.encre(ovale(68, -116, 3.4)); d.pose('Houx', courbe([28, -76, 1], [64, -70, 1], [62, -56, 1], [24, -60, 1])); for (const [x, y] of [[-20, -52], [2, -54], [-8, -40]]) d.pose('Neige', ovale(x, y, 5.6));
      });
      // Luge et sapin décoré
      d.a(540, 640, { echelle: 1.1 }, () => { d.pose('Bois', rect(-10, -20, 20, 30)); for (let e = 2; e >= 0; e--) { const t = -150 + e * 40, l = 36 + e * 14; d.volume(courbe([0, t - 14, 1], [l * 0.42, t + 26], [l, t + 60, 1], [0, t + 70], [-l, t + 60, 1], [-l * 0.42, t + 26]), 'Aiguille', 'Sapin', 6, 5); for (let k = 0; k <= e + 1; k++) d.pose(['Houx', 'Or', 'Rose'][(k + e) % 3], ovale(((k + 0.5) / (e + 2) - 0.5) * l * 1.5, t + 52, 8.5)); } d.pose('Or', etoile(0, -168, 24, 5, 0.5)); });
      for (const [x, y] of [[150, 380], [250, 330], [340, 290], [540, 380], [590, 340], [520, 180], [250, 420], [600, 470], [130, 450], [330, 200], [560, 250], [390, 270]]) d.pose('Neige', ovale(x, y, 8));
      d.pose('Neige', sous([[40, 670], [220, 676], [420, 664], [680, 670]]));
    });
    d.pose('Neige', ruban([120, 330, 2], [150, 240, 17], [206, 170, 17], [258, 136, 2]), ovale(104, 380, 9, 15, 0.2));
    // Socle
    d.volume(courbe([170, 690, 1], [550, 690, 1], [590, 780], [620, 850, 1], [100, 850, 1], [130, 780]), 'Houx', 'Bordeaux', 26, 0); d.pose('Or', plaque(150, 672, 420, 32, 14), plaque(80, 838, 560, 34, 14)); d.pose('Cuivre', plaque(96, 868, 528, 18, 8));
    for (let i = 0; i < 7; i++) d.pose(i % 2 ? 'Rose' : 'Or', etoile(174 + i * 62, 772 + Math.abs(i - 3) * 1, 24, i % 2 ? 6 : 8, 0.55)); 
    // Branches de sapin et houx autour
    d.symetrie(360, (c) => {
      for (const [x, y, a] of [[-10, 940, -0.5], [-10, 990, -0.1], [40, 1030, -0.45]]) { for (let k = 5; k >= 0; k--) { const u = 26 + k * 28, px = x + Math.cos(a) * u, py = y + Math.sin(a) * u; d.pose(k % 2 ? 'Sapin' : 'Aiguille', feuille(px, py, 58, 19, a - 0.7)); d.pose(k % 2 ? 'Aiguille' : 'Sapin', feuille(px, py, 58, 19, a + 0.7)); } }
      for (const [x, y] of [[96, 920], [116, 938], [90, 944]]) { d.pose('Houx', ovale(x, y, 14)); }
      if (c > 0) { bougie(d, 236, 984, 70, 44, { cire: 'Neige', ombre: 'Rose', halo: 'Cuivre', flamme: 'Or', coeur: 'Lueur' }); } else { d.volume(ovale(250, 960, 42), 'Or', 'Cuivre', 9, 9); d.pose('Lueur', ovale(236, 944, 11, 8, -0.5)); d.pose('Suie', plaque(239, 906, 22, 18, 4)); }
    });
    d.volume(ovale(362, 972, 38), 'Houx', 'Bordeaux', 9, 8); d.pose('Suie', plaque(352, 922, 20, 18, 4)); d.pose('Neige', etoile(360, 974, 20, 6, 0.5));
  },
} satisfies Modele;
