import { courbe, etoile, ovale, poly, rect, ruban, sous } from '../crayon';
import { bougie, champignon, etoiles, feuille2 } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Nuit',
  couleurs: {
    Nuit: '#202a52', Bleu: '#3a4d8c', Pervenche: '#7f92cf', Lune: '#fbeec6', Halo: '#d9c79c', Fourrure: '#4a3d63', Ombre: '#2b2340', Reflet: '#7c6a9c', Prune: '#7a2f6e', Mauve: '#b761a5', Or: '#f1b53c', Ambre: '#c67c2c',
    Émeraude: '#58c08a', Rose: '#ee9bab', Noyer: '#6d4334', Chêne: '#ae7446', Sapin: '#2c6656', Mousse: '#7aae5f',
  },
  dessiner(d) {
    for (const r of [372, 318]) d.pose(r > 330 ? 'Bleu' : 'Pervenche', ovale(360, 400, r)); d.pose('Halo', ovale(360, 400, 268)); d.pose('Lune', ovale(360, 400, 244)); for (const [x, y, r] of [[178, 330, 26], [540, 330, 34], [196, 500, 34], [560, 470, 20], [500, 230, 18]]) d.pose('Halo', ovale(x, y, r));
    etoiles(d, 'Lune', [50, 70, 26], [660, 60, 30], [40, 640, 22], [690, 660, 24], [120, 180, 18], [610, 160, 17]);
    d.pose('Bleu', sous([[-20, 800], [160, 730], [360, 780], [560, 720], [740, 790]]));
    // Pile de livres
    const livre = (x: number, y: number, l: number, h: number, a: string, b: string) => { d.pose(a, rect(x, y, l, h)); d.pose('Lune', rect(x + l - 34, y + 12, 34, h - 24)); d.pose(b, rect(x + 36, y, 22, h), rect(x + l - 100, y, 22, h)); };
    livre(110, 936, 500, 88, 'Noyer', 'Or'); livre(150, 862, 430, 74, 'Prune', 'Mauve'); livre(126, 796, 452, 66, 'Sapin', 'Mousse');
    // Queue, corps, pattes
    d.pose('Fourrure', ruban([500, 770, 54], [612, 760, 58], [650, 650, 54], [600, 560, 46], [640, 490, 20])); d.pose('Reflet', ruban([600, 560, 45], [614, 524, 36], [640, 490, 18]));
    const corps = courbe([360, 480], [470, 560], [520, 700], [490, 796], [360, 806], [230, 796], [200, 700], [250, 560]); d.volume(corps, 'Fourrure', 'Ombre', -16, -4); const poitrail = courbe([360, 560], [420, 590], [410, 680], [360, 740], [310, 680], [300, 590]); d.pose('Reflet', poitrail);
    d.symetrie(360, () => { d.pose('Fourrure', courbe([272, 690], [330, 680], [346, 780], [330, 806], [262, 806], [252, 780])); d.pose('Reflet', courbe([258, 790], [300, 774], [342, 790], [336, 808], [262, 808])); d.trait([286, 788, 3], [286, 806, 3]); d.trait([314, 788, 3], [314, 806, 3]); });
    // Tête
    d.symetrie(360, () => { d.pose('Fourrure', poly([214, 430], [196, 286], [320, 350])); d.pose('Rose', poly([228, 400], [220, 324], [286, 358])); });
    const tete = courbe([360, 330], [470, 352], [526, 440], [490, 530], [360, 566], [230, 530], [194, 440], [250, 352]); d.volume(tete, 'Fourrure', 'Ombre', -8, -14);
    d.symetrie(360, () => { d.pose('Or', courbe([244, 446, 1], [286, 414], [332, 452, 1], [288, 478])); d.pose('Émeraude', ovale(288, 446, 24, 28)); d.encre(ovale(288, 446, 8, 24)); d.pose('Reflet', courbe([360, 486], [312, 484], [300, 516], [330, 536], [360, 526])); d.trait([310, 508, 2], [230, 498, 3], [170, 506, 1]); d.trait([310, 520, 2], [236, 526, 3], [180, 544, 1]); });
    d.pose('Rose', courbe([338, 482], [382, 482], [360, 506])); d.trait([360, 504, 3], [360, 522, 3], [334, 534, 2]); d.trait([360, 522, 3], [386, 534, 2]);
    // Chapeau de travers
    d.a(372, 356, { angle: 0.12 }, () => { d.volume(courbe([-190, 0], [0, -46], [190, 0], [0, 34]), 'Prune', 'Mauve', 0, -9); const c = courbe([-108, -14, 1], [-70, -130], [-20, -240], [60, -300], [130, -262], [74, -240], [70, -170], [108, -14, 1], [0, 8]); d.volume(c, 'Prune', 'Mauve', 13, 4); d.dans(c, () => d.pose('Or', courbe([-130, -62, 1], [0, -36], [130, -62, 1], [130, -14, 1], [0, 10], [-130, -14, 1]))); d.pose('Ambre', rect(-28, -48, 56, 46)); d.pose('Lune', rect(-13, -35, 26, 20)); d.pose('Or', etoile(6, -140, 30, 5, 0.5), etoile(28, -224, 21, 5, 0.5)); });
    // Collier
    d.pose('Mauve', courbe([266, 546, 1], [360, 580], [454, 546, 1], [446, 578, 1], [360, 612], [274, 578, 1])); d.volume(ovale(360, 612, 25), 'Or', 'Ambre', -5, -6);
    // Bougie, champignons, feuilles
    bougie(d, 88, 940, 120, 46, { cire: 'Lune', ombre: 'Halo', flamme: 'Or', coeur: 'Lune' }); d.pose('Chêne', ovale(88, 944, 58, 16)); champignon(d, 650, 1010, 1.05, { chapeau: 'Mauve', ombre: 'Prune', pois: 'Lune', pied: 'Lune', lamelles: 'Halo' }); for (const [x, a] of [[20, -1.1], [56, -0.6], [700, -2.1]] as const) feuille2(d, x, 1030, 90, 40, a, 'Mousse', 'Sapin');
  },
} satisfies Modele;
