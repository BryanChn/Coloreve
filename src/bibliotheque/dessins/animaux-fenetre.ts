import { courbe, etoile, feuille, ovale, plaque, poly, rect, ruban, suite } from '../crayon';
import { bougie, etoiles, fleur, rameau } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Mur',
  couleurs: {
    Nuit: '#28325f', Toits: '#4a4f85', Brume: '#8583b5', Lune: '#fcefc4', Lampe: '#f3b95c', Roux: '#dd8644', Cannelle: '#a9552f',
    Crème: '#f4dcc0', Rose: '#e79f98', Rideau: '#a83e54', Velours: '#6b2742', Mur: '#7a5468', Bois: '#b98560', Noyer: '#6d4537',
    Feuille: '#7fa262', Sapin: '#3a6551', Faïence: '#5fa3ad', Ciel: '#b5d8d6',
  },
  dessiner(d) {
    // Papier peint
    for (let i = 0; i < 8; i++) d.pose('Velours', rect(-20 + i * 100, -5, 26, 900));
    // Fenêtre
    d.pose('Noyer', plaque(70, 26, 580, 742, 18)); d.pose('Bois', plaque(84, 40, 552, 720, 12)); const vitre = rect(112, 68, 496, 680); d.pose('Nuit', vitre);
    d.dans(vitre, () => {
      d.pose('Lune', ovale(230, 190, 74)); d.croissant(ovale(230, 190, 74), 'Lampe', 14, 14); d.pose('Lampe', ovale(208, 168, 13, 10), ovale(244, 212, 10, 8));
      etoiles(d, 'Lune', [150, 110, 15], [330, 110, 17], [430, 160, 15], [520, 100, 18], [570, 190, 15], [420, 250, 15], [540, 270, 15], [150, 300, 15], [300, 280, 14]);
      // Ville
      const al = suite(21);
      const maison = (x: number, y: number, l: number, c: string, toit: string, h = 40) => {
        d.pose(c, rect(x, y, l, 500)); d.pose(toit, poly([x - 8, y + 4], [x + l * 0.2, y - h], [x + l * 0.8, y - h], [x + l + 8, y + 4])); d.pose(toit, rect(x + l * 0.62, y - h - 26, 15, 34));
        for (let j = 0; j < 6; j++) for (let i = 0; i < Math.floor((l - 12) / 32); i++) { const k = al(); if (k > 0.35) d.pose(k > 0.6 ? 'Lampe' : 'Lune', plaque(x + 13 + i * 32, y + 20 + j * 46, 17, 26, 3)); }
      };
      maison(110, 470, 96, 'Brume', 'Toits'); maison(500, 450, 110, 'Brume', 'Toits'); maison(190, 410, 86, 'Toits', 'Mur', 60); maison(420, 400, 90, 'Toits', 'Mur', 56); maison(270, 480, 150, 'Brume', 'Rideau', 50);
      maison(100, 600, 90, 'Mur', 'Velours'); maison(530, 590, 90, 'Mur', 'Velours');
    });
    d.pose('Bois', rect(352, 68, 17, 680), rect(112, 330, 496, 17));
    // Rideaux
    d.symetrie(360, () => {
      const r = courbe([-10, 20, 1], [196, 20, 1], [190, 200], [150, 380], [84, 520], [60, 560, 1], [40, 690], [50, 800, 1], [-10, 800, 1]);
      d.pose('Rideau', r); d.dans(r, () => { for (const [a, b, c] of [[150, 104, 66], [96, 70, 48], [42, 34, 28]]) d.pose('Velours', ruban([a, 10, 26], [a - 4, 200, 24], [b + 10, 400, 18], [c, 550, 8], [c - 6, 660, 14], [c - 4, 810, 22])); d.pose('Rose', ruban([176, 20, 14], [170, 210, 15], [132, 380, 14], [74, 520, 2])); });
      d.pose('Lampe', plaque(-6, 548, 78, 20, 9)); d.pose('Lampe', feuille(62, 560, 54, 26, 1.4));
    });
    d.pose('Noyer', plaque(-20, 6, 760, 24, 10)); for (let i = 0; i < 5; i++) d.symetrie(360, () => d.pose('Lampe', ovale(22 + i * 40, 20, 12)));
    // Tablette
    d.pose('Bois', rect(-10, 846, 740, 48)); d.pose('Noyer', rect(-10, 892, 740, 34)); 
    for (let i = 0; i < 6; i++) d.pose(i % 2 ? 'Rideau' : 'Mur', rect(-10 + i * 125, 926, 125, 120)); for (let i = 0; i < 6; i++) d.pose(i % 2 ? 'Rose' : 'Brume', etoile(52 + i * 125, 976, 26, 8, 0.6));
    // Coussin
    d.volume(courbe([170, 852], [150, 806], [200, 776], [360, 770], [520, 776], [570, 806], [550, 852], [360, 868]), 'Faïence', 'Toits', 0, 18, 'Ciel', 0.6);
    // Chat : queue
    d.volume(ruban([500, 800, 56], [586, 800, 52], [620, 846, 46], [580, 900, 42], [500, 912, 38], [452, 896, 20]), 'Roux', 'Cannelle', 0, 12); d.pose('Crème', courbe([500, 893], [464, 884], [440, 898], [470, 926], [502, 931]));
    // Corps
    const corps = courbe([360, 440], [446, 490], [498, 610], [528, 740], [512, 830], [440, 850], [280, 850], [208, 830], [192, 740], [222, 610], [274, 490]);
    d.volume(corps, 'Roux', 'Cannelle', 0, 10);
    d.dans(corps, () => { d.symetrie(360, () => { for (const y of [560, 620, 680, 740]) d.pose('Cannelle', ruban([180, y + 16, 26], [232, y + 6, 20], [276, y + 14, 1])); }); d.pose('Crème', courbe([360, 500], [420, 540], [430, 640], [404, 760], [360, 800], [316, 760], [290, 640], [300, 540])); });
    d.symetrie(360, () => {
      d.volume(courbe([210, 760], [250, 700], [304, 730], [318, 800], [300, 850], [220, 850]), 'Roux', 'Cannelle', -8, 0);
      const p = courbe([306, 640], [350, 640], [354, 740], [354, 830], [340, 858], [296, 858], [286, 832], [304, 740]); d.volume(p, 'Roux', 'Cannelle', -9, 0); d.pose('Crème', courbe([288, 838], [304, 818], [340, 818], [354, 838], [344, 862], [296, 862]));
      d.trait([312, 862, 3], [312, 842, 1]); d.trait([330, 862, 3], [330, 842, 1]);
    });
    // Tête
    d.symetrie(360, () => { d.volume(courbe([232, 356, 1], [222, 280], [234, 204, 1], [290, 236], [338, 280, 1]), 'Roux', 'Cannelle', -9, 3); d.pose('Rose', courbe([246, 310, 1], [242, 270], [248, 234, 1], [280, 256], [304, 282, 1])); });
    const tete = courbe([360, 262], [440, 274], [500, 330], [512, 404], [480, 470], [420, 506], [360, 514], [300, 506], [240, 470], [208, 404], [220, 330], [280, 274]);
    d.volume(tete, 'Roux', 'Cannelle', 0, 9);
    d.dans(tete, () => {
      d.pose('Cannelle', feuille(360, 336, 80, 26, -Math.PI / 2)); d.symetrie(360, () => { d.pose('Cannelle', feuille(332, 330, 72, 24, -1.75)); for (const y of [396, 432]) d.pose('Cannelle', ruban([190, y - 6, 24], [232, y, 18], [262, y + 4, 1])); });
      d.pose('Crème', courbe([360, 340], [374, 390], [420, 420], [446, 466], [400, 520], [320, 520], [274, 466], [300, 420], [346, 390]));
    });
    d.symetrie(360, () => {
      d.pose('Lune', courbe([264, 392, 1], [282, 362], [314, 362], [334, 402, 1], [310, 418], [280, 414])); d.pose('Feuille', ovale(300, 389, 22, 24)); d.encre(ovale(300, 389, 10, 19));
      d.trait([256, 390, 1], [280, 361, 5.5], [316, 361, 6], [340, 406, 1.6]); d.trait([268, 396, 1], [286, 416, 2.6], [312, 419, 2.6], [334, 404, 1]);
      d.trait([360, 452, 3], [344, 466, 3.2], [322, 456, 1]); d.trait([300, 446, 2.4], [226, 430, 0.8]); d.trait([298, 456, 2.4], [220, 458, 0.8]); d.trait([302, 466, 2.4], [232, 486, 0.8]);
    });
    d.pose('Rose', courbe([338, 424, 1], [360, 420], [382, 424, 1], [370, 442], [360, 448], [350, 442])); d.trait([360, 446, 3], [360, 454, 3]);
    // Collier
    d.pose('Rideau', courbe([276, 494, 1], [360, 524], [444, 494, 1], [448, 514, 1], [360, 548], [272, 514, 1])); d.pose('Lampe', ovale(360, 552, 22)); d.pose('Velours', plaque(348, 550, 24, 13, 5));
    // Plantes et objets
    const pot = (x: number, l: number, h: number, c: string, o: string, m: string) => { d.volume(poly([x - l, 850 - h], [x + l, 850 - h], [x + l * 0.76, 852], [x - l * 0.76, 852]), c, o, 12, 0); d.pose(c, plaque(x - l - 7, 850 - h - 12, 2 * l + 14, 20, 5)); d.pose(m, etoile(x - 4, 850 - h * 0.42, 14, 4, 0.55)); };
    for (const [a, l] of [[-2.7, 110], [-2.3, 150], [-1.9, 180], [-1.5, 190], [-1.1, 160], [-0.7, 120]]) { d.pose('Sapin', feuille(98, 770, l, 44, a, 12)); d.pose('Feuille', feuille(98, 770, l * 0.92, 24, a + 0.1, 16)); }
    pot(98, 44, 78, 'Faïence', 'Toits', 'Ciel');
    rameau(d, [[622, 780, 12], [616, 700, 11], [636, 620, 8]], 4, 64, 32, ['Feuille', 'Sapin'], 'Sapin', 0.8); fleur(d, 640, 604, 36, 6, 'Crème', 'Lampe', 'Rose'); fleur(d, 592, 690, 29, 5, 'Rose', 'Lampe'); fleur(d, 668, 700, 29, 5, 'Crème', 'Lampe');
    pot(626, 42, 74, 'Rose', 'Rideau', 'Crème');
    // Livres, tasse, bougie
    d.pose('Sapin', plaque(20, 868, 170, 28, 6)); d.pose('Crème', rect(36, 875, 160, 14)); d.pose('Rideau', plaque(34, 840, 150, 28, 6)); d.pose('Crème', rect(28, 847, 142, 14));
    d.pose('Ciel', ovale(222, 874, 22, 18)); d.pose('Bois', ovale(224, 874, 11, 8)); d.volume(courbe([164, 842, 1], [220, 842, 1], [216, 880], [204, 896], [180, 896], [168, 880]), 'Ciel', 'Faïence', 9, 0); d.pose('Noyer', ovale(192, 843, 28, 8));
    d.pose('Crème', ruban([184, 832, 1], [174, 810, 13], [190, 790, 13], [180, 764, 1]));
    bougie(d, 664, 896, 46, 36, { cire: 'Crème', ombre: 'Rose', flamme: 'Lampe', coeur: 'Lune' });
  },
} satisfies Modele;
