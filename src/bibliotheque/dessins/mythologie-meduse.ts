import { courbe, etoile, feuille, ligne, ovale, poly, ruban, secteur, type Crayon, type Point } from '../crayon';
import { etoiles, rayons } from '../motifs';
import type { Modele } from '../types';

/** Un serpent : le corps, son ventre clair, des écailles et la tête au bout. */
function serpent(d: Crayon, pts: Point[], c: [string, string, string], langue: string, endormi = false) {
  d.pose(c[0], ruban(...pts));
  const decale: Point[] = ligne(pts).filter((_, i) => i % 5 === 0).map(([x, y], i, l) => {
    const [u, v] = l[Math.min(l.length - 1, i + 1)], [p, q] = l[Math.max(0, i - 1)], lg = Math.hypot(u - p, v - q) || 1;
    const k = (i / l.length) * (pts.length - 1), a = pts[Math.floor(k)][2] ?? 1, b = pts[Math.min(pts.length - 1, Math.floor(k) + 1)][2] ?? 1, w = a + (b - a) * (k % 1);
    return [x - ((v - q) / lg) * w * 0.3, y + ((u - p) / lg) * w * 0.3, w * 0.4];
  });
  d.pose(c[1], ruban(...decale));
  const n = pts.length, [x, y] = pts[n - 1], [u, v] = pts[n - 2], a = Math.atan2(y - v, x - u);
  d.a(x, y, { angle: a }, () => {
    if (langue) { d.trait([34, 0, 3], [50, 1, 2.6]); d.trait([50, 1, 2.6], [58, -6, 1]); d.trait([50, 1, 2.6], [58, 7, 1]); }
    const tete = courbe([-14, -14], [6, -21], [26, -13], [36, 0], [26, 13], [6, 21], [-14, 14]);
    d.pose(c[0], tete); d.pose(c[2], courbe([-8, 0], [4, -8], [18, 0], [4, 8]));
    for (const s of [-1, 1]) if (endormi) d.trait([10, s * 14, 1], [16, s * 11, 3], [22, s * 11, 1]); else d.encre(ovale(15, s * 11, 3.8));
  });
}

