import { courbe, etoile, feuille, ligne, ovale, plaque, poly, ruban, sous, suite, type Point } from '../crayon';
import { cristal, etoiles, fleur } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Caverne',
  couleurs: {
    Caverne: '#40375a', Ombre: '#1e1a32', Granit: '#665a77', Ciel: '#33568a', Lune: '#fdf0c8', Émeraude: '#3f9a83',
    Forêt: '#22645f', Menthe: '#8accae', Ventre: '#efcf9a', Aile: '#dd7a5a', Braise: '#a3434d', Pétale: '#efb0a2',
    Or: '#eab33f', Laiton: '#b57a30', Améthyste: '#8a62ad', Lilas: '#c6aedb', Rubis: '#cf3f63',
  },
  dessiner(d) {
    // La grotte et son ouverture sur la nuit
    d.pose('Granit', courbe([150, 470], [130, 260], [220, 90], [400, 40], [570, 110], [620, 280], [600, 470]));
    const ciel = courbe([186, 470], [172, 270], [250, 126], [400, 80], [536, 140], [584, 290], [566, 470]);
    d.pose('Ciel', ciel);
    d.dans(ciel, () => {
      d.pose('Lune', ovale(300, 218, 56)); d.pose('Ventre', ovale(284, 200, 12, 10), ovale(316, 234, 14, 11), ovale(320, 196, 8));
      etoiles(d, 'Lune', [410, 140, 18], [500, 200, 17], [420, 250, 15], [232, 316, 15], [368, 120, 14], [536, 280, 15]);
      d.pose('Améthyste', sous([[150, 400], [250, 340], [330, 380], [440, 310], [540, 360], [620, 330]]));
      d.pose('Forêt', sous([[150, 450], [300, 420], [420, 440], [620, 400]]));
    });
    // Stalactites
    for (const [x, l, h] of [[40, 70, 230], [120, 50, 130], [200, 44, 84], [560, 50, 96], [640, 64, 190], [706, 60, 270], [330, 38, 46], [450, 38, 54]]) {
      const f = courbe([x - l / 2 - 8, -20, 1], [x + l / 2 + 8, -20, 1], [x + l * 0.2, h * 0.5], [x, h, 1], [x - l * 0.25, h * 0.5]);
      d.volume(f, 'Granit', 'Ombre', l * 0.24, 0);
    }
    d.pose('Ombre', courbe([-20, 330, 1], [50, 350], [90, 450], [110, 620], [-20, 640, 1]), courbe([740, 340, 1], [672, 380], [640, 480], [650, 620], [740, 640, 1]));
    d.pose('Caverne', courbe([-20, 420, 1], [36, 440], [60, 560], [-20, 600, 1]), courbe([740, 440, 1], [700, 460], [684, 580], [740, 600, 1]));
    // Cristaux du fond
    cristal(d, 60, 640, 170, 48, 0.12, ['Lilas', 'Améthyste', 'Pétale']); cristal(d, 118, 640, 120, 40, 0.34, ['Pétale', 'Rubis', 'Lilas']);
    cristal(d, 672, 640, 190, 52, -0.1, ['Lilas', 'Améthyste', 'Pétale']); cristal(d, 616, 620, 110, 38, -0.3, ['Menthe', 'Émeraude', 'Lune']);
    // Le tas d'or
    d.pose('Or', sous([[-20, 730], [90, 676], [240, 650], [420, 640], [600, 650], [740, 706]]));
    d.pose('Laiton', sous([[-20, 800], [110, 770], [360, 790], [560, 770], [740, 790]]));

    // Dragon : pointes du dos, corps
    const dos: Point[] = [[214, 540], [270, 452], [370, 402], [480, 404], [580, 460], [640, 560], [650, 650]];
    const crete = ligne(dos);
    for (let i = 5; i < crete.length - 6; i += 6) {
      const [x, y] = crete[i], [u, v] = crete[i + 1], a = Math.atan2(v - y, u - x) - Math.PI / 2;
      d.pose('Aile', feuille(x - Math.cos(a) * 12, y - Math.sin(a) * 12, 52, 34, a + 0.25));
    }
    const corps = courbe([190, 610], [230, 500], [320, 420], [430, 396], [550, 436], [636, 540], [650, 680], [580, 780], [400, 800], [240, 760]);
    d.volume(corps, 'Émeraude', 'Forêt', -10, -26, 'Menthe', 0.001);
    // Aile repliée
    const bouts: Point[] = [[640, 392], [668, 492], [640, 590], [560, 660]];
    const aile = courbe([470, 366, 1], [560, 362], [640, 392, 1], [636, 446], [668, 492, 1], [628, 540], [640, 590, 1], [586, 610], [560, 660, 1], [480, 620], [330, 566, 1], [360, 450]);
    d.pose('Aile', aile);
    d.dans(aile, () => bouts.forEach(([x, y], i) => d.pose(i % 2 ? 'Pétale' : 'Braise', poly([470, 366], [x + 10, y], i < 3 ? [bouts[i + 1][0], bouts[i + 1][1] - 34] : [470, 700]))));
    for (const [x, y] of bouts) d.pose('Forêt', ruban([470, 372, 17], [(470 + x) / 2 + 12, (372 + y) / 2 - 12, 14], [x, y, 2]));
    d.pose('Forêt', ruban([330, 570, 44], [368, 448, 34], [474, 366, 24])); d.pose('Menthe', ruban([336, 550, 1], [372, 452, 13], [462, 376, 1]));
    d.pose('Ventre', courbe([474, 372], [458, 356], [466, 326, 1], [488, 350]));
    // Queue qui fait le tour
    const queue: Point[] = [[560, 640, 8], [650, 668, 90], [676, 760, 88], [610, 858, 74], [470, 890, 60], [330, 886, 46], [220, 862, 30], [150, 880, 12]];
    d.volume(ruban(...queue), 'Émeraude', 'Forêt', 4, 22);
    d.pose('Aile', courbe([160, 878], [130, 846], [84, 842, 1], [96, 876], [76, 910, 1], [124, 908]));
    const file = ligne(queue);
    for (let i = 24; i < 62; i += 5) { const [x, y] = file[i], [u, v] = file[i + 1], a = Math.atan2(v - y, u - x); d.pose('Ventre', feuille(x - Math.sin(a) * 4, y + Math.cos(a) * -8, 30, 22, a - 1.9)); }
    // Cuisse et patte arrière
    const cuisse = courbe([470, 760], [460, 670], [520, 610], [606, 620], [648, 690], [630, 780], [550, 806]);
    d.volume(cuisse, 'Émeraude', 'Forêt', 14, 12, 'Menthe', 0.8);
    for (const [x, y, r] of [[540, 670, 15], [580, 690, 12], [556, 712, 11]]) d.pose('Menthe', ovale(x, y, r, r * 0.8));
    d.volume(courbe([560, 780], [500, 762], [430, 772], [406, 800], [430, 820], [560, 822]), 'Émeraude', 'Forêt', 0, 9);
    for (const x of [412, 440, 470]) d.pose('Ventre', courbe([x + 4, 794], [x + 12, 810], [x - 10, 828, 1], [x - 10, 804]));
    // Cou
    const cou: Point[] = [[420, 600, 6], [310, 530, 100], [214, 566, 128], [168, 650, 112], [200, 730, 96]];
    d.volume(ruban(...cou), 'Émeraude', 'Forêt', -16, 0);
    for (const [x, y, a] of [[232, 496, -2.1], [176, 536, -2.5], [128, 594, -2.9]]) d.pose('Aile', feuille(x, y, 52, 34, a));
    // Pattes avant
    d.volume(courbe([360, 700], [420, 720], [424, 770], [370, 800], [280, 806], [250, 786], [290, 760]), 'Émeraude', 'Forêt', 0, 10);
    // Tête posée
    d.pose('Ventre', courbe([274, 686, 1], [318, 640], [366, 618], [412, 614, 1], [380, 650], [334, 684], [290, 716, 1])); 
    d.pose('Laiton', courbe([300, 700, 1], [350, 672], [398, 664], [440, 672, 1], [396, 692], [350, 712], [306, 728, 1]));
    d.pose('Aile', courbe([288, 722, 1], [350, 724], [376, 744, 1], [346, 750], [364, 774, 1], [326, 770], [286, 756, 1]));
    const tete = courbe([80, 778], [96, 744], [146, 722], [180, 684], [232, 666], [288, 684], [312, 730], [300, 782], [240, 808], [150, 812], [96, 804]);
    d.volume(tete, 'Émeraude', 'Forêt', 0, -13, 'Menthe', 0.001);
    d.pose('Ventre', courbe([84, 786, 1], [150, 790], [230, 780], [290, 770, 1], [270, 802], [230, 814], [150, 818], [100, 812]));
    d.pose('Pétale', ovale(246, 762, 17, 11)); d.pose('Menthe', ovale(210, 690, 13, 9, -0.4), ovale(244, 684, 11, 8), ovale(270, 704, 10, 8), ovale(140, 744, 11, 7.5, -0.3));
    d.trait([176, 734, 2], [194, 748, 5], [218, 746, 5], [234, 728, 1.5]); d.trait([192, 747, 2.5], [186, 758, 1]); d.trait([206, 749, 2.5], [205, 761, 1]); d.trait([220, 745, 2.5], [226, 756, 1]);
    d.trait([176, 704, 1], [200, 700, 5], [226, 704, 1]);
    d.trait([88, 786, 2], [150, 792, 3], [230, 782, 3], [274, 756, 1]); d.encre(ovale(104, 762, 6, 3.6, -0.5));
    // Souffle endormi
    d.pose('Lilas', ovale(56, 742, 13, 11), ovale(36, 708, 17, 14), ovale(54, 666, 13, 11));

    // Trésor devant
    const al = suite(7), piece = (x: number, y: number, r: number) => { d.pose('Ventre', ovale(x, y + 9, r, r * 0.62)); d.pose(al() > 0.35 ? 'Or' : 'Lune', ovale(x, y, r, r * 0.62)); if (r > 26) d.pose('Laiton', etoile(x, y, 12, 4, 0.6)); };
    for (const [x, y, r] of [[40, 960, 32], [112, 944, 26], [190, 930, 30], [84, 996, 28], [160, 984, 34], [246, 962, 26], [232, 1010, 30], [320, 940, 28], [330, 992, 34], [410, 958, 27], [420, 1010, 30], [520, 940, 26], [500, 988, 34], [600, 912, 28], [590, 1000, 28], [670, 880, 28], [690, 940, 30], [662, 1002, 32]]) piece(x, y, r);
    // Coupe
    d.a(612, 960, { angle: 0.18 }, () => {
      const c = courbe([-46, -92, 1], [46, -92, 1], [40, -44], [12, -22], [-12, -22], [-40, -44]);
      d.pose('Laiton', poly([-9, -26], [9, -26], [11, 4], [-11, 4])); d.pose('Or', courbe([-34, 14, 1], [-20, 2], [20, 2], [34, 14, 1]));
      d.volume(c, 'Or', 'Laiton', 13, 4); d.pose('Laiton', ovale(0, -92, 46, 11)); d.pose('Rubis', ovale(-12, -60, 11, 13)); d.pose('Émeraude', ovale(16, -62, 9, 11));
    });
    // Gemmes et couronne
    const gemme = (x: number, y: number, k: number, a: string, b: string, c: string) => d.a(x, y, { echelle: k }, () => { d.pose(a, poly([-24, -8], [0, -8], [0, 26])); d.pose(b, poly([0, -8], [24, -8], [0, 26])); d.pose(c, poly([-24, -8], [-13, -24], [13, -24], [24, -8])); });
    gemme(280, 916, 1.1, 'Rubis', 'Braise', 'Pétale'); gemme(456, 942, 1.1, 'Améthyste', 'Lilas', 'Pétale'); gemme(136, 906, 0.95, 'Menthe', 'Émeraude', 'Lune'); gemme(376, 1000, 1, 'Émeraude', 'Menthe', 'Lune');
    d.a(74, 906, { angle: -0.14, echelle: 1.05 }, () => {
      d.pose('Or', poly([-44, 14], [-50, -34], [-24, -10], [0, -46], [24, -10], [50, -34], [44, 14])); d.pose('Laiton', plaque(-46, 4, 92, 18, 5)); d.pose('Rubis', ovale(0, -14, 9, 11), ovale(-49, -38, 7.5), ovale(49, -38, 7.5)); d.pose('Lilas', ovale(0, -49, 8));
    });
    fleur(d, 392, 858, 26, 5, 'Pétale', 'Or'); 
  },
} satisfies Modele;
