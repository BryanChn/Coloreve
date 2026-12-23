import { courbe, etoile, feuille, ovale, poly, rect, ruban, secteur, sous, type Point } from '../crayon';
import type { Modele } from '../types';

export default {
  fond: 'Nuit',
  couleurs: {
    Nuit: '#2c3a68', Indigo: '#626aa3', Mauve: '#a68bbd', Rose: '#e5a3a4', Pêche: '#f5cda0', Lune: '#fdf0c4',
    'Sapin d’eau': '#1d4f5c', Rivière: '#3b8894', Écume: '#97cdc6', Cyprès: '#38573f', Olivier: '#8dab68',
    Écorce: '#593a30', Loutre: '#9b694c', Sable: '#cfa06c', Corail: '#dc6440', Marbre: '#d3cac2',
  },
  dessiner(d) {
    // Dessin né dans la maquette « Veillée », agrandi à la taille de la feuille.
    d.a(0, -20, { echelle: 1.2 }, () => {
      const bande = (...c: Point[]) => sous(c, 900);
      d.pose('Indigo', bande([-20, 150], [120, 120], [280, 165], [450, 120], [620, 160]));
      d.pose('Mauve', bande([-20, 262], [130, 285], [300, 240], [470, 285], [620, 250]));
      d.pose('Rose', bande([-20, 365], [150, 340], [330, 375], [480, 345], [620, 370]));
      d.pose('Pêche', bande([-20, 440], [160, 425], [330, 448], [620, 425]));
      // Lune
      d.pose('Mauve', ovale(418, 168, 122));
      d.pose('Lune', ovale(418, 168, 86));
      d.pose('Pêche', ovale(388, 140, 22, 18, 0.3), ovale(448, 196, 27, 21, -0.2), ovale(446, 126, 12), ovale(384, 204, 13, 11));
      for (const [x, y, r] of [[70, 70, 22], [190, 48, 17], [262, 112, 20], [150, 150, 17], [556, 60, 19], [36, 212, 16], [318, 40, 15], [566, 226, 15]]) d.pose('Lune', etoile(x, y, r, 4, 0.34));
      // Nuages
      const nuage = (f: number[], base: string, bas: string) => { d.pose(base, f); d.croissant(f, bas, 4, 13); };
      nuage(courbe([-20, 318, 1], [-20, 290, 1], [30, 272], [70, 284], [104, 256], [156, 262], [178, 288], [222, 286], [250, 312], [210, 322], [110, 318]), 'Rose', 'Mauve');
      nuage(courbe([330, 312], [362, 290], [400, 294], [436, 266], [488, 272], [512, 294], [556, 284], [620, 300, 1], [620, 326, 1], [480, 322], [390, 326]), 'Pêche', 'Rose');
      // Montagnes
      d.pose('Indigo', bande([-20, 470], [60, 440], [150, 470], [260, 415], [335, 450], [420, 385], [500, 440], [560, 412], [620, 440]));
      d.pose('Mauve', courbe([420, 385, 1], [450, 402], [470, 420], [446, 416], [430, 434], [412, 414], [394, 420], [380, 406], [398, 392]));
      d.pose('Sapin d’eau', bande([250, 560], [340, 500], [430, 482], [520, 448], [620, 462]));
      // Colline du temple
      d.pose('Olivier', bande([-20, 452], [60, 436], [170, 432], [270, 446], [340, 500], [420, 552], [470, 585], [620, 640]));
      d.pose('Cyprès', bande([-20, 515], [60, 498], [150, 520], [230, 508], [320, 545], [400, 585], [620, 650]));
      d.pose('Pêche', ovale(300, 492, 7), ovale(322, 508, 6), ovale(60, 474, 7));
      d.pose('Lune', ovale(190, 474, 7), ovale(210, 484, 6), ovale(120, 480, 6));
      // Temple
      d.pose('Marbre', rect(28, 428, 256, 15));
      d.pose('Rose', rect(38, 415, 236, 13));
      for (const [x, haut, entiere] of [[52, 290, 1], [106, 290, 1], [160, 290, 1], [214, 344, 0]]) {
        d.pose('Marbre', entiere ? rect(x, haut, 34, 125) : poly([x, haut + 8], [x + 9, haut], [x + 18, haut + 12], [x + 27, haut + 2], [x + 34, haut + 14], [x + 34, 415], [x, 415]));
        d.pose('Indigo', entiere ? rect(x + 22, haut, 12, 125) : poly([x + 22, haut + 7], [x + 27, haut + 2], [x + 34, haut + 14], [x + 34, 415], [x + 22, 415]));
        d.pose('Pêche', rect(x - 5, 403, 44, 12));
        if (entiere) d.pose('Pêche', rect(x - 6, 280, 46, 13));
      }
      d.pose('Marbre', poly([38, 262], [214, 262], [204, 271], [210, 280], [38, 280]));
      d.pose('Rose', poly([38, 248], [222, 248], [214, 262], [38, 262]));
      d.pose('Marbre', poly([28, 248], [126, 190], [176, 220], [168, 230], [190, 236], [196, 248]));
      d.pose('Mauve', poly([62, 241], [126, 204], [156, 223], [150, 232], [164, 241]));
      d.pose('Pêche', ovale(116, 229, 9.5));
      // Lierre sur la colonne brisée
      for (const [x, y, a] of [[222, 352, 2.4], [240, 372, 0.4], [224, 384, 2.6], [242, 398, 0.5]]) d.pose('Olivier', feuille(x, y, 20, 12, a));
      // Tambour tombé
      d.pose('Marbre', courbe([262, 470], [296, 462], [312, 476], [306, 494], [272, 500], [258, 488]));
      d.pose('Indigo', ovale(268, 484, 11, 15, -0.15));
      // Cyprès
      const cypres = (x: number, b: number, h: number, w: number) => {
        d.pose('Cyprès', courbe([x, b - h, 1], [x + w * 0.6, b - h * 0.62], [x + w, b - h * 0.25], [x + w * 0.6, b], [x - w * 0.6, b], [x - w, b - h * 0.25], [x - w * 0.6, b - h * 0.62]));
        d.pose('Olivier', courbe([x, b - h, 1], [x - w * 0.05, b - h * 0.6], [x - w * 0.2, b - h * 0.3], [x - w * 0.15, b], [x - w * 0.6, b], [x - w, b - h * 0.25], [x - w * 0.6, b - h * 0.62]));
      };
      cypres(356, 528, 150, 20); cypres(520, 520, 176, 25); cypres(570, 540, 215, 29); cypres(472, 532, 124, 19); cypres(14, 452, 128, 20);
      // Eau
      d.pose('Rivière', bande([-20, 560], [120, 548], [300, 556], [460, 545], [620, 556]));
      d.pose('Écume', courbe([-20, 592, 1], [60, 584], [150, 590], [210, 600], [130, 606], [40, 604], [-20, 610, 1]));
      d.pose('Lune', courbe([350, 572], [420, 562], [500, 570], [460, 582], [390, 584]), courbe([376, 597], [440, 588], [520, 597], [470, 609], [410, 608]));
      d.pose('Pêche', courbe([410, 621], [470, 612], [540, 622], [490, 634], [440, 632]));
      d.pose('Sapin d’eau', bande([-20, 640], [100, 622], [260, 640], [430, 650], [620, 632]));
      d.pose('Rivière', courbe([20, 700], [70, 640], [200, 610], [380, 620], [530, 650], [596, 700], [560, 760], [400, 792], [200, 792], [60, 762]));
      d.pose('Écume', courbe([52, 704], [100, 650], [230, 632], [400, 640], [520, 668], [566, 704], [520, 746], [380, 772], [210, 772], [90, 748]));
      // Queue et corps
      d.volume(courbe([452, 690], [500, 672], [548, 640], [584, 592], [592, 600], [582, 650], [552, 700], [500, 734], [452, 740]), 'Écorce', 'Loutre', -3, -13);
      d.volume(courbe([120, 690], [190, 646], [290, 634], [390, 640], [466, 664], [496, 704], [462, 744], [370, 762], [260, 764], [160, 748]), 'Loutre', 'Écorce', 0, 15);
      d.pose('Sable', courbe([190, 676], [280, 652], [380, 656], [446, 678], [462, 704], [430, 726], [340, 738], [240, 736], [180, 712]));
      d.pose('Pêche', courbe([230, 690], [300, 672], [380, 676], [424, 696], [400, 712], [320, 720], [250, 712]));
      // Pattes arrière
      for (const [x, y, r] of [[420, 656, 0.12], [478, 668, 0.35]]) d.a(x, y, { angle: r }, () => {
        d.pose('Écorce', courbe([-22, 26], [-26, -8], [-14, -34], [4, -40], [22, -30], [28, -4], [20, 26]));
        d.pose('Rose', ovale(2, 2, 13, 13), ovale(-11, -20, 6.4, 7.4, -0.3), ovale(4, -25, 6.4, 7.8), ovale(17, -17, 6.2, 7.2, 0.4));
      });
      // Tête
      d.pose('Écorce', ovale(98, 574, 22, 21), ovale(232, 574, 22, 21));
      d.pose('Rose', ovale(98, 576, 11), ovale(232, 576, 11));
      d.volume(courbe([165, 532], [212, 546], [242, 586], [246, 634], [218, 676], [165, 692], [112, 676], [84, 634], [88, 586], [118, 546]), 'Loutre', 'Écorce', 0, 9);
      d.pose('Sable', courbe([165, 606], [190, 598], [220, 612], [230, 640], [210, 670], [165, 684], [120, 670], [100, 640], [110, 612], [140, 598]));
      d.pose('Pêche', courbe([165, 634], [186, 628], [202, 642], [192, 662], [165, 668], [138, 662], [128, 642], [144, 628]));
      d.pose('Écorce', courbe([165, 646], [150, 636], [146, 624], [165, 618], [184, 624], [180, 636]));
      d.pose('Rose', ovale(112, 626, 13, 9.5, 0.2), ovale(218, 626, 13, 9.5, -0.2));
      // Laurier
      d.symetrie(165, () => [[8, -6, 36, -0.5], [34, 2, 36, -0.32], [58, 16, 34, -0.02], [76, 38, 32, 0.35]].forEach(([a, b, l, r], i) => {
        d.pose(i % 2 ? 'Cyprès' : 'Olivier', feuille(165 + a, 542 + b, l, 17, r - 0.55));
        d.pose(i % 2 ? 'Olivier' : 'Cyprès', feuille(165 + a, 542 + b, l * 0.86, 16, r + 0.5));
      }));
      d.pose('Corail', ovale(165, 538, 11.5));
      d.pose('Lune', ovale(144, 544, 8), ovale(186, 544, 8));
      // Fiole
      const fiole = courbe([318, 600], [342, 600], [343, 632], [368, 652], [374, 684], [354, 710], [330, 714], [306, 710], [286, 684], [292, 652], [317, 632]);
      d.pose('Écume', fiole);
      d.dans(fiole, () => {
        d.pose('Corail', sous([[280, 664], [310, 658], [335, 668], [380, 662]], 740));
        d.pose('Rose', sous([[280, 696], [310, 690], [340, 698], [380, 690]], 740));
      });
      d.pose('Lune', etoile(322, 684, 14, 4, 0.36));
      d.pose('Loutre', poly([316, 584], [344, 584], [341, 602], [319, 602]));
      d.pose('Lune', rect(309, 599, 42, 12));
      // Bras
      d.volume(courbe([214, 676], [250, 668], [290, 680], [312, 690], [312, 708], [292, 716], [250, 708], [212, 712]), 'Écorce', 'Loutre', -2, -11);
      d.volume(courbe([420, 690], [396, 676], [364, 682], [346, 692], [344, 708], [362, 718], [398, 712], [424, 714]), 'Écorce', 'Loutre', 2, -11);
      // Nénuphars
      const nenuphar = (x: number, y: number, a: number, b: number, clair: string, fonce: string) => {
        d.pose(clair, secteur(x, y, 0, a, -0.35, -2.9, b / a));
        d.pose(fonce, secteur(x, y, 0, a, 0.15, 1.35, b / a));
        d.pose(clair, secteur(x, y, 0, a, 1.35, 2.4, b / a));
        d.pose(fonce, secteur(x, y, 0, a, 2.4, 3.4, b / a));
      };
      nenuphar(110, 818, 96, 34, 'Olivier', 'Cyprès'); nenuphar(470, 832, 112, 38, 'Olivier', 'Cyprès'); nenuphar(290, 840, 72, 26, 'Cyprès', 'Olivier');
      const lotus = (x: number, y: number, k: number) => d.a(x, y, { echelle: k }, () => {
        d.symetrie(0, () => { d.pose('Rose', feuille(0, 0, 48, 24, -0.29)); d.pose('Corail', feuille(0, 0, 54, 24, -0.79)); });
        d.pose('Lune', feuille(0, 0, 60, 26, -Math.PI / 2));
        d.symetrie(0, () => d.pose('Pêche', feuille(0, 2, 42, 22, -1.09)));
        d.pose('Corail', ovale(0, -6, 10, 8));
      });
      lotus(104, 812, 1); lotus(462, 824, 1.15);
      // Roseaux
      const roseau = (x: number, haut: number, dx: number, c: string) => d.pose(c, ruban([x, 900, 11], [x + dx * 0.35, (900 + haut) / 2, 10], [x + dx, haut, 1]));
      roseau(10, 640, 18, 'Cyprès'); roseau(36, 690, -14, 'Olivier'); roseau(2, 730, 46, 'Olivier');
      roseau(592, 650, -20, 'Cyprès'); roseau(566, 700, 22, 'Olivier'); roseau(604, 740, -52, 'Olivier');
      d.pose('Écorce', ovale(28, 654, 9.5, 33, 0.06), ovale(573, 664, 9.5, 32, -0.06));
      // Traits du visage et des pattes
      const x = 165;
      d.symetrie(x, () => {
        d.trait([114, 604, 1.5], [121, 612, 3.6], [128, 614, 4], [135, 612, 3.6], [142, 604, 1.5]);
        d.trait([165, 654, 2.6], [156, 663, 2.4], [145, 657, 1]);
        d.trait([122, 644, 2], [76, 634, 0.6]); d.trait([122, 652, 2], [78, 657, 0.6]);
      });
      d.trait([165, 645, 2.6], [165, 654, 2.6]);
      for (const l of [[298, 708, 309, 703], [297, 699, 309, 697], [360, 710, 349, 705], [361, 701, 349, 698]]) d.trait([l[0], l[1], 2.2], [l[2], l[3], 1]);
    });
  },
} satisfies Modele;
