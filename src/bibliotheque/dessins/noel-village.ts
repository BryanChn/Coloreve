import { courbe, etoile, ovale, plaque, poly, rect, ruban, sous } from '../crayon';
import { etoiles, nuage, plans } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Nuit',
  couleurs: {
    Nuit: '#222c59', Indigo: '#434d8a', Lavande: '#8b88bd', Glace: '#c0d3e6', Neige: '#f6f3ee', Lune: '#fcecb9', Lampe: '#f1b24c',
    Aurore: '#58a59f', Brique: '#bd5442', Houx: '#8a2a40', Ocre: '#cf9a5f', Rose: '#e3a3a0', Bois: '#6c4539', Suie: '#3b2c3a', Sapin: '#28534f', Aiguille: '#4e8568',
  },
  dessiner(d) {
    // Aurore, lune, étoiles
    d.pose('Indigo', courbe([-20, 180], [160, 80], [380, 150], [560, 60], [740, 90], [740, 260], [540, 240], [360, 320], [160, 260], [-20, 330]));
    d.pose('Aurore', courbe([-20, 230], [160, 140], [380, 206], [560, 116], [740, 146], [740, 200], [560, 180], [370, 262], [160, 204], [-20, 280]));
    d.pose('Lavande', ovale(500, 190, 136)); d.pose('Lune', ovale(500, 190, 108)); d.pose('Lampe', ovale(552, 130, 17, 13), ovale(446, 256, 18, 14), ovale(560, 220, 14, 11), ovale(430, 130, 12, 10));
    etoiles(d, 'Neige', [50, 50, 19], [150, 40, 15], [250, 70, 17], [340, 36, 15], [660, 40, 18], [690, 290, 15], [60, 150, 15], [40, 370, 15], [300, 370, 15], [220, 330, 15], [640, 350, 15]);
    // Traîneau devant la lune
    d.a(468, 206, { echelle: 1.05 }, () => {
      d.volume(courbe([10, -8, 1], [18, 24], [80, 26], [92, -22, 1], [70, -24], [58, -2], [34, 0]), 'Houx', 'Suie', 0, 10); d.trait([4, 38, 1], [30, 42, 4], [90, 40, 4], [106, 26, 1.6]); d.trait([30, 24, 3], [30, 40, 3]); d.trait([74, 24, 3], [74, 40, 3]);
      d.pose('Bois', courbe([50, -4], [46, -34], [68, -52], [88, -36], [86, -4])); d.pose('Brique', courbe([22, 0], [18, -26], [32, -40], [48, -26], [48, 0])); d.pose('Neige', ovale(30, -40, 11, 10)); d.pose('Brique', courbe([18, -46, 1], [28, -66], [48, -62, 1], [42, -46, 1]));
      for (const x of [-46, -108]) { d.pose('Bois', courbe([x - 26, -10], [x, -18], [x + 28, -12], [x + 28, 8], [x - 20, 8])); d.pose('Bois', courbe([x - 22, -4], [x - 36, -28], [x - 58, -26], [x - 52, -44], [x - 32, -48], [x - 10, -14])); d.trait([x - 34, -46, 3], [x - 30, -66, 2], [x - 38, -76, 1]); d.trait([x - 31, -60, 2], [x - 20, -72, 1]); for (const [a, b] of [[-18, -34], [-8, -14], [18, 34], [24, 42]]) d.trait([x + a, 4, 5], [x + b, 28, 2]); d.encre(ovale(x - 44, -36, 2)); }
      d.trait([-140, -20, 1.6], [-60, -12, 1.6], [16, -10, 1.6]);
    });
    nuage(d, -50, 130, 440, [30, 46, 26], 'Lavande', 'Indigo', 13); nuage(d, 600, 770, 440, [28, 44, 30], 'Lavande', 'Indigo', 13);
    // Montagnes et forêt
    plans(d, ['Lavande', [-20, 560], [80, 470], [170, 530], [290, 420], [400, 520], [520, 440], [620, 520], [740, 460]]);
    d.pose('Neige', courbe([290, 416, 1], [330, 462], [306, 456], [292, 480], [274, 456], [250, 462]), courbe([520, 436, 1], [558, 478], [534, 470], [518, 490], [502, 470], [484, 474]), courbe([80, 466, 1], [112, 500], [92, 492], [78, 508], [62, 490], [46, 498]));
    plans(d, ['Glace', [-20, 610], [160, 566], [360, 600], [560, 560], [740, 600]]);
    const sapin = (x: number, y: number, k: number) => d.a(x, y, { echelle: k }, () => {
      d.pose('Bois', rect(-9, -20, 18, 28));
      for (let e = 2; e >= 0; e--) { const t = -150 + e * 40, l = 34 + e * 14; const f = poly([0, t - 10], [l, t + 62], [-l, t + 62]); d.volume(f, 'Sapin', 'Aiguille', -11, 0); d.pose('Neige', courbe([0, t - 14, 1], [l * 0.5, t + 26], [l * 0.24, t + 22], [0, t + 34], [-l * 0.24, t + 22], [-l * 0.5, t + 26])); }
    });
    for (const [x, y, k] of [[30, 620, 0.72], [96, 610, 0.6], [640, 606, 0.66], [700, 620, 0.76]]) sapin(x, y, k);
    // Maisons
    const fenetre = (x: number, y: number, l: number, h: number, c = 'Lampe') => { d.pose('Bois', plaque(x - 6, y - 6, l + 12, h + 12, 4)); d.pose(c, rect(x, y, l, h)); d.trait([x + l / 2, y, 2.4], [x + l / 2, y + h, 2.4]); d.trait([x, y + h / 2, 2.4], [x + l, y + h / 2, 2.4]); d.pose('Neige', plaque(x - 10, y + h + 4, l + 20, 13, 5)); };
    const maison = (x: number, y: number, l: number, h: number, t: number, mur: string, ombre: string, toit: string) => {
      d.pose('Suie', rect(x + l * 0.68, y - h - t * 0.86, 28, t * 0.7)); d.pose('Neige', plaque(x + l * 0.68 - 6, y - h - t * 0.86 - 11, 40, 17, 7));
      d.volume(poly([x, y], [x, y - h], [x + l / 2, y - h - t], [x + l, y - h], [x + l, y]), mur, ombre, l * 0.14, 0);
      const s = 24; d.pose(toit, poly([x - s, y - h + 14], [x + l / 2, y - h - t - 28], [x + l + s, y - h + 14], [x + l + s - 26, y - h + 26], [x + l / 2, y - h - t + 14], [x - s + 26, y - h + 26]));
      d.pose('Neige', courbe([x - s - 6, y - h + 10, 1], [x + l / 2, y - h - t - 46, 1], [x + l + s + 6, y - h + 10, 1], [x + l * 0.86, y - h - t * 0.18], [x + l * 0.72, y - h - t * 0.4], [x + l / 2, y - h - t - 8, 1], [x + l * 0.28, y - h - t * 0.4], [x + l * 0.14, y - h - t * 0.18]));
    };
    // Chapelle
    d.volume(rect(318, 440, 86, 260), 'Glace', 'Lavande', 18, 0); d.pose('Houx', poly([361, 310], [418, 446], [304, 446])); d.pose('Brique', poly([361, 310], [350, 446], [304, 446])); d.pose('Neige', courbe([361, 304, 1], [388, 372], [374, 364], [361, 384], [348, 364], [334, 372])); d.pose('Lampe', etoile(361, 292, 25, 5, 0.5));
    d.pose('Suie', courbe([340, 520, 1], [340, 482], [361, 464], [382, 482], [382, 520, 1])); d.pose('Lampe', courbe([361, 484], [371, 494], [375, 514, 1], [347, 514, 1], [351, 494])); d.pose('Neige', ovale(361, 566, 25)); d.trait([361, 566, 3.4], [361, 550, 1.4]); d.trait([361, 566, 3.4], [372, 570, 1.4]);
    maison(166, 740, 136, 96, 92, 'Ocre', 'Bois', 'Houx'); fenetre(190, 664, 32, 36); fenetre(246, 664, 32, 36); d.pose('Lune', ovale(234, 606, 15));
    maison(422, 740, 140, 110, 86, 'Rose', 'Brique', 'Bois'); fenetre(446, 654, 34, 38); fenetre(504, 654, 34, 38); d.pose('Lune', ovale(492, 598, 15));
    // Place enneigée
    plans(d, ['Neige', [-20, 740], [160, 720], [360, 734], [560, 720], [740, 744]]);
    maison(14, 846, 160, 120, 104, 'Brique', 'Houx', 'Bois'); fenetre(38, 748, 34, 40); d.pose('Bois', courbe([104, 846, 1], [104, 776], [128, 756], [152, 776], [152, 846, 1])); d.pose('Aurore', courbe([113, 846, 1], [113, 780], [128, 766], [143, 780], [143, 846, 1])); d.pose('Aiguille', ovale(128, 792, 14)); d.pose('Lune', ovale(94, 690, 16));
    maison(552, 850, 158, 118, 104, 'Ocre', 'Bois', 'Aurore'); fenetre(650, 752, 34, 40); d.pose('Bois', courbe([574, 850, 1], [574, 780], [598, 760], [622, 780], [622, 850, 1])); d.pose('Houx', courbe([583, 850, 1], [583, 784], [598, 770], [613, 784], [613, 850, 1])); d.pose('Aiguille', ovale(598, 796, 14)); d.pose('Lune', ovale(632, 694, 16));
    // Grand sapin de la place
    d.a(362, 866, { echelle: 1.5 }, () => {
      d.pose('Bois', rect(-10, -20, 20, 28)); for (let e = 2; e >= 0; e--) { const t = -150 + e * 40, l = 38 + e * 15; d.volume(courbe([0, t - 14, 1], [l * 0.42, t + 26], [l, t + 60, 1], [0, t + 70], [-l, t + 60, 1], [-l * 0.42, t + 26]), 'Aiguille', 'Sapin', 6, 5); d.pose('Lune', ruban([-l * 0.62, t + 34, 9], [0, t + 48, 9.5], [l * 0.62, t + 34, 9])); for (let k = 0; k <= e + 1; k++) d.pose(['Brique', 'Lampe', 'Rose'][(k + e) % 3], ovale(((k + 0.5) / (e + 2) - 0.5) * l * 1.5, t + 60 - Math.abs(k - (e + 1) / 2) * 3, 7.5)); }
      d.pose('Lampe', etoile(0, -170, 21, 5, 0.5));
    });
    // Chemin, lampadaires, bonhomme de neige
    d.pose('Glace', courbe([310, 880, 1], [420, 880, 1], [460, 940], [560, 1040, 1], [170, 1040, 1], [270, 940])); for (const [x, y, a] of [[360, 902, 36], [330, 940, 34], [404, 946, 36], [300, 988, 42], [394, 996, 46]]) d.pose('Lavande', ovale(x, y, a, 13));
    for (const x of [214, 506]) { d.pose('Suie', rect(x - 6.5, 770, 13, 130), plaque(x - 16, 890, 32, 14, 5)); d.pose('Lampe', ovale(x, 742, 34)); d.pose('Lune', poly([x - 14, 724], [x + 14, 724], [x + 10, 764], [x - 10, 764])); d.pose('Suie', poly([x - 22, 726], [x, 700], [x + 22, 726])); d.pose('Suie', plaque(x - 14, 762, 28, 12, 4)); d.pose('Neige', courbe([x - 20, 716, 1], [x, 690], [x + 20, 716, 1], [x, 709])); }
    d.a(120, 940, {}, () => {
      d.volume(ovale(0, 30, 56, 50), 'Neige', 'Glace', 10, 12); d.volume(ovale(0, -36, 41, 38), 'Neige', 'Glace', 8, 9); d.volume(ovale(0, -92, 32, 30), 'Neige', 'Glace', 6, 7); d.trait([-38, -40, 5], [-66, -64, 3.4], [-84, -66, 1.4]); d.trait([-66, -64, 3], [-72, -82, 1.2]); d.trait([38, -40, 5], [66, -58, 3.4], [84, -56, 1.4]);
      d.pose('Brique', courbe([-34, -72], [0, -62], [34, -72], [36, -56], [0, -45], [-36, -56])); d.pose('Brique', courbe([12, -56, 1], [32, -60, 1], [38, -14, 1], [18, -10, 1])); d.pose('Suie', plaque(-25, -160, 50, 46, 4), plaque(-38, -124, 76, 15, 5)); d.pose('Houx', rect(-25, -140, 50, 14)); d.pose('Lampe', courbe([0, -98], [2, -86], [34, -84, 1])); d.encre(ovale(-11, -101, 3.6), ovale(12, -101, 3.6), ovale(0, -30, 4), ovale(0, -12, 4), ovale(0, 20, 4)); d.trait([-13, -80, 1], [0, -74, 2.6], [13, -80, 1]);
    });
    for (const [x, y, k] of [[622, 1000, 0.95], [694, 960, 0.8], [30, 1010, 0.62]]) sapin(x, y, k);
    d.pose('Glace', sous([[-20, 1010], [120, 1000], [200, 1040]]), sous([[540, 1040], [640, 1008], [740, 1000]]));
    for (const [x, y] of [[90, 260], [180, 400], [330, 260], [620, 90], [420, 410], [560, 400], [680, 190], [250, 200]]) d.pose('Neige', ovale(x, y, 7.5));
  },
} satisfies Modele;
