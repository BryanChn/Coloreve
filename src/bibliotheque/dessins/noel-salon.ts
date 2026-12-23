import { courbe, etoile, feuille, ovale, plaque, poly, rect, ruban, sous } from '../crayon';
import { bougie, etoiles } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Mur',
  couleurs: {
    Nuit: '#26325c', Mur: '#4f4468', Lilas: '#7f6f9c', Neige: '#f3efe9', Givre: '#b9d3dc', Or: '#eab44a', Lueur: '#fbe5a6',
    Braise: '#e07a3c', Houx: '#b32f42', Bordeaux: '#6b2138', Rose: '#e59b98', Brique: '#a35c4a', Suie: '#3a2932', Bois: '#7a4c3a',
    Miel: '#c48e5c', Sapin: '#2b5a4b', Aiguille: '#4c8460', Mousse: '#8cab6b',
  },
  dessiner(d) {
    // Papier peint, fenêtre et neige dehors
    for (let r = 0; r < 6; r++) for (let i = 0; i < 6; i++) d.pose('Lilas', etoile(60 + i * 130 + (r % 2) * 60, 40 + r * 110, 17, 4, 0.5));
    d.pose('Bois', plaque(24, 40, 250, 330, 14)); const vitre = rect(48, 64, 202, 282); d.pose('Nuit', vitre);
    d.dans(vitre, () => {
      d.pose('Lueur', ovale(110, 126, 34)); etoiles(d, 'Neige', [190, 100, 16], [226, 170, 15], [70, 196, 15], [176, 160, 15]);
      d.pose('Givre', sous([[40, 280], [110, 250], [180, 274], [260, 246]])); for (const [x, h] of [[90, 80], [206, 96]]) { d.pose('Sapin', poly([x, 300 - h], [x + 26, 306], [x - 26, 306])); d.pose('Neige', poly([x, 300 - h], [x + 11, 330 - h], [x, 325 - h], [x - 11, 330 - h])); }
      d.pose('Neige', sous([[40, 316], [120, 296], [200, 312], [260, 298]]));
    });
    d.pose('Bois', rect(142, 60, 15, 290), rect(44, 200, 210, 15)); d.pose('Neige', courbe([44, 352, 1], [80, 334], [120, 344], [170, 332], [254, 352, 1])); d.pose('Miel', plaque(14, 350, 270, 24, 8));
    // Plancher et tapis
    d.pose('Bois', rect(-10, 790, 740, 250)); for (const y of [832, 890, 960]) d.pose('Miel', ruban([-10, y, 13], [360, y + 3, 14], [730, y, 13]));
    d.pose('Bordeaux', ovale(330, 930, 330, 96)); d.pose('Houx', ovale(330, 928, 294, 78)); d.pose('Rose', ovale(330, 926, 250, 60)); d.pose('Houx', ovale(330, 926, 222, 46));
    // Cheminée
    d.volume(rect(20, 480, 360, 350), 'Brique', 'Bordeaux', 22, 0);
    for (let r = 0; r < 8; r++) for (let i = 0; i < 4; i++) { const x = 26 + i * 90 + (r % 2) * 42, y = 486 + r * 42; if (x < 330) d.pose((r * 3 + i) % 3 ? 'Miel' : 'Houx', plaque(x, y, 62, 28, 5)); }
    const foyer = courbe([84, 830, 1], [84, 660], [120, 602], [200, 584], [280, 602], [316, 660], [316, 830, 1]); d.pose('Bois', courbe([62, 830, 1], [62, 650], [106, 582], [200, 560], [294, 582], [338, 650], [338, 830, 1])); d.pose('Suie', foyer);
    d.dans(foyer, () => {
      d.pose('Bordeaux', ovale(200, 800, 110, 160)); d.pose('Braise', courbe([128, 800], [124, 730], [150, 690, 1], [164, 730], [196, 640, 1], [226, 716], [250, 680, 1], [276, 740], [268, 800]));
      d.pose('Or', courbe([150, 800], [152, 750], [170, 760], [198, 684, 1], [220, 750], [244, 730, 1], [250, 800])); d.pose('Lueur', courbe([176, 802], [178, 776], [200, 730, 1], [220, 776], [222, 802]));
    });
    d.volume(ruban([110, 806, 32], [290, 800, 32]), 'Bois', 'Suie', 0, 9); d.pose('Miel', ovale(292, 800, 13, 16)); d.pose('Bordeaux', rect(10, 822, 380, 26));
    d.pose('Miel', plaque(0, 452, 400, 34, 6)); d.pose('Bois', plaque(12, 484, 376, 16, 4));
    // Guirlande et chaussettes
    for (let i = 0; i < 12; i++) { const x = 14 + i * 34, y = 474 + Math.sin((i / 11) * Math.PI * 2) ** 2 * 24; d.pose(i % 2 ? 'Aiguille' : 'Sapin', feuille(x, y, 52, 26, 0.35 + (i % 2) * 0.3)); d.pose(i % 2 ? 'Mousse' : 'Aiguille', feuille(x + 10, y + 4, 40, 22, 1.4)); }
    for (let i = 0; i < 6; i++) d.pose(i % 2 ? 'Or' : 'Houx', ovale(40 + i * 66, 494, 11));
    const chaussette = (x: number, c: string, o: string, m: string) => d.a(x, 520, {}, () => { const f = courbe([-21, 0, 1], [21, 0, 1], [21, 50], [42, 74], [38, 98], [10, 102], [-16, 90], [-22, 60]); d.volume(f, c, o, 7, 5); d.dans(f, () => d.pose(m, rect(-40, 34, 80, 15), ovale(38, 94, 17))); d.pose('Neige', plaque(-27, -12, 54, 22, 8)); });
    chaussette(50, 'Houx', 'Bordeaux', 'Neige'); chaussette(348, 'Aiguille', 'Sapin', 'Lueur');
    // Sur la cheminée
    bougie(d, 46, 454, 46, 24, { cire: 'Neige', ombre: 'Rose', halo: 'Lilas', flamme: 'Or', coeur: 'Lueur' }); bougie(d, 92, 454, 30, 24, { cire: 'Houx', ombre: 'Bordeaux', flamme: 'Or', coeur: 'Lueur' });
    d.a(306, 372, {}, () => { d.volume(ovale(0, 34, 46, 46), 'Miel', 'Bois', 7, 6); d.pose('Neige', ovale(0, 34, 33)); d.pose('Bois', poly([-40, 82], [40, 82], [32, 66], [-32, 66])); d.trait([0, 36, 4], [0, 12, 1.5]); d.trait([0, 36, 4], [15, 26, 1.5]); });
    // Le sapin
    const X = 536;
    d.pose('Bois', rect(X - 22, 800, 44, 70)); d.volume(poly([X - 62, 846], [X + 62, 846], [X + 46, 906], [X - 46, 906]), 'Houx', 'Bordeaux', 14, 0); d.pose('Or', plaque(X - 68, 838, 136, 18, 6));
    for (let e = 4; e >= 0; e--) {
      const y = 236 + e * 118, l = 74 + e * 30, h = 150;
      const f = courbe([X, y - 60, 1], [X + l * 0.45, y + 20], [X + l, y + h - 60, 1], [X + l * 0.62, y + h - 46], [X + l * 0.34, y + h - 26, 1], [X, y + h - 38], [X - l * 0.34, y + h - 26, 1], [X - l * 0.62, y + h - 46], [X - l, y + h - 60, 1], [X - l * 0.45, y + 20]);
      d.volume(f, e % 2 ? 'Aiguille' : 'Sapin', e % 2 ? 'Sapin' : 'Aiguille', 0, 16);
      d.dans(f, () => {
        for (let k = 0; k < 3 + e; k++) d.pose('Mousse', feuille(X - l * 0.6 + (k * l * 1.2) / (2 + e), y + 34 + (k % 2) * 16, 34, 16, 1.6 + (0.5 - k / (2 + e)) * 0.9));
        d.pose('Lueur', ruban([X - l, y + 42, 13], [X - l * 0.2, y + 78, 14], [X + l, y + 50, 13]));
      });
      for (let k = 0; k <= e + 1; k++) { const x = X + ((k + 0.5) / (e + 2) - 0.5) * l * 1.5, yy = y + h - 62 - Math.abs(k - (e + 1) / 2) * 6, c = ['Houx', 'Or', 'Givre', 'Rose', 'Braise'][(k * 2 + e) % 5]; d.volume(ovale(x, yy, 16), c, c === 'Houx' ? 'Bordeaux' : c === 'Givre' ? 'Lilas' : 'Brique', 4, 6); }
    }
    d.pose('Or', etoile(X, 164, 52, 5, 0.48)); d.pose('Lueur', etoile(X, 166, 27, 5, 0.55));
    // Cadeaux
    const cadeau = (x: number, y: number, l: number, h: number, c: string, o: string, r: string) => { d.volume(rect(x, y - h, l, h), c, o, l * 0.16, 0); d.pose(r, rect(x + l / 2 - 9, y - h, 18, h)); d.pose(c, plaque(x - 6, y - h - 6, l + 12, 22, 4)); d.pose(r, rect(x + l / 2 - 9, y - h - 6, 18, 22)); d.pose(r, feuille(x + l / 2, y - h - 4, 42, 28, -0.5), feuille(x + l / 2, y - h - 4, 42, 28, Math.PI + 0.5)); d.pose(o, ovale(x + l / 2, y - h - 5, 9)); };
    cadeau(420, 906, 92, 84, 'Givre', 'Lilas', 'Houx'); cadeau(596, 912, 104, 70, 'Rose', 'Brique', 'Neige'); cadeau(504, 962, 116, 74, 'Aiguille', 'Sapin', 'Or'); cadeau(628, 992, 84, 60, 'Or', 'Miel', 'Bordeaux');
    // Chat endormi sur le tapis
    d.volume(courbe([170, 930], [186, 880], [250, 856], [326, 864], [366, 906], [360, 950], [300, 970], [210, 966]), 'Lilas', 'Mur', 0, 13); for (const [x, a] of [[256, 1.4], [292, 1.6], [326, 1.9]]) d.pose('Mur', feuille(x, 858, 48, 18, a));
    d.volume(ruban([356, 926, 30], [330, 966, 30], [270, 976, 28], [214, 968, 20]), 'Lilas', 'Mur', 0, 9);
    d.symetrie(204, () => d.pose('Lilas', courbe([164, 902, 1], [160, 870], [168, 848, 1], [190, 866], [198, 884, 1]))); d.volume(courbe([204, 870], [244, 880], [256, 914], [238, 944], [204, 952], [170, 944], [152, 914], [164, 880]), 'Lilas', 'Mur', 0, 6); d.pose('Neige', ovale(204, 930, 25, 17)); d.pose('Rose', ovale(204, 920, 7.5, 6));
    d.symetrie(204, () => { d.trait([172, 906, 1], [182, 912, 3.6], [194, 906, 1]); d.trait([204, 926, 2.4], [196, 934, 2.4], [186, 930, 1]); });
  },
} satisfies Modele;
