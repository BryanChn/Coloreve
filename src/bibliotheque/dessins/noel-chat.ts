import { courbe, etoile, feuille, ligne, ovale, plaque, poly, rect, ruban, type Point } from '../crayon';
import type { Modele } from '../types';

export default {
  fond: 'Forêt',
  couleurs: {
    Forêt: '#1f4a45', Sapin: '#37705a', Mousse: '#7fa86a', Nuit: '#2b2a45', Encre: '#514f74', Ardoise: '#8784a6', Neige: '#f6f0e6', Perle: '#d3cdd6',
    Rose: '#eba7a0', Houx: '#c03a45', Bordeaux: '#73213a', Or: '#e9ae45', Lueur: '#fce6a2', Cuivre: '#b7703f', Givre: '#a5d0d8', Lagon: '#478fa3', Orange: '#e58146',
  },
  dessiner(d) {
    // Branches de sapin en fond, avec boules
    const branche = (x: number, y: number, l: number, a: number) => { const n = Math.floor(l / 34); for (let k = n; k >= 0; k--) { const u = k * 34, px = x + Math.cos(a) * u, py = y + Math.sin(a) * u; d.pose(k % 2 ? 'Sapin' : 'Mousse', feuille(px, py, 84, 26, a - 0.62)); d.pose(k % 2 ? 'Mousse' : 'Sapin', feuille(px, py, 84, 26, a + 0.62)); } };
    d.symetrie(360, () => { branche(-20, 40, 300, 0.12); branche(-20, 190, 200, 0.25); branche(-20, 340, 150, 0.1); branche(-20, 500, 120, 0.2); branche(120, -30, 190, 0.8); });
    const boule = (x: number, y: number, r: number, c: string, o: string, m: string) => { d.trait([x, y - r - 40, 1.6], [x, y - r - 8, 2.4]); d.pose('Cuivre', plaque(x - 11, y - r - 13, 22, 18, 4)); const f = ovale(x, y, r); d.volume(f, c, o, r * 0.2, r * 0.2); d.dans(ovale(x, y, r * 0.94), () => d.pose(m, ruban([x - r, y - 4, r * 0.4], [x, y + 8, r * 0.44], [x + r, y - 4, r * 0.4]))); d.pose(c, etoile(x, y + 6, r * 0.24, 4, 0.6)); d.pose('Neige', ovale(x - r * 0.42, y - r * 0.55, r * 0.17, r * 0.12, -0.6)); };
    boule(86, 160, 46, 'Houx', 'Bordeaux', 'Or'); boule(634, 170, 46, 'Lagon', 'Nuit', 'Givre'); boule(60, 420, 40, 'Or', 'Cuivre', 'Houx'); boule(664, 430, 40, 'Orange', 'Bordeaux', 'Lueur'); boule(360, 78, 40, 'Or', 'Cuivre', 'Neige');
    // Cadeau géant : intérieur et rabats
    d.pose('Bordeaux', poly([120, 700], [600, 700], [640, 640], [80, 640]));
    // Corps du chat
    d.volume(courbe([360, 420], [470, 470], [520, 600], [520, 780], [200, 780], [200, 600], [250, 470]), 'Nuit', 'Encre', -14, 0); d.pose('Neige', courbe([360, 520], [424, 560], [420, 680], [360, 760], [300, 680], [296, 560]));
    // Oreilles, tête
    d.symetrie(360, () => { d.volume(courbe([210, 380, 1], [186, 290], [196, 190, 1], [270, 232], [326, 290, 1]), 'Nuit', 'Encre', -10, 3); d.pose('Rose', courbe([226, 330, 1], [212, 276], [218, 226, 1], [260, 256], [290, 288, 1])); });
    const tete = courbe([360, 254], [456, 268], [530, 336], [544, 430], [504, 512], [430, 556], [360, 566], [290, 556], [216, 512], [176, 430], [190, 336], [264, 268]); d.volume(tete, 'Nuit', 'Encre', 0, 12);
    d.dans(tete, () => d.pose('Neige', courbe([360, 330, 1], [378, 400], [430, 440], [466, 500], [410, 580], [310, 580], [254, 500], [290, 440], [342, 400])));
    d.symetrie(360, () => { d.pose('Ardoise', ruban([190, 420, 1], [206, 372, 13], [246, 330, 1])); 
      d.pose('Lueur', courbe([232, 424, 1], [254, 386], [294, 386], [320, 436, 1], [290, 456], [252, 450])); d.pose('Or', ovale(277, 420, 27, 29)); d.pose('Lueur', ovale(266, 406, 7.5)); d.encre(ovale(278, 420, 13, 23)); d.trait([222, 420, 1], [252, 384, 6], [296, 384, 6.5], [326, 440, 1.6]); d.trait([236, 430, 1], [256, 453, 3], [292, 458, 3], [320, 438, 1]);
      d.pose('Rose', ovale(262, 496, 19, 12)); d.trait([360, 494, 3.4], [340, 512, 3.8], [310, 500, 1.2]); d.trait([292, 484, 2.6], [178, 462, 0.8]); d.trait([290, 496, 2.6], [172, 498, 0.8]); d.trait([294, 508, 2.6], [186, 534, 0.8]); });
    d.pose('Rose', courbe([334, 462, 1], [360, 456], [386, 462, 1], [372, 484], [360, 490], [348, 484])); d.trait([360, 488, 3.4], [360, 497, 3.4]);
    // Bonnet
    const bonnet = courbe([258, 292, 1], [290, 200], [370, 138], [470, 150], [560, 220], [588, 300, 1], [530, 262], [470, 244], [462, 296, 1], [360, 270]); d.volume(bonnet, 'Houx', 'Bordeaux', 6, 14, 'Orange', 0.5); d.volume(ovale(592, 318, 34), 'Neige', 'Perle', 7, 8);
    d.volume(courbe([242, 300], [262, 266], [360, 244], [458, 266], [480, 302], [460, 324], [360, 300], [262, 324]), 'Neige', 'Perle', 0, 14);
    // Écharpe étoilée
    d.volume(courbe([244, 540, 1], [360, 580], [476, 540, 1], [490, 590], [360, 640], [230, 590]), 'Houx', 'Bordeaux', 0, 14); for (const [x, y] of [[272, 574], [316, 592], [404, 592], [448, 574]]) d.pose('Neige', etoile(x, y, 15, 4, 0.5)); d.pose('Or', ovale(360, 626, 26)); d.pose('Bordeaux', plaque(346, 626, 28, 13, 5));
    // Cadeau
    const boite = rect(110, 700, 500, 290); d.volume(boite, 'Lagon', 'Nuit', 30, 0); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const x = 152 + i * 78 + (r % 2) * 34, y = 780 + r * 58; if (x < 575) d.pose((i + r) % 2 ? 'Givre' : 'Neige', etoile(x, y, 22, 6, 0.5)); }
    d.pose('Houx', rect(326, 700, 68, 290)); d.pose('Orange', rect(338, 700, 14, 290)); d.volume(plaque(84, 682, 552, 56, 8), 'Givre', 'Lagon', 0, 13); d.pose('Houx', rect(326, 682, 68, 56));
    d.symetrie(360, () => { d.volume(courbe([360, 716, 1], [300, 664], [226, 668], [212, 714], [246, 752], [312, 748]), 'Houx', 'Bordeaux', 0, 12); d.pose('Bordeaux', courbe([336, 716, 1], [294, 692], [250, 698], [250, 722], [294, 730])); d.volume(courbe([352, 726, 1], [318, 780], [268, 830, 1], [306, 836], [318, 872, 1], [352, 810], [368, 740, 1]), 'Houx', 'Bordeaux', 8, 0); }); d.volume(ovale(360, 720, 30, 27), 'Houx', 'Bordeaux', 5, 8, 'Orange', 0.8);
    // Pattes posées sur le bord
    d.symetrie(360, () => { d.volume(courbe([166, 690], [166, 640], [196, 622], [228, 640], [230, 690], [218, 714], [178, 714]), 'Neige', 'Perle', -7, 6); d.trait([188, 716, 3.4], [188, 694, 1]); d.trait([208, 716, 3.4], [208, 694, 1]); });
    // Guirlande lumineuse
    const fil: Point[] = [[-20, 640, 5], [90, 610, 5], [170, 560, 5], [250, 660, 5], [470, 664, 5], [550, 566, 5], [640, 614, 5], [740, 590, 5]]; d.trait(...fil); const pts = ligne(fil);
    [3, 9, 15, 21, 48, 54, 60, 66].forEach((i, k) => { const [x, y] = pts[i], c = ['Or', 'Houx', 'Givre', 'Orange'][k % 4]; d.pose('Forêt', plaque(x - 9, y - 4, 18, 18, 3)); d.pose(c, courbe([x - 11, y + 13, 1], [x + 11, y + 13, 1], [x + 14, y + 32], [x, y + 54, 1], [x - 14, y + 32])); });
    // Sol : neige, petits cadeaux, houx
    d.pose('Neige', courbe([-20, 960, 1], [90, 944], [220, 976], [360, 964], [500, 978], [640, 944], [740, 960, 1], [740, 1040, 1], [-20, 1040, 1])); d.pose('Perle', ruban([40, 1004, 1], [180, 1010, 15], [320, 1002, 1]), ruban([420, 1008, 1], [560, 1000, 15], [690, 1008, 1]));
    const petit = (x: number, y: number, l: number, h: number, c: string, o: string, r: string) => { d.volume(rect(x, y - h, l, h), c, o, l * 0.18, 0); d.pose(r, rect(x + l / 2 - 9, y - h, 18, h)); d.pose(r, feuille(x + l / 2, y - h, 42, 28, -0.6), feuille(x + l / 2, y - h, 42, 28, Math.PI + 0.6)); d.pose(o, ovale(x + l / 2, y - h, 9)); };
    petit(14, 980, 88, 92, 'Orange', 'Bordeaux', 'Lueur'); petit(622, 984, 84, 74, 'Or', 'Cuivre', 'Houx');
    d.symetrie(360, () => { d.pose('Sapin', feuille(150, 996, 74, 36, -2.6), feuille(150, 996, 74, 36, -0.4)); d.pose('Mousse', feuille(150, 996, 60, 30, -1.5)); d.pose('Houx', ovale(140, 996, 13), ovale(162, 998, 13), ovale(151, 980, 12)); });
  },
} satisfies Modele;
