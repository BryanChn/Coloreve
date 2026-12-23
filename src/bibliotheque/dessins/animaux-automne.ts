import { courbe, feuille, ovale, plaque, rect, ruban, suite, type Crayon } from '../crayon';
import { champignon, herbe, nuage, plans } from '../motifs';
import type { Modele } from '../types';

/** Feuille d'érable : cinq pointes et une tige. */
function erable(d: Crayon, x: number, y: number, r: number, angle: number, c: string, n: string) {
  d.a(x, y, { angle, echelle: r / 50 }, () => {
    d.pose(n, ruban([0, 10, 12], [2, 36, 10], [8, 58, 6]));
    d.pose(c, courbe([0, 22, 1], [-20, 24], [-36, 30, 1], [-30, 16], [-50, 2, 1], [-32, -4], [-38, -30, 1], [-16, -20], [0, -52, 1], [16, -20], [38, -30, 1], [32, -4], [50, 2, 1], [30, 16], [36, 30, 1], [20, 24]));
    d.trait([0, 24, 2.6], [0, -30, 1]); d.trait([0, 10, 2], [-26, -14, 0.8]); d.trait([0, 10, 2], [26, -14, 0.8]);
  });
}

export default {
  fond: 'Brume',
  couleurs: {
    Brume: '#f2dcd6', Aube: '#efb68c', Soleil: '#fdf3d3', Or: '#e9ae40', Citrouille: '#dd7a35', Érable: '#b9402f', Bordeaux: '#6f2533',
    Miel: '#d9a465', Caramel: '#ab6e3d', Crème: '#f1dba0', Châtaigne: '#6a4130', Suie: '#3a2a30', Écharpe: '#3e7f8b', Lagon: '#99c7c1',
    Mousse: '#8f9a4b', Sapin: '#4b6a4a', Rose: '#dd8f84',
  },
  dessiner(d) {
    d.pose('Aube', ovale(360, 330, 330)); d.pose('Soleil', ovale(360, 300, 190));
    nuage(d, -40, 170, 190, [34, 52, 30], 'Soleil', 'Aube', 13); nuage(d, 540, 770, 150, [30, 56, 40], 'Soleil', 'Aube', 13);
    // Forêt lointaine
    const al = suite(11), teintes = ['Or', 'Citrouille', 'Érable', 'Mousse', 'Aube'];
    for (let i = 0; i < 9; i++) { const x = 10 + i * 88, h = 100 + al() * 60, y = 560; d.pose('Châtaigne', rect(x - 7, y - 60, 14, 100)); const f = courbe([x, y - h - 60], [x + 44, y - h], [x + 48, y - h * 0.4], [x, y - 30], [x - 48, y - h * 0.4], [x - 44, y - h]); d.volume(f, teintes[(i * 3) % 5], teintes[(i * 3 + 1) % 5], 12, 12); }
    plans(d, ['Mousse', [-20, 580], [150, 540], [340, 560], [540, 536], [740, 570]], ['Or', [-20, 680], [200, 650], [420, 670], [740, 640]]);
    // Chemin
    d.pose('Crème', courbe([330, 548, 1], [400, 548, 1], [430, 600], [560, 690], [660, 860], [700, 1040, 1], [40, 1040, 1], [80, 860], [180, 700], [310, 600]));
    // Clôture
    d.symetrie(360, () => { for (const y of [600, 650]) d.pose('Caramel', ruban([-20, y, 17], [90, y - 6, 17], [196, y + 4, 16])); for (const x of [24, 98, 172]) d.volume(plaque(x - 13, 560, 26, 140, 9), 'Châtaigne', 'Suie', 9, 0); });
    // Grands arbres
    d.symetrie(360, (c) => {
      const t = courbe([-30, -20, 1], [58, -20, 1], [50, 180], [60, 420], [72, 640], [120, 780, 1], [-30, 790, 1]);
      d.volume(t, 'Châtaigne', 'Suie', -28, 0); d.dans(t, () => { d.pose('Caramel', ruban([40, 60, 1], [34, 160, 13], [42, 270, 1]), ruban([44, 340, 1], [40, 450, 14], [54, 580, 1]), ruban([58, 640, 1], [70, 710, 14], [98, 764, 1])); });
      d.pose('Châtaigne', ruban([40, 170, 36], [110, 110, 24], [190, 96, 2]));
      for (const [x, y, r, k] of [[20, 20, 82, 0], [120, 6, 66, 1], [212, -8, 54, 2], [64, 80, 50, 1], [160, 72, 44, 0], [250, 40, 34, 1]]) { const n = (k + (c > 0 ? 0 : 1)) % 3; d.volume(ovale(x, y, r, r * 0.76), ['Citrouille', 'Or', 'Érable'][n], ['Érable', 'Citrouille', 'Bordeaux'][n], 6, 16); }
    });
    // Chien : queue, corps
    d.volume(courbe([540, 830], [600, 780], [668, 700], [690, 640, 1], [704, 730], [680, 820], [620, 880], [550, 890]), 'Miel', 'Caramel', 8, 14);
    const corps = courbe([360, 480], [460, 520], [520, 640], [566, 780], [560, 900], [480, 940], [240, 940], [160, 900], [154, 780], [200, 640], [260, 520]);
    d.volume(corps, 'Miel', 'Caramel', 0, 14);
    // Poitrail en mèches
    d.dans(corps, () => d.symetrie(360, () => { for (const [x, y, l, a, c] of [[250, 600, 160, 1.5, 'Caramel'], [280, 640, 190, 1.55, 'Crème'], [312, 660, 210, 1.5, 'Miel'], [336, 640, 230, 1.6, 'Crème'], [196, 720, 130, 1.4, 'Caramel']] as const) d.pose(c, feuille(x, y, l, 60, a)); })); d.pose('Soleil', feuille(360, 640, 220, 66, Math.PI / 2));
    d.symetrie(360, () => {
      d.volume(courbe([160, 860], [190, 790], [256, 790], [292, 860], [286, 934], [180, 940]), 'Miel', 'Caramel', -10, -8);
      const p = courbe([256, 740], [322, 730], [334, 830], [336, 920], [324, 956], [246, 956], [240, 920], [254, 830]); d.volume(p, 'Miel', 'Caramel', -12, 0); d.pose('Crème', courbe([238, 936], [256, 906], [320, 906], [338, 936], [326, 966], [250, 966]));
      for (const x of [272, 300]) d.trait([x, 966, 3.4], [x, 936, 1]);
    });
    // Écharpe
    d.volume(courbe([392, 640, 1], [452, 626, 1], [482, 720], [476, 830, 1], [408, 836, 1], [410, 740]), 'Écharpe', 'Sapin', -10, 0); d.pose('Lagon', courbe([407, 716, 1], [480, 702, 1], [483, 728, 1], [410, 742, 1]), courbe([408, 776, 1], [480, 770, 1], [478, 796, 1], [408, 802, 1])); for (const x of [418, 442, 466]) d.pose('Lagon', plaque(x - 8, 826, 16, 34, 5));
    d.volume(courbe([210, 560, 1], [360, 610], [510, 560, 1], [522, 620], [450, 670], [360, 684], [270, 670], [198, 620]), 'Écharpe', 'Sapin', 0, 14);
    d.symetrie(360, () => { for (const [x, y, a] of [[246, 588, -0.2], [304, 606, -0.12]]) d.a(x, y, { angle: a }, () => d.pose('Lagon', plaque(-11, -10, 22, 86, 5))); }); d.volume(courbe([384, 610], [440, 600], [462, 640], [440, 680], [392, 678], [376, 644]), 'Écharpe', 'Sapin', 6, 9);
    // Tête
    const tete = courbe([360, 262], [432, 272], [486, 324], [500, 410], [474, 500], [430, 570], [360, 598], [290, 570], [246, 500], [220, 410], [234, 324], [288, 272]);
    d.volume(tete, 'Miel', 'Caramel', 0, 10);
    d.dans(tete, () => { d.pose('Crème', courbe([360, 250], [382, 300], [380, 400], [400, 470], [320, 470], [340, 400], [338, 300])); d.symetrie(360, () => { d.pose('Crème', ovale(300, 352, 28, 17, -0.35)); d.pose('Caramel', courbe([226, 420, 1], [270, 460], [286, 540], [300, 590, 1], [220, 560])); }); });
    d.symetrie(360, () => { const o = courbe([268, 290, 1], [216, 278], [176, 330], [164, 430], [180, 510], [212, 522], [240, 470], [262, 390]); d.volume(o, 'Caramel', 'Châtaigne', -10, 8, 'Miel', 0.9); });
    const m = courbe([360, 432], [398, 444], [432, 494], [420, 548], [388, 570], [360, 572], [332, 570], [300, 548], [288, 494], [322, 444]); 
    d.pose('Rose', courbe([330, 550, 1], [390, 550, 1], [392, 600], [360, 628], [328, 600])); d.trait([360, 566, 2.6], [360, 604, 1]);
    d.volume(m, 'Crème', 'Miel', 0, -13); d.pose('Suie', courbe([360, 508], [322, 488], [318, 462], [360, 448], [402, 462], [398, 488])); d.pose('Rose', ovale(350, 466, 13, 7));
    d.trait([360, 506, 3.6], [360, 532, 3.6]);
    d.symetrie(360, () => { d.trait([360, 532, 3.6], [334, 546, 4], [304, 530, 1.4]); d.pose('Suie', ovale(304, 404, 21, 23)); d.pose('Soleil', ovale(298, 396, 7.5)); d.trait([276, 400, 1.4], [290, 380, 4.6], [314, 378, 4.6], [332, 396, 1.4]); for (const [x, y] of [[322, 512], [310, 524], [328, 528]]) d.encre(ovale(x, y, 2.6)); });
    erable(d, 378, 256, 54, 0.35, 'Érable', 'Bordeaux');
    // Citrouilles
    const citrouille = (x: number, y: number, k: number) => d.a(x, y, { echelle: k }, () => { d.pose('Sapin', ruban([0, -36, 15], [-2, -62, 13], [14, -78, 12])); d.symetrie(0, () => d.volume(ovale(-46, 0, 34, 40), 'Citrouille', 'Érable', -7, 9)); d.symetrie(0, () => d.pose('Or', ovale(-24, 0, 27, 44))); d.volume(ovale(0, 2, 21, 44), 'Citrouille', 'Érable', 0, 11); d.pose('Mousse', feuille(4, -44, 52, 26, -0.2)); });
    citrouille(90, 850, 1.1); citrouille(646, 912, 1.0); citrouille(156, 922, 0.75);
    champignon(d, 40, 968, 0.8, { chapeau: 'Érable', ombre: 'Bordeaux', pois: 'Crème', pied: 'Crème', lamelles: 'Miel' }, -0.1); champignon(d, 574, 990, 0.7, { chapeau: 'Citrouille', ombre: 'Érable', pois: 'Crème', pied: 'Crème', lamelles: 'Miel' }, 0.1);
    herbe(d, 690, 1034, 90, ['Mousse', 'Sapin'], 5, 19); herbe(d, 96, 1034, 74, ['Mousse', 'Sapin'], 5, 19);
    // Feuilles qui tombent et tapis
    for (const [x, y, r, a, c] of [[150, 250, 36, 0.6, 'Érable'], [560, 270, 34, -0.7, 'Citrouille'], [130, 420, 34, -0.4, 'Citrouille'], [590, 420, 38, 0.9, 'Érable'], [616, 760, 32, 0.2, 'Or'], [104, 740, 34, 2.4, 'Érable'], [220, 990, 40, 0.7, 'Érable'], [330, 1000, 36, -0.5, 'Citrouille'], [430, 990, 42, 2.6, 'Or'], [504, 990, 34, 0.1, 'Érable'], [640, 1006, 36, -0.3, 'Citrouille'], [150, 1000, 32, 1.8, 'Or']] as const) erable(d, x, y, r, a, c, 'Bordeaux');
  },
} satisfies Modele;
