import { courbe, feuille, ovale, plaque, poly, rect, ruban, sous } from '../crayon';
import { cristal, etoiles, herbe, nuage } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Horizon',
  couleurs: {
    Horizon: '#f7d6b0', Corail: '#ee9a80', Rosée: '#e4b3bd', Lilas: '#a98dc0', Violet: '#6b5b9a', Nuit: '#3a3a6b',
    Écume: '#f7f1e2', Ciel: '#a5d3dc', Cascade: '#4f9fbb', Prairie: '#a8c063', Bosquet: '#5f9359', Sapin: '#336354',
    Pierre: '#cbb9a8', Roche: '#97796f', Racine: '#644c4d', Tuile: '#c4504f', Or: '#ecb649',
  },
  dessiner(d) {
    // Ciel en bandes, du soir vers l'aube
    d.pose('Nuit', rect(-5, -5, 730, 250));
    d.pose('Violet', sous([[-20, 118], [160, 150], [360, 110], [560, 146], [740, 110]]));
    d.pose('Lilas', sous([[-20, 270], [180, 240], [400, 280], [580, 240], [740, 270]]));
    d.pose('Rosée', sous([[-20, 420], [200, 450], [420, 410], [740, 450]]));
    d.pose('Corail', sous([[-20, 590], [180, 560], [420, 600], [740, 560]]));
    d.pose('Horizon', sous([[-20, 730], [220, 760], [460, 720], [740, 750]]));
    etoiles(d, 'Écume', [60, 50, 17], [170, 90, 13], [270, 40, 15], [440, 62, 14], [640, 46, 17], [560, 100, 12], [684, 170, 14], [50, 190, 13], [370, 100, 11]);
    // Planète aux anneaux
    d.volume(ovale(136, 252, 62), 'Corail', 'Tuile', 14, 14, 'Horizon', 0.6);
    d.pose('Or', ruban([30, 292, 2], [70, 292, 13], [140, 268, 15], [210, 232, 13], [244, 206, 2]));
    // Petites îles au loin
    const ilot = (x: number, y: number, k: number) => d.a(x, y, { echelle: k }, () => {
      d.pose('Racine', courbe([-70, 0, 1], [70, 0, 1], [44, 34], [20, 58], [4, 104, 1], [-18, 60], [-48, 36]));
      d.pose('Roche', courbe([-70, 0, 1], [10, 0, 1], [2, 50], [4, 104, 1], [-18, 60], [-48, 36]));
      d.pose('Bosquet', courbe([-78, 2], [-30, -12], [40, -12], [78, 2], [40, 16], [0, 10], [-40, 17]));
      for (const [a, h] of [[-34, 70], [0, 96], [32, 64]]) { d.pose('Sapin', poly([a, -h - 6], [a + 22, -4], [a - 22, -4])); d.pose('Bosquet', poly([a, -h - 6], [a - 3, -4], [a - 22, -4])); }
    });
    ilot(604, 330, 0.95); ilot(74, 560, 0.85);
    nuage(d, 470, 740, 440, [30, 52, 40], 'Écume', 'Rosée', 13); nuage(d, -40, 150, 440, [36, 50, 26], 'Écume', 'Rosée', 13);
    // Montgolfière
    d.a(612, 752, {}, () => {
      const b = courbe([0, -74], [52, -48], [56, 4], [22, 50], [12, 62, 1], [-12, 62, 1], [-22, 50], [-56, 4], [-52, -48]);
      d.pose('Tuile', b);
      d.dans(b, () => { d.pose('Or', courbe([0, -80], [30, -40], [30, 10], [8, 70], [-8, 70], [-30, 10], [-30, -40])); d.pose('Tuile', courbe([0, -80], [12, -40], [12, 10], [4, 70], [-4, 70], [-12, 10], [-12, -40])); d.pose('Écume', rect(-70, -12, 140, 14)); });
      d.trait([-11, 62, 1.8], [-10, 82, 1.8]); d.trait([11, 62, 1.8], [10, 82, 1.8]);
      d.pose('Roche', plaque(-15, 80, 30, 24, 5));
    });
    // Roche de l'île
    const roche = courbe([96, 640, 1], [620, 640, 1], [590, 700], [540, 742], [506, 806], [452, 846], [420, 926], [384, 1000, 1], [340, 920], [290, 866], [250, 800], [176, 750], [130, 700]);
    d.pose('Roche', roche);
    d.dans(roche, () => {
      d.pose('Racine', courbe([470, 640, 1], [640, 640, 1], [640, 760, 1], [400, 1010, 1], [380, 960], [420, 860], [440, 760]));
      d.pose('Pierre', courbe([110, 640, 1], [210, 640, 1], [230, 720], [200, 760], [150, 720]), courbe([276, 700, 1], [320, 740], [330, 820], [300, 850], [262, 780]), courbe([360, 800, 1], [390, 860], [384, 940, 1], [356, 900]));
      d.pose('Racine', courbe([220, 690, 1], [256, 740], [262, 800, 1], [228, 770]), courbe([330, 850, 1], [360, 910], [370, 970, 1], [334, 910]));
      d.pose('Roche', courbe([500, 690, 1], [550, 690], [530, 736], [500, 750]), courbe([452, 770, 1], [486, 780], [460, 830], [440, 838]));
    });
    cristal(d, 266, 768, 80, 30, Math.PI + 0.25, ['Ciel', 'Cascade', 'Écume']); cristal(d, 462, 786, 86, 32, Math.PI - 0.3, ['Ciel', 'Cascade', 'Écume']); cristal(d, 208, 726, 56, 26, Math.PI + 0.5, ['Rosée', 'Lilas', 'Écume']);
    // Herbe de l'île
    const pre = courbe([70, 632], [130, 584], [260, 560], [420, 552], [560, 578], [646, 628], [600, 660], [556, 648], [520, 676], [480, 652], [420, 680], [360, 656], [300, 684], [250, 656], [200, 678], [150, 652], [110, 662]);
    d.volume(pre, 'Prairie', 'Bosquet', 0, 22);
    // Cascade
    const eau = courbe([348, 606], [404, 602], [420, 640], [424, 760], [434, 900], [446, 1040, 1], [328, 1040, 1], [338, 900], [336, 760], [330, 640]);
    d.pose('Cascade', eau);
    d.dans(eau, () => d.pose('Ciel', ruban([362, 610, 16], [354, 760, 16], [350, 1040, 18]), ruban([400, 620, 14], [402, 780, 16], [412, 1040, 18]))); 
    d.pose('Écume', ruban([382, 640, 1], [380, 730, 14], [382, 820, 1]), ruban([384, 860, 1], [382, 940, 14], [388, 1010, 1]));
    d.pose('Cascade', courbe([300, 588], [350, 566], [420, 570], [446, 592], [410, 612], [340, 612])); d.pose('Ciel', ovale(366, 588, 36, 10));
    // Rochers au bord
    for (const [x, y, r] of [[318, 622, 21], [432, 618, 23], [458, 604, 14]]) d.volume(ovale(x, y, r, r * 0.8), 'Pierre', 'Roche', -5, -7);
    // Tour principale
    const tour = poly([196, 590], [206, 336], [306, 336], [316, 590]);
    d.pose('Pierre', tour);
    d.dans(tour, () => { d.pose('Roche', poly([278, 330], [320, 330], [330, 600], [282, 600])); d.pose('Écume', plaque(214, 372, 34, 18, 5), plaque(208, 450, 30, 18, 5), plaque(232, 540, 34, 18, 5), plaque(214, 510, 24, 16, 5)); d.pose('Racine', plaque(288, 420, 24, 16, 4), plaque(290, 500, 24, 16, 4)); });
    d.pose('Pierre', plaque(190, 318, 132, 24, 5)); for (let i = 0; i < 4; i++) d.pose(i > 2 ? 'Roche' : 'Pierre', rect(192 + i * 35, 298, 23, 22));
    d.pose('Tuile', poly([256, 176], [322, 304], [190, 304])); d.pose('Corail', poly([256, 176], [240, 304], [190, 304])); 
    d.trait([256, 178, 3], [256, 132, 3]); d.pose('Or', courbe([257, 132, 1], [290, 136], [318, 128, 1], [304, 146], [316, 162, 1], [286, 158], [257, 162, 1]));
    for (const y of [386, 468]) { d.pose('Racine', courbe([240, y + 44, 1], [240, y + 14], [256, y - 4], [272, y + 14], [272, y + 44, 1])); d.pose('Or', courbe([247, y + 44, 1], [247, y + 16], [256, y + 6], [265, y + 16], [265, y + 44, 1])); }
    d.pose('Racine', courbe([228, 592, 1], [228, 552], [254, 530], [280, 552], [280, 592, 1])); 
    // Seconde tour, brisée, et mur
    d.pose('Pierre', poly([316, 588], [316, 494], [340, 506], [364, 490], [390, 512], [416, 498], [416, 574], [380, 566]));
    d.pose('Roche', courbe([336, 580, 1], [336, 548], [356, 530], [376, 548], [376, 568, 1]));
    const tour2 = poly([440, 596], [446, 420], [470, 404], [486, 428], [506, 400], [524, 418], [530, 600]);
    d.pose('Pierre', tour2); d.dans(tour2, () => { d.pose('Roche', poly([502, 380], [540, 380], [540, 620], [506, 620])); d.pose('Écume', plaque(452, 452, 28, 17, 5), plaque(450, 556, 32, 17, 5)); });
    d.pose('Or', courbe([468, 530, 1], [468, 498], [482, 482], [496, 498], [496, 530, 1]));
    // Arbres de l'île
    const arbre = (x: number, y: number, k: number, a: string, b: string, t: string) => d.a(x, y, { echelle: k }, () => {
      d.pose(t, ruban([0, 0, 22], [-3, -40, 14], [2, -80, 12]));
      const f = courbe([-54, -70], [-60, -108], [-32, -134], [0, -154], [34, -136], [60, -106], [52, -70], [20, -58], [-20, -58]);
      d.volume(f, a, b, 14, 18); d.pose(t === 'Racine' ? 'Prairie' : b, ovale(-22, -104, 14, 10), ovale(6, -128, 12, 8.5));
    });
    arbre(136, 612, 1.05, 'Bosquet', 'Sapin', 'Racine'); arbre(582, 622, 1.15, 'Rosée', 'Lilas', 'Racine');
    // Lierre et fleurs
    for (const [x, y, a] of [[204, 560, -1.2], [214, 520, -0.4], [204, 484, -1.4], [444, 560, -1.3], [454, 520, -0.3], [448, 484, -1.5], [520, 440, -2.2]]) d.pose('Bosquet', feuille(x, y, 34, 20, a));
    for (const [x, y] of [[180, 628], [262, 634], [490, 628], [536, 640], [230, 616]]) d.pose('Écume', ovale(x, y, 8)); for (const [x, y] of [[204, 640], [286, 612], [512, 614], [470, 640]]) d.pose('Tuile', ovale(x, y, 7.5));
    herbe(d, 116, 640, 44, ['Sapin', 'Prairie'], 3, 14);
    // Oiseaux et nuages du bas
    for (const [x, y, k] of [[420, 232, 1], [474, 262, 0.75], [392, 284, 0.7]]) d.a(x, y, { echelle: k }, () => d.trait([-30, -9, 1], [-14, -13, 5], [0, 3, 4], [14, -13, 5], [30, -9, 1]));
    nuage(d, -30, 250, 900, [44, 76, 60, 34], 'Écume', 'Rosée', 18); nuage(d, 500, 760, 906, [36, 60, 50], 'Écume', 'Rosée', 18);
    nuage(d, 210, 590, 990, [40, 66, 50, 74, 40], 'Écume', 'Ciel', 18); nuage(d, -60, 270, 1006, [50, 60, 40], 'Horizon', 'Corail', 18); nuage(d, 500, 770, 1000, [46, 64, 50], 'Horizon', 'Corail', 18);
  },
} satisfies Modele;
