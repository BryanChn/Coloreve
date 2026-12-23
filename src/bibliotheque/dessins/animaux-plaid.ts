import { courbe, etoile, feuille, ovale, plaque, poly, rect, ruban, secteur, type Crayon } from '../crayon';
import { fleur } from '../motifs';
import type { Modele } from '../types';

/** Les carreaux du plaid, chacun dans un repère de 0 à 120. */
const motifs: ((d: Crayon, a: string, b: string) => void)[] = [
  (d, a, b) => { fleur(d, 60, 60, 46, 8, a, b, a); },
  (d, a, b) => { for (let i = 0; i < 4; i++) d.pose(i % 2 ? b : a, poly([0, 24 + i * 30], [60, -6 + i * 30], [120, 24 + i * 30], [120, 38 + i * 30], [60, 8 + i * 30], [0, 38 + i * 30])); },
  (d, a, b) => { d.pose(a, etoile(60, 60, 54, 8, 0.5)); d.pose(b, ovale(60, 60, 18)); },
  (d, a, b) => { for (const [x, y] of [[30, 30], [90, 30], [60, 60], [30, 90], [90, 90]]) d.pose((x + y) % 60 ? b : a, ovale(x, y, 15)); },
  (d, a, b) => { d.pose(a, poly([60, 6], [114, 60], [60, 114], [6, 60])); d.pose(b, poly([60, 34], [86, 60], [60, 86], [34, 60])); },
  (d, a, b) => { d.pose(a, courbe([60, 104, 1], [14, 60], [22, 24], [60, 40, 1], [98, 24], [106, 60])); d.pose(b, courbe([60, 82, 1], [36, 58], [42, 42], [60, 56, 1], [78, 42], [84, 58])); },
  (d, a, b) => { for (let i = 0; i < 4; i++) d.pose(i % 2 ? b : a, rect(i * 30, 0, 17, 120)); },
  (d, a, b) => { for (const [x, y, r] of [[0, 0, 0], [120, 120, 1]]) { d.pose(a, secteur(x, y, 0, 88, r * Math.PI, r * Math.PI + Math.PI / 2)); d.pose(b, secteur(x, y, 0, 46, r * Math.PI, r * Math.PI + Math.PI / 2)); } },
];