export default {
  fond: 'Égée',
  couleurs: {
    Égée: '#22405f', Lagune: '#3a7690', Écume: '#a6d2cd', Ivoire: '#f7ead0', Or: '#e6b04a', Bronze: '#a96a35',
    Corail: '#df765c', Grenade: '#a8324a', Vin: '#5d2946', Peau: '#eebf9f', Joue: '#de9484', Hâle: '#c07f68',
    Olive: '#9aab4e', Laurier: '#5f8a55', Cyprès: '#2c5a4c', Iris: '#8d7bb8', Lilas: '#cdb7dc',
  },
  dessiner(d) {
    // Soleil gravé derrière la tête, et frise grecque
    rayons(d, 360, 430, 0, 700, 32, ['Égée', 'Lagune'], 0.098);
    d.pose('Or', ovale(360, 430, 322)); d.pose('Égée', ovale(360, 430, 304)); d.pose('Corail', ovale(360, 430, 272)); 
    d.symetrie(360, () => { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + 0.17 + i * 0.35; d.pose('Ivoire', ovale(360 + Math.cos(a) * 288, 430 + Math.sin(a) * 288, 8)); } });
    etoiles(d, 'Ivoire', [50, 60, 20], [670, 60, 20], [40, 180, 15], [680, 180, 15], [150, 40, 15], [570, 40, 15]);

    const vert: [string, string, string] = ['Laurier', 'Olive', 'Cyprès'], sombre: [string, string, string] = ['Cyprès', 'Laurier', 'Olive'], mauve: [string, string, string] = ['Iris', 'Lilas', 'Vin'];
    // Serpents de derrière
    d.symetrie(360, (c) => {
      serpent(d, [[330, 330, 40], [270, 210, 40], [300, 130, 34], [240, 90, 28], [190, 128, 24]], sombre, 'x');
      serpent(d, [[270, 380, 40], [150, 350, 40], [110, 260, 34], [160, 200, 28], [218, 226, 24]], mauve, c > 0 ? 'x' : '', c < 0);
      serpent(d, [[240, 480, 40], [120, 470, 38], [60, 400, 32], [84, 330, 26], [52, 280, 22]], sombre, 'x');
      serpent(d, [[244, 560, 42], [150, 580, 40], [80, 530, 34], [32, 560, 28], [50, 620, 24]], vert, 'x');
      serpent(d, [[262, 640, 42], [170, 690, 40], [110, 650, 34], [64, 700, 28], [104, 752, 24]], mauve, 'x');
    });
    // Cou et épaules
    const epaules = courbe([300, 690, 1], [420, 690, 1], [428, 800], [520, 850], [660, 890], [740, 1050, 1], [-20, 1050, 1], [60, 890], [200, 850], [292, 800]);
    d.pose('Peau', epaules);
    d.dans(epaules, () => { d.pose('Hâle', courbe([280, 660, 1], [440, 660, 1], [440, 760], [400, 806], [360, 826], [320, 806], [280, 760])); });
    // Robe
    d.symetrie(360, () => {
      d.pose('Ivoire', courbe([360, 1050, 1], [360, 990, 1], [270, 940], [150, 870], [100, 878, 1], [20, 940], [-20, 1050, 1]));
      for (const [a, b, c] of [[300, 958, 330], [230, 918, 240], [160, 890, 150]]) d.pose('Écume', courbe([a, b, 1], [a - 10, b + 60], [c - 20, 1050, 1], [c - 62, 1050, 1], [a - 34, b + 40]));
      d.pose('Or', ovale(134, 884, 30)); d.pose('Grenade', ovale(134, 884, 18));
      // Collier
      for (let i = 0; i < 5; i++) { const t = i / 4.3; d.pose(i % 2 ? 'Or' : 'Lagune', feuille(276 + t * 72, 818 + Math.sin(t * 1.55) * 48, 46, 26, 2.0 - t * 0.42)); }
      d.pose('Bronze', ruban([262, 792, 14], [300, 842, 15], [360, 862, 15]));
    });
    d.pose('Corail', feuille(360, 866, 62, 36, Math.PI / 2)); d.pose('Or', ovale(360, 864, 17));
    // Visage
    const visage = courbe([360, 330], [440, 346], [482, 420], [480, 520], [450, 620], [402, 690], [360, 710], [318, 690], [270, 620], [240, 520], [238, 420], [280, 346]);
    d.pose('Peau', visage);
    d.dans(visage, () => {
      d.symetrie(360, () => { d.pose('Hâle', courbe([220, 400, 1], [256, 480], [276, 600], [330, 690], [360, 730, 1], [220, 730, 1])); });
      d.symetrie(360, () => { d.pose('Joue', ovale(292, 566, 28, 20, 0.3)); });
      d.pose('Ivoire', courbe([360, 440], [374, 500], [373, 556], [360, 570], [347, 556], [346, 500]));
      d.pose('Joue', courbe([326, 566], [344, 562], [360, 578], [376, 562], [394, 566], [380, 586], [360, 590], [340, 586]));
    });
    // Yeux
    d.symetrie(360, () => {
      d.pose('Lilas', courbe([258, 500, 1], [280, 466], [316, 464], [342, 500, 1], [310, 486], [284, 486]));
      d.pose('Ivoire', courbe([262, 506, 1], [288, 482], [316, 484], [340, 512, 1], [314, 524], [286, 522]));
      d.pose('Or', ovale(302, 502, 18.5, 20)); d.encre(ovale(302, 503, 4.6, 15));
      d.trait([244, 492, 1], [264, 502, 4], [288, 481, 6.5], [316, 482, 7], [344, 512, 1.5]); d.trait([268, 510, 1], [288, 524, 2.6], [316, 525, 2.6], [338, 514, 1]);
      d.trait([244, 460, 1], [276, 434, 9], [312, 436, 8], [338, 454, 2]);
      d.trait([347, 580, 3.4], [341, 576, 1.4]);
    });
    // Bouche
    d.pose('Grenade', courbe([314, 630, 1], [342, 614], [360, 620], [378, 614], [406, 630, 1], [360, 636])); d.pose('Corail', courbe([314, 630, 1], [360, 636], [406, 630, 1], [382, 656], [360, 660], [338, 656]));
    d.trait([306, 626, 1.5], [332, 634, 3], [360, 632, 3], [388, 634, 3], [414, 626, 1.5]);
    // Serpents de devant, enroulés sur le front
    d.symetrie(360, (c) => {
      serpent(d, [[250, 440, 24], [232, 540, 40], [244, 640, 38], [206, 720, 32], [236, 786, 26]], vert, 'x');
      serpent(d, [[226, 470, 40], [206, 380, 46], [262, 316, 42], [226, 250, 34], [262, 196, 26]], vert, 'x', c < 0);
      serpent(d, [[244, 440, 30], [268, 372, 46], [332, 324, 44], [334, 246, 36], [306, 190, 28]], mauve, 'x');
    });
    // Diadème
    d.symetrie(360, () => { d.pose('Or', courbe([362, 346, 1], [362, 382, 1], [310, 388], [258, 420], [240, 458, 1], [234, 430], [262, 384], [310, 352])); d.pose('Grenade', ovale(306, 371, 8.5)); d.pose('Ivoire', ovale(276, 391, 7.5)); });
    d.pose('Or', poly([360, 278], [394, 344], [380, 396], [340, 396], [326, 344])); d.pose('Lagune', courbe([360, 304, 1], [378, 346], [360, 378], [342, 346])); d.pose('Écume', etoile(360, 346, 15, 4, 0.55));
    // Boucles d'oreilles
    d.symetrie(360, () => { d.pose('Or', ovale(252, 606, 15)); d.pose('Grenade', feuille(252, 618, 46, 26, Math.PI / 2)); });
    d.symetrie(360, () => { d.pose('Bronze', secteur(0, 1024, 0, 118, -Math.PI / 2, 0)); d.pose('Or', secteur(0, 1024, 0, 96, -Math.PI / 2, 0)); d.pose('Vin', secteur(0, 1024, 0, 66, -Math.PI / 2, 0)); d.pose('Or', etoile(24, 1000, 20, 8, 0.6)); });
  },
} satisfies Modele;
