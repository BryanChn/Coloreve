import { courbe, feuille, ovale, poly, ruban, secteur } from '../crayon';
import { etoiles, fleur, fougere, herbe, plans, rameau } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Crépuscule',
  couleurs: {
    Crépuscule: '#2b3a5e', Lagon: '#3f7186', Brume: '#86b3b3', Lune: '#f8ecc6', Or: '#e5b45c', Pêche: '#efb28d',
    Églantine: '#cf6f78', Prune: '#6e3a5c', Pelage: '#b0774f', Noisette: '#d8ac7c', Terre: '#7d4f3d', Ébène: '#3b2931',
    Mousse: '#97a94f', Fougère: '#5a8250', Sapin: '#2e5548', Pierre: '#a7a3a6', Ardoise: '#6c6c7f',
  },
  dessiner(d) {
    // Grande lune derrière la ramure
    d.pose('Lagon', ovale(360, 330, 330)); d.pose('Brume', ovale(360, 330, 262)); d.pose('Lune', ovale(360, 330, 200));
    d.pose('Pêche', ovale(262, 262, 25, 19, -0.3), ovale(360, 190, 19, 15), ovale(478, 300, 26, 21), ovale(228, 356, 16, 13), ovale(438, 210, 13, 10), ovale(500, 380, 14, 12));
    etoiles(d, 'Lune', [54, 60, 18], [160, 34, 13], [666, 70, 18], [570, 36, 13], [36, 210, 13], [690, 230, 14], [360, 30, 14]);
    // Arche en ruine
    d.symetrie(360, (cote) => {
      for (let i = 0; i < 6; i++) {
        const y = 742 - i * 78;
        d.volume(poly([10 + (i % 2) * 7, y], [104 + (i % 2) * 8, y], [104 + (i % 2) * 8, y + 74], [10 + (i % 2) * 7, y + 74]), 'Pierre', 'Ardoise', -15, -4);
      }
      const n = cote === 1 ? 4 : 2;
      for (let i = 0; i < n; i++) d.volume(secteur(360, 350, 262, 352, Math.PI + 0.02 + i * 0.22, Math.PI + 0.2 + i * 0.22), i % 2 ? 'Ardoise' : 'Pierre', i % 2 ? 'Pierre' : 'Ardoise', -14, -5);
      d.pose('Ardoise', ovale(56, 548, 24)); d.pose('Or', ovale(56, 548, 15));
      // Lierre
      for (const [x, y, a] of [[20, 330, 0.6], [70, 372, 2.3], [34, 410, 0.4], [92, 440, 2.6], [30, 480, 0.7], [84, 620, 2.4], [26, 656, 0.5], [92, 690, 2.5]]) { d.pose('Fougère', feuille(x, y, 46, 27, a)); d.pose('Mousse', feuille(x + 6, y + 20, 36, 22, a + 1)); }
    });
    plans(d, ['Sapin', [-20, 800], [130, 742], [300, 770], [430, 770], [590, 742], [740, 800]]);
    // Bois
    d.symetrie(360, () => {
      const bois = (...f: number[][]) => { for (const x of f) d.volume(x, 'Noisette', 'Terre', 5, 6); };
      bois(ruban([318, 402, 34], [268, 338, 30], [196, 290, 26], [150, 210, 21], [158, 110, 2]));
      bois(ruban([282, 354, 24], [288, 270, 21], [262, 196, 17], [274, 116, 2]), ruban([204, 296, 22], [140, 300, 18], [84, 262, 14], [66, 196, 2]), ruban([152, 216, 18], [106, 184, 14], [86, 118, 2]), ruban([268, 212, 15], [226, 176, 13], [216, 124, 2]));
      // Mousse et feuilles sur les bois
      for (const [x, y, l, a] of [[268, 336, 50, -2.3], [230, 306, 46, -1.2], [188, 280, 48, 2.0], [150, 220, 46, -0.4], [120, 296, 44, 1.7], [84, 260, 42, 2.9], [286, 270, 46, -0.5], [264, 200, 44, 2.7], [156, 160, 42, 2.8], [100, 180, 38, 2.6], [276, 160, 38, -0.7]]) {
        d.pose('Mousse', feuille(x, y, l, 25, a)); d.pose('Fougère', feuille(x, y, l * 0.9, 24, a + 0.95));
      }
      fleur(d, 236, 318, 27, 5, 'Églantine', 'Or'); fleur(d, 146, 250, 24, 5, 'Lune', 'Or'); fleur(d, 284, 232, 22, 5, 'Pêche', 'Prune');
    });
    // Cou et poitrail
    const cou = courbe([262, 560], [240, 680], [196, 800], [150, 930], [150, 1060, 1], [570, 1060, 1], [570, 930], [524, 800], [480, 680], [458, 560]);
    d.volume(cou, 'Pelage', 'Terre', -26, 0);
    // Collerette de fourrure
    const meche = (x: number, y: number, l: number, w: number, a: number, c: string) => d.pose(c, feuille(x, y, l, w, a));
    d.symetrie(360, () => { meche(286, 690, 180, 66, 1.95, 'Noisette'); meche(300, 770, 170, 62, 1.85, 'Lune'); meche(310, 700, 170, 60, 1.75, 'Pêche'); meche(330, 800, 170, 58, 1.7, 'Noisette'); });
    meche(360, 700, 200, 76, Math.PI / 2, 'Lune'); meche(360, 710, 120, 46, Math.PI / 2, 'Noisette');
    // Oreilles
    d.symetrie(360, () => {
      d.volume(courbe([296, 452], [236, 418], [166, 424], [136, 448, 1], [176, 486], [240, 498], [290, 490]), 'Pelage', 'Terre', 0, -9);
      d.pose('Pêche', courbe([276, 464], [230, 442], [178, 444, 1], [214, 474], [266, 482]));
    });
    // Tête
    const tete = courbe([360, 404], [414, 414], [452, 462], [448, 530], [420, 596], [410, 660], [388, 704], [360, 714], [332, 704], [310, 660], [300, 596], [272, 530], [268, 462], [306, 414]);
    d.pose('Pelage', tete);
    d.dans(tete, () => {
      d.symetrie(360, () => { d.pose('Terre', courbe([256, 430], [290, 520], [312, 610], [318, 700], [250, 700])); d.pose('Noisette', courbe([322, 520], [342, 560], [334, 640], [316, 640], [306, 580])); });
      d.pose('Noisette', courbe([360, 400], [386, 440], [380, 520], [376, 620], [344, 620], [340, 520], [334, 440]));
    });
    d.pose('Lune', courbe([360, 638], [394, 652], [396, 686], [376, 710], [344, 710], [324, 686], [326, 652]));
    d.pose('Ébène', courbe([360, 684], [340, 672], [332, 654], [346, 642], [374, 642], [388, 654], [380, 672]));
    d.pose('Prune', ovale(360, 652, 13, 6.5));
    // Yeux
    d.symetrie(360, () => {
      d.pose('Lune', courbe([276, 530, 1], [292, 506], [318, 510], [334, 540, 1], [312, 552], [290, 548]));
      d.pose('Or', ovale(307, 530, 17, 18)); d.encre(ovale(307, 530, 9, 14));
      d.trait([268, 532, 1], [288, 506, 5], [318, 507, 6], [338, 542, 1]); d.trait([276, 532, 1], [296, 549, 2.4], [336, 543, 1]);
      d.trait([360, 698, 2.4], [346, 706, 2.2], [332, 700, 1]);
    });
    d.trait([360, 684, 2.4], [360, 699, 2.4]);
    // Signe du gardien sur le front
    d.pose('Or', poly([360, 424], [376, 454], [360, 486], [344, 454])); d.symetrie(360, () => d.pose('Or', feuille(338, 480, 30, 15, -2.0)));
    // Couronne de fleurs
    d.symetrie(360, () => {
      for (const [x, y, a] of [[322, 410, -2.7], [286, 430, 2.6]]) { d.pose('Mousse', feuille(x, y, 46, 24, a)); d.pose('Sapin', feuille(x, y, 42, 22, a + 0.7)); }
      fleur(d, 300, 414, 29, 5, 'Églantine', 'Or', 'Églantine');
    });
    fleur(d, 360, 394, 36, 6, 'Lune', 'Or', 'Pêche');
    // Pendentif
    d.symetrie(360, () => d.trait([250, 742, 2], [296, 800, 3.4], [360, 826, 3.4]));
    d.pose('Or', ovale(360, 852, 30)); d.pose('Lagon', ovale(360, 852, 19)); d.pose('Brume', ovale(353, 846, 7));
    // Sous-bois devant
    d.symetrie(360, (c) => {
      fougere(d, 40, 1040, 300, -1.2, 60, ['Fougère', 'Mousse'], 8); fougere(d, 150, 1050, 230, -1.75, -40, ['Mousse', 'Fougère'], 7);
      rameau(d, [[20, 1040, 12], [36, 960, 11], [30, 880, 8]], 3, 60, 30, ['Fougère', 'Sapin'], 'Sapin');
      herbe(d, 220, 1040, 130, ['Fougère', 'Mousse', 'Sapin'], 5, 22);
      if (c === 1) { fleur(d, 96, 930, 36, 6, 'Pêche', 'Or', 'Églantine'); fleur(d, 214, 978, 32, 5, 'Lune', 'Or'); } else { fleur(d, 80, 950, 34, 5, 'Églantine', 'Or'); fleur(d, 200, 960, 36, 6, 'Lune', 'Or', 'Pêche'); }
    });
    d.pose('Lune', ovale(140, 640, 8), ovale(580, 610, 8), ovale(176, 730, 7), ovale(556, 742, 7.5), ovale(150, 560, 7));
  },
} satisfies Modele;