export default {
  fond: 'Prune',
  couleurs: {
    Prune: '#4b2b46', Framboise: '#a83d5e', Rose: '#e2949a', Pêche: '#f4c6a3', Lait: '#f8ecd8', Miel: '#e6ab4a', Brique: '#c2623f',
    Mousse: '#8a9f5c', Sapin: '#3e6656', Canard: '#3c8290', Givre: '#a8d0cc', Encre: '#2f3f63', Lavande: '#9a8bbd',
    Souris: '#8d8b9b', Ardoise: '#5f5f74', Perle: '#c6c3cc',
  },
  dessiner(d) {
    // Plaid
    const T = 126, fonds = ['Rose', 'Canard', 'Lait', 'Framboise', 'Givre', 'Miel', 'Encre', 'Pêche', 'Mousse', 'Lavande'];
    const duo: Record<string, [string, string][]> = {
      Rose: [['Framboise', 'Lait'], ['Lait', 'Brique']], Canard: [['Givre', 'Miel'], ['Lait', 'Encre']], Lait: [['Brique', 'Miel'], ['Lavande', 'Encre']], Framboise: [['Pêche', 'Prune'], ['Rose', 'Miel']], Givre: [['Sapin', 'Lait'], ['Canard', 'Framboise']],
      Miel: [['Prune', 'Lait'], ['Brique', 'Pêche']], Encre: [['Lavande', 'Miel'], ['Givre', 'Rose']], Pêche: [['Canard', 'Framboise'], ['Mousse', 'Brique']], Mousse: [['Lait', 'Sapin'], ['Sapin', 'Miel']], Lavande: [['Encre', 'Pêche'], ['Lait', 'Prune']],
    };
    d.a(360, 512, { angle: -0.12 }, () => {
      for (let r = -5; r < 5; r++) for (let i = -4; i < 4; i++) {
        const n = (i + 4) * 3 + (r + 5) * 7, c = fonds[n % 10];
        d.a(i * T + 3, r * T + 3, {}, () => { d.pose(c, plaque(0, 0, 120, 120, 6)); d.dans(rect(0, 0, 120, 120), () => motifs[((i + 4) * 5 + (r + 5) * 3) % 8](d, ...duo[c][(i + r + 9) % 2])); });
      }
    });
    // Creux du plaid sous le chat
    d.pose('Prune', courbe([360, 268], [520, 280], [634, 400], [650, 560], [580, 710], [420, 776], [250, 756], [120, 660], [84, 500], [150, 350], [260, 280]));
    // Corps en rond
    const corps = courbe([360, 280], [510, 296], [614, 400], [628, 550], [560, 690], [420, 752], [250, 734], [132, 640], [102, 500], [164, 358], [262, 292]);
    d.pose('Souris', corps); d.croissant(corps, 'Ardoise', -4, -26);
    d.dans(corps, () => {
      for (const [x, y, a, l] of [[330, 270, 1.4, 130], [420, 276, 1.75, 140], [510, 310, 2.1, 140], [586, 380, 2.5, 130], [630, 470, 2.9, 130], [250, 296, 1.05, 110], [640, 566, 3.3, 110]]) d.pose('Ardoise', feuille(x, y, l, 40, a, 10));
      d.pose('Perle', courbe([260, 560], [340, 470], [450, 470], [500, 560], [440, 640], [320, 650]));
    });
    // Patte arrière
    d.volume(courbe([452, 520], [540, 490], [600, 560], [580, 660], [490, 700], [420, 650], [412, 570]), 'Souris', 'Ardoise', 12, 12); d.pose('Ardoise', feuille(566, 540, 80, 26, 2.3), feuille(580, 600, 76, 26, 2.7));
    // Queue enroulée
    d.volume(ruban([590, 600, 20], [560, 692, 66], [450, 748, 66], [320, 746, 62], [220, 700, 54], [172, 630, 34]), 'Souris', 'Ardoise', 0, 17);
    for (const [x, y, a] of [[534, 700, -1.0], [462, 734, -1.35], [388, 746, -1.55], [314, 736, -1.8]]) d.pose('Ardoise', feuille(x + Math.cos(a) * -26, y + Math.sin(a) * -22, 52, 23, a)); d.pose('Lait', courbe([242, 690], [196, 682], [158, 622], [178, 606], [214, 624], [252, 662]));
    // Pattes avant sous le menton
    d.volume(courbe([300, 560], [360, 540], [430, 560], [444, 600], [410, 624], [330, 622], [290, 600]), 'Lait', 'Perle', 0, 12); d.trait([330, 618, 3], [334, 602, 1]); d.trait([352, 622, 3], [354, 606, 1]);
    // Tête
    d.a(262, 500, { angle: 0.2 }, () => {
      d.symetrie(0, () => { d.volume(courbe([-108, -40, 1], [-122, -100], [-114, -158, 1], [-66, -128], [-26, -90, 1]), 'Souris', 'Ardoise', -8, 2); d.pose('Rose', courbe([-98, -70, 1], [-104, -104], [-100, -132, 1], [-74, -112], [-56, -92, 1])); });
      const t = courbe([0, -104], [70, -94], [122, -46], [130, 14], [102, 70], [50, 100], [0, 106], [-50, 100], [-102, 70], [-130, 14], [-122, -46], [-70, -94]);
      d.volume(t, 'Souris', 'Ardoise', 0, 9);
      d.dans(t, () => {
        d.pose('Ardoise', feuille(0, -36, 80, 26, -Math.PI / 2)); d.symetrie(0, () => { d.pose('Ardoise', feuille(-28, -40, 72, 24, -1.8)); for (const y of [6, 40]) d.pose('Ardoise', ruban([-140, y - 6, 24], [-108, y, 18], [-78, y + 4, 1])); });
        d.pose('Lait', courbe([0, -34], [14, 8], [52, 30], [74, 70], [30, 112], [-30, 112], [-74, 70], [-52, 30], [-14, 8]));
      });
      d.symetrie(0, () => {
        d.pose('Rose', ovale(-74, 40, 17, 11)); d.trait([-88, 0, 1.4], [-70, 13, 5.5], [-46, 13, 5.5], [-28, 2, 1.4]); d.trait([-78, 9, 2.6], [-86, 18, 1]); d.trait([-60, 15, 2.6], [-62, 27, 1]);
        d.trait([0, 60, 3], [-16, 72, 3.2], [-36, 62, 1]); d.trait([-54, 52, 2.4], [-128, 38, 0.8]); d.trait([-54, 62, 2.4], [-130, 68, 0.8]);
      });
      d.pose('Rose', courbe([-20, 32, 1], [0, 28], [20, 32, 1], [10, 50], [0, 55], [-10, 50])); d.trait([0, 54, 3], [0, 62, 3]);
    });
    // Pelotes
    const pelote = (x: number, y: number, r: number, c: string, o: string, l: string) => { const p = ovale(x, y, r); d.pose(c, p); d.dans(p, () => { for (let i = -2; i <= 2; i++) d.pose(i % 2 ? l : o, ruban([x - r, y + i * r * 0.42 + r * 0.4, 14], [x, y + i * r * 0.42 - r * 0.3, 15], [x + r, y + i * r * 0.42 + r * 0.1, 14])); }); };
    d.pose('Brique', ruban([596, 860, 13], [520, 900, 13], [470, 850, 13], [400, 880, 13], [380, 940, 13], [300, 930, 13], [270, 1040, 13]));
    pelote(616, 862, 72, 'Brique', 'Framboise', 'Pêche'); pelote(690, 960, 54, 'Canard', 'Encre', 'Givre');
    d.pose('Miel', ruban([486, 1010, 14], [590, 916, 14], [668, 770, 13])); d.pose('Lait', ovale(668, 768, 15)); 
    // Tasse vue de dessus
    d.pose('Lait', ovale(110, 120, 96)); d.croissant(ovale(110, 120, 96), 'Perle', 9, 11); d.pose('Lait', ruban([158, 82, 22], [200, 52, 24], [214, 70, 20], [176, 104, 20])); d.pose('Canard', ovale(110, 120, 64)); d.pose('Brique', ovale(110, 120, 49)); d.pose('Pêche', courbe([110, 150, 1], [80, 120], [88, 98], [110, 110, 1], [132, 98], [140, 120]));
    // Livre ouvert
    d.a(586, 126, { angle: 0.22 }, () => {
      d.pose('Sapin', plaque(-138, -92, 276, 190, 10)); d.symetrie(0, () => { d.volume(courbe([0, -80, 1], [-60, -88], [-126, -80, 1], [-126, 84, 1], [-60, 78], [0, 88, 1]), 'Lait', 'Perle', 13, 0); });
      for (const y of [-54, -34, -14, 6, 26, 46]) { d.trait([-108, y - 2, 1], [-64, y - 5, 2.6], [-24, y - 2, 1]); if (y > 0) d.trait([24, y - 2, 1], [64, y - 5, 2.6], [108, y - 2, 1]); } fleur(d, 66, -40, 30, 6, 'Rose', 'Miel', 'Framboise'); d.pose('Framboise', poly([-9, -92], [9, -92], [9, 116], [0, 104], [-9, 116]));
    });
    // Biscuits
    d.pose('Miel', ovale(92, 850, 58)); d.croissant(ovale(92, 850, 58), 'Brique', 6, 9); for (const [x, y] of [[70, 830], [104, 822], [118, 858], [82, 868]]) d.pose('Prune', ovale(x, y, 9)); d.pose('Miel', ovale(66, 944, 52)); d.croissant(ovale(66, 944, 52), 'Brique', 6, 9); for (const [x, y] of [[48, 930], [84, 936], [60, 962]]) d.pose('Prune', ovale(x, y, 9));
  },
} satisfies Modele;
