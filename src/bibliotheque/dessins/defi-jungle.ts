import { courbe, feuille, ovale, ruban, type Crayon } from '../crayon';
import { ecailles, feuille2, fleur, fougere, palme, rayons } from '../motifs';
import type { Modele } from '../types';

/** Feuille de monstera : de larges doigts séparés par des entailles. */
function monstera(d: Crayon, x: number, y: number, k: number, angle: number, a: string, b: string, nervure: string) {
  d.a(x, y, { angle, echelle: k }, () => {
    for (const s of [-1, 1]) for (let i = 4; i >= 0; i--) d.pose((i + (s > 0 ? 1 : 0)) % 2 ? a : b, feuille(14 + i * 24, 0, 92 - Math.abs(i - 1.4) * 14, 36, s * (1.5 - i * 0.27), s * 8));
    d.pose(a, feuille(120, 0, 62, 34, 0)); d.pose(nervure, ruban([-46, 0, 13], [60, 0, 14], [150, 0, 12]));
  });
}
function ara(d: Crayon, x: number, y: number, k: number, miroir: boolean, c: [string, string, string, string]) {
  d.a(x, y, { echelle: k, miroir }, () => {
    for (const [i, a] of [[0, 1.75], [1, 1.6], [2, 1.45]]) d.pose(c[i], feuille(4, 60, 150 - i * 14, 26, a));
    d.volume(courbe([-22, -64], [10, -78], [40, -50], [44, 10], [22, 74], [-4, 84], [-26, 30], [-36, -20]), c[0], c[3], -8, 3);
    for (let r = 3; r >= 0; r--) for (let i = 0; i < 3; i++) d.pose(c[(r + 1) % 3], feuille(18 + i * 11 - r * 2, -40 + r * 24, 54, 21, 1.85 - i * 0.14));
    d.pose(c[0], courbe([-46, -86], [-20, -118], [22, -112], [36, -76], [20, -48], [-24, -52])); d.pose('Ivoire', courbe([-44, -88], [-24, -104], [-2, -92], [-6, -68], [-34, -62])); d.encre(ovale(-19, -84, 5.5)); d.pose('Charbon', courbe([-42, -96, 1], [-70, -88], [-72, -56, 1], [-54, -64], [-38, -62, 1]));
  });
}

export default {
  fond: 'Nuit',
  couleurs: {
    Nuit: '#14323a', Lagune: '#1f5e63', Émeraude: '#1f7a55', Fougère: '#4b9a4e', Pomme: '#8dbb4a', Anis: '#cfd977', Mousse: '#5f6f2f', Menthe: '#86cfae',
    Tigre: '#ea8a35', Ambre: '#f5b955', Rouille: '#b4552a', Charbon: '#241f2c', Ivoire: '#fbf1dd', Sable: '#dcc39b', Dragée: '#efa6ad', Magenta: '#c23a78',
    Pourpre: '#6d2558', Écarlate: '#d8382f', Citron: '#f7dc4a', Azur: '#3f8fd0', Outremer: '#2c4a9a', Glycine: '#a795d6', Écorce: '#6b4632', Ciel: '#a9d9e6',
  },
  dessiner(d) {
    // Trouée de lumière
    d.pose('Lagune', ovale(360, 250, 330, 280)); d.pose('Menthe', ovale(360, 200, 220, 190)); d.pose('Anis', ovale(360, 170, 140, 126)); d.pose('Citron', ovale(360, 140, 70));
    rayons(d, 360, 170, 128, 196, 26, ['Menthe', 'Ciel']); rayons(d, 360, 170, 76, 128, 20, ['Anis', 'Citron'], 0.1); d.pose('Ambre', ovale(360, 170, 76)); rayons(d, 360, 170, 46, 76, 14, ['Citron', 'Ambre'], 0.1); d.pose('Ivoire', ovale(360, 170, 46));
    // Lianes et feuillage lointain
    for (const [x, p] of [[70, 20], [196, -24], [530, 26], [664, -16]]) { d.pose('Écorce', ruban([x, -20, 15], [x + p, 260, 14], [x - p, 560, 15], [x, 900, 14])); for (let i = 0; i < 9; i++) { const y = 30 + i * 74, u = x + p * Math.sin(i * 0.9); feuille2(d, u, y, 58, 27, i % 2 ? 0.5 : 2.6, 'Fougère', 'Mousse'); } }
    d.symetrie(360, () => { for (const [x, y, l, a] of [[-20, 60, 230, 0.15], [-20, 150, 250, 0.42], [40, -20, 210, 0.95], [-20, 270, 220, -0.05], [170, -30, 170, 1.25]]) palme(d, x, y, l, 82, a, ['Émeraude', 'Lagune', 'Pomme'], 8, 12); });
    // Grandes feuilles derrière le tigre
    d.symetrie(360, () => { for (const [x, y, k, a] of [[60, 470, 1.2, -0.7], [40, 640, 1.25, -0.25], [150, 380, 1, -1.15]]) monstera(d, x, y, k, a, 'Fougère', 'Pomme', 'Anis'); });
    d.symetrie(360, () => { for (const [x, y, l, a] of [[-10, 380, 170, 0.5], [-10, 470, 150, 0.1], [-10, 560, 140, 0.45], [-10, 660, 130, -0.1], [30, 760, 150, -0.5]]) palme(d, x, y, l, 66, a, ['Fougère', 'Émeraude'], 5, 8); });
    // Tigre : cou et épaules
    const corps = courbe([360, 560], [500, 590], [604, 720], [650, 1040, 1], [70, 1040, 1], [116, 720], [220, 590]); d.pose('Tigre', corps);
    d.dans(corps, () => { ecailles(d, courbe([360, 700], [450, 760], [470, 1040, 1], [250, 1040, 1], [270, 760]), [250, 700, 470, 1040], 34, ['Ivoire', 'Sable', 'Ambre']); d.symetrie(360, () => { for (let i = 0; i < 5; i++) { d.pose('Charbon', ruban([90, 700 + i * 66, 24], [170, 716 + i * 60, 22], [262, 760 + i * 54, 2])); d.pose('Ambre', ruban([100, 734 + i * 66, 15], [180, 748 + i * 60, 14], [244, 780 + i * 54, 2])); } }); });
    // Oreilles
    d.symetrie(360, () => { d.pose('Charbon', courbe([186, 420], [156, 350], [180, 296], [240, 300], [292, 352], [250, 420])); d.pose('Tigre', courbe([196, 414], [174, 352], [194, 318], [236, 322], [276, 362], [246, 414])); d.pose('Dragée', courbe([210, 404], [194, 358], [208, 338], [234, 344], [256, 374], [240, 406])); d.pose('Ivoire', feuille(206, 410, 52, 17, -1.1), feuille(222, 414, 52, 17, -0.95)); });
    // Tête
    const tete = courbe([360, 334], [452, 346], [526, 406], [556, 500], [540, 590], [482, 664], [416, 716], [360, 726], [304, 716], [238, 664], [180, 590], [164, 500], [194, 406], [268, 346]); d.pose('Tigre', tete);
    d.dans(tete, () => {
      d.pose('Ambre', courbe([360, 330], [410, 400], [396, 500], [404, 590], [316, 590], [324, 500], [310, 400]));
      d.symetrie(360, () => {
        d.pose('Ivoire', courbe([160, 560], [196, 540], [236, 580], [262, 640], [250, 700], [160, 700])); d.pose('Ivoire', courbe([240, 474], [262, 440], [306, 446], [322, 478], [296, 470], [262, 484]));
        const raie = (...p: [number, number, number][]) => d.pose('Charbon', ruban(...p));
        raie([360, 340, 18], [352, 372, 16], [336, 402, 2]); raie([316, 330, 18], [318, 372, 18], [336, 432, 2]); raie([272, 336, 18], [280, 380, 18], [306, 424, 2]); raie([226, 372, 20], [244, 404, 18], [272, 428, 2]);
        raie([156, 470, 22], [196, 470, 20], [234, 488, 2]); raie([156, 516, 20], [196, 520, 18], [236, 534, 2]); raie([170, 580, 22], [206, 578, 18], [246, 562, 2]); raie([188, 634, 22], [226, 622, 18], [260, 592, 2]); raie([236, 686, 20], [262, 664, 18], [280, 632, 2]);
        d.pose('Rouille', ruban([176, 448, 2], [210, 440, 16], [246, 456, 2]), ruban([170, 548, 2], [206, 550, 14], [240, 550, 2]), ruban([330, 460, 2], [336, 510, 15], [330, 560, 2]));
      });
    });
    // Yeux
    d.symetrie(360, () => { d.pose('Charbon', courbe([232, 500, 1], [262, 470], [306, 480], [334, 530, 1], [296, 536], [256, 526])); d.pose('Citron', courbe([248, 502, 1], [268, 484], [300, 490], [320, 520, 1], [290, 524], [262, 516])); d.pose('Pomme', ovale(285, 504, 14)); d.encre(ovale(285, 504, 7.5, 8.5)); });
    // Museau
    d.pose('Ivoire', courbe([360, 590], [420, 600], [446, 644], [414, 688], [360, 684], [306, 688], [274, 644], [300, 600])); d.pose('Sable', courbe([330, 690, 1], [360, 680], [390, 690, 1], [380, 718], [360, 726], [340, 718])); d.pose('Rouille', courbe([308, 582, 1], [360, 566], [412, 582, 1], [396, 612], [360, 634], [324, 612])); d.pose('Dragée', courbe([320, 588, 1], [360, 576], [400, 588, 1], [386, 608], [360, 624], [334, 608]));
    d.trait([360, 630, 4.5], [360, 662, 4.5]); d.symetrie(360, () => { d.trait([360, 662, 4.5], [330, 680, 5], [292, 668, 1.5]); for (const [y, z] of [[634, 612], [648, 646], [662, 682]]) d.trait([300, y, 2.6], [220, (y + z) / 2 - 4, 2], [120, z, 0.8]); for (const [x, y] of [[312, 634], [326, 650], [306, 654]]) d.encre(ovale(x, y, 3)); });
    // Aras
    ara(d, 118, 250, 1.05, false, ['Écarlate', 'Citron', 'Azur', 'Pourpre']); ara(d, 606, 268, 1.05, true, ['Azur', 'Ambre', 'Outremer', 'Glycine']);
    // Premier plan : feuilles, fleurs, fougères
    d.symetrie(360, () => { palme(d, -20, 860, 230, 92, 0.05, ['Émeraude', 'Lagune', 'Menthe'], 8, -14); palme(d, -20, 950, 220, 84, -0.2, ['Fougère', 'Mousse', 'Pomme'], 8, 10); palme(d, 40, 1040, 250, 88, -1.05, ['Pomme', 'Fougère', 'Anis'], 7, 16); palme(d, 120, 1050, 220, 80, -0.75, ['Émeraude', 'Menthe', 'Anis'], 6, -10); fougere(d, 236, 1040, 190, -1.15, 40, ['Fougère', 'Mousse'], 7); });
    for (const [x, y, r, c, o] of [[96, 806, 62, 'Magenta', 'Dragée'], [640, 812, 62, 'Glycine', 'Outremer'], [190, 924, 56, 'Écarlate', 'Tigre'], [540, 930, 56, 'Magenta', 'Dragée'], [360, 980, 60, 'Ivoire', 'Dragée']] as const) { fleur(d, x, y, r, 8, c, 'Citron', o); d.pose('Pourpre', ovale(x, y, r * 0.17)); }
    // Papillons et gouttes de lumière
    for (const [x, y, k, a, c, o] of [[300, 160, 1, 0.3, 'Azur', 'Outremer'], [440, 230, 0.95, -0.4, 'Tigre', 'Écarlate'], [366, 292, 0.9, 0.1, 'Magenta', 'Pourpre']] as const) d.a(x, y, { angle: a, echelle: k }, () => { d.symetrie(0, () => { d.pose(o, courbe([0, -6, 1], [-22, -42], [-54, -38], [-46, -4], [0, 4, 1])); d.pose(c, ovale(-31, -23, 12)); d.pose(c, courbe([0, 0, 1], [-38, 6], [-34, 36], [-10, 30])); }); d.pose('Charbon', ovale(0, 2, 6.8, 24)); });
    
  },
} satisfies Modele;
