import { courbe, feuille, ovale, plaque, poly, rect, ruban, sous } from '../crayon';
import { etoiles, nuage, plans, rameau } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Nuit',
  couleurs: {
    Nuit: '#27325c', Crépuscule: '#5a5a96', Mauve: '#a184b8', Aurore: '#e79a92', Pêche: '#f6c99b', Lune: '#fdf1cb',
    Ambre: '#eaa63c', Terre: '#8b5a40', Écorce: '#57393a', Plume: '#b98f6b', Duvet: '#d4bb9c', Marbre: '#cfc9cf',
    Ardoise: '#83829b', Olivier: '#8ca35c', Feuillage: '#4c7355', Sapin: '#28484a', Olive: '#5e3f63',
  },
  dessiner(d) {
    d.pose('Crépuscule', sous([[-20, 190], [180, 220], [380, 170], [560, 210], [740, 170]]));
    d.pose('Mauve', sous([[-20, 370], [200, 340], [420, 390], [740, 340]]));
    d.pose('Aurore', sous([[-20, 520], [200, 550], [440, 500], [740, 540]]));
    d.pose('Pêche', sous([[-20, 640], [240, 620], [480, 650], [740, 620]]));
    // Lune
    d.pose('Mauve', ovale(520, 220, 178)); d.pose('Aurore', ovale(520, 220, 146)); d.pose('Lune', ovale(520, 220, 116));
    d.pose('Pêche', ovale(568, 170, 23, 18, 0.3), ovale(590, 238, 16, 13), ovale(540, 290, 19, 13), ovale(526, 128, 12, 9));
    etoiles(d, 'Lune', [60, 70, 20], [160, 130, 16], [240, 50, 17], [340, 90, 15], [54, 230, 16], [120, 300, 15], [676, 40, 16], [690, 400, 15], [420, 36, 15]);
    nuage(d, 500, 760, 470, [36, 60, 40], 'Pêche', 'Mauve', 14); nuage(d, -50, 170, 440, [40, 56, 34], 'Aurore', 'Crépuscule', 14);
    // Acropole
    plans(d, ['Ardoise', [-20, 720], [120, 690], [260, 730], [420, 690], [560, 660], [740, 676]]);
    d.a(566, 668, { echelle: 1 }, () => {
      d.pose('Marbre', rect(-134, -14, 268, 16), rect(-120, -28, 240, 15));
      for (let i = 0; i < 6; i++) { d.pose('Marbre', rect(-114 + i * 41, -118, 15, 90)); d.pose('Crépuscule', rect(-99 + i * 41, -118, 26, 90)); }
      d.pose('Ardoise', rect(99, -118, 22, 90));
      d.pose('Marbre', rect(-124, -134, 248, 17)); d.pose('Aurore', rect(-124, -148, 248, 14)); d.pose('Marbre', poly([-134, -148], [0, -204], [134, -148])); d.pose('Mauve', poly([-88, -154], [0, -190], [88, -154])); d.pose('Ambre', ovale(0, -168, 9));
    });
    plans(d, ['Feuillage', [-20, 790], [140, 742], [300, 770], [480, 720], [620, 706], [740, 720]], ['Sapin', [-20, 880], [160, 840], [360, 880], [560, 820], [740, 800]]);
    for (const [x, b, h] of [[446, 742, 118], [414, 760, 92], [684, 722, 130], [64, 800, 130], [104, 806, 96]]) {
      d.pose('Sapin', courbe([x, b - h, 1], [x + 14, b - h * 0.5], [x + 18, b - h * 0.16], [x + 8, b], [x - 8, b], [x - 18, b - h * 0.16], [x - 14, b - h * 0.5])); d.pose('Feuillage', courbe([x, b - h, 1], [x + 1, b - h * 0.4], [x - 2, b], [x - 10, b - 2], [x - 18, b - h * 0.16], [x - 14, b - h * 0.5]));
    }
    // Branche d'olivier
    const branche = ruban([-30, 900, 92], [120, 868, 74], [300, 858, 62], [480, 850, 50], [640, 800, 34], [750, 770, 24]);
    d.volume(branche, 'Terre', 'Écorce', 3, -22, 'Plume', 0.6);
    d.pose('Écorce', ruban([20, 880, 1], [90, 866, 14], [150, 862, 1]), ovale(70, 902, 17, 12));
    const feuilles: [string, string] = ['Olivier', 'Feuillage'];
    rameau(d, [[560, 836, 15], [620, 890, 13], [650, 970, 9]], 4, 92, 34, feuilles, 'Terre', 0.7); rameau(d, [[130, 890, 15], [170, 950, 12], [260, 1000, 8]], 4, 88, 34, feuilles, 'Terre', 0.8);
    rameau(d, [[50, 850, 15], [70, 760, 12], [50, 660, 8]], 4, 86, 32, feuilles, 'Terre', 0.75); rameau(d, [[640, 806, 14], [690, 740, 10], [700, 690, 7]], 2, 72, 28, feuilles, 'Terre', 0.8);
    rameau(d, [[400, 870, 13], [420, 930, 11], [400, 1000, 8]], 4, 80, 31, feuilles, 'Terre', 0.8);
    for (const [x, y] of [[600, 930], [682, 912], [196, 916], [130, 968], [96, 720], [24, 746], [452, 936], [372, 962], [654, 760]]) { d.pose('Olive', ovale(x, y, 16, 20, 0.2)); d.pose('Mauve', ovale(x - 4, y - 7, 6.5)); }

    // Chouette : queue, corps, ailes
    const X = 280;
    d.symetrie(X, () => { d.pose('Écorce', feuille(X - 34, 780, 170, 50, Math.PI / 2 + 0.14)); d.pose('Terre', feuille(X - 12, 780, 180, 50, Math.PI / 2 + 0.02)); });
    const corps = courbe([X, 300], [X + 130, 380], [X + 166, 540], [X + 140, 720], [X + 70, 826], [X, 842], [X - 70, 826], [X - 140, 720], [X - 166, 540], [X - 130, 380]);
    d.pose('Duvet', corps);
    // Plumes du ventre, en écailles
    d.dans(corps, () => {
      for (let r = 7; r >= 0; r--) for (let i = -3; i <= 3; i++) {
        const x = X + i * 50 + (r % 2) * 25, y = 520 + r * 40, c = (r + i + 8) % 3;
        const f = courbe([x - 25, y - 14, 1], [x + 25, y - 14, 1], [x + 24, y + 14], [x, y + 40], [x - 24, y + 14]);
        d.pose(c === 0 ? 'Plume' : c === 1 ? 'Duvet' : 'Lune', f);
      }
    });
    d.symetrie(X, () => {
      // Aile
      for (const [y, l, c] of [[640, 210, 'Écorce'], [610, 200, 'Terre'], [580, 190, 'Plume']] as const) d.pose(c, feuille(X - 140 + (640 - y) * 0.3, y - 20, l, 62, Math.PI / 2 + 0.05 - (640 - y) * 0.003));
      const aile = courbe([X - 104, 420], [X - 160, 460], [X - 192, 580], [X - 178, 690], [X - 140, 740, 1], [X - 108, 660], [X - 92, 540]);
      d.volume(aile, 'Terre', 'Écorce', 13, 3);
      d.dans(aile, () => { for (let r = 0; r < 5; r++) for (let i = 0; i < 3; i++) d.pose((r + i) % 2 ? 'Plume' : 'Pêche', courbe([X - 172 + i * 31 + (r % 2) * 9, 480 + r * 42, 1], [X - 146 + i * 31 + (r % 2) * 9, 480 + r * 42, 1], [X - 150 + i * 31 + (r % 2) * 9, 500 + r * 42], [X - 160 + i * 31 + (r % 2) * 9, 512 + r * 42], [X - 170 + i * 31 + (r % 2) * 9, 500 + r * 42])); });
    });
    // Tête
    d.symetrie(X, () => d.volume(courbe([X - 60, 300, 1], [X - 116, 268], [X - 152, 214, 1], [X - 152, 300], [X - 130, 370, 1]), 'Terre', 'Écorce', 10, 4));
    const tete = courbe([X, 274], [X + 96, 286], [X + 156, 350], [X + 152, 440], [X + 96, 506], [X, 524], [X - 96, 506], [X - 152, 440], [X - 156, 350], [X - 96, 286]);
    d.pose('Terre', tete);
    d.dans(tete, () => { for (const [x, y] of [[-40, 296], [40, 296], [-78, 316], [78, 316], [0, 312]]) d.pose('Pêche', ovale(X + x, y, 9, 7.5)); });
    d.symetrie(X, () => {
      const disque = courbe([X - 4, 370], [X - 40, 322], [X - 100, 326], [X - 138, 384], [X - 118, 454], [X - 60, 486], [X - 10, 462]);
      d.pose('Plume', disque);
      for (let i = 0; i < 9; i++) { const a = 1.0 + i * 0.52; d.pose(i % 2 ? 'Lune' : 'Duvet', feuille(X - 70 + Math.cos(a) * 34, 402 + Math.sin(a) * 34, 42, 26, a)); }
      d.pose('Écorce', ovale(X - 70, 402, 46)); d.pose('Ambre', ovale(X - 70, 402, 37)); d.encre(ovale(X - 68, 402, 19)); d.pose('Pêche', secteurOeil(X - 70, 402));
      d.pose('Lune', ruban([X - 8, 384, 14], [X - 44, 334, 22], [X - 104, 312, 20], [X - 146, 322, 2]));
    });
    d.pose('Ambre', courbe([X, 402, 1], [X + 19, 428], [X + 11, 458], [X, 478, 1], [X - 11, 458], [X - 19, 428])); d.pose('Terre', courbe([X, 402, 1], [X + 19, 428], [X + 11, 458], [X, 478, 1], [X + 3, 440]));
    // Couronne d'olivier
    d.symetrie(X, () => { for (const [x, y, a] of [[16, 270, -2.5], [52, 276, -2.7], [86, 292, -2.95]]) { d.pose('Olivier', feuille(X - x, y, 54, 23, a)); d.pose('Feuillage', feuille(X - x, y + 4, 50, 22, a - 0.75)); } });
    d.pose('Olive', ovale(X, 264, 15, 17)); d.pose('Ambre', ovale(X - 24, 276, 10), ovale(X + 24, 276, 10));
    // Médaillon et serres
    d.symetrie(X, () => { d.trait([X - 92, 510, 2], [X - 50, 556, 3.4], [X, 572, 3.4]); for (const x of [-64, -44, -24]) d.volume(ovale(X + x - 6, 842, 12.5, 21), 'Ambre', 'Terre', 4, 6); });
    d.pose('Ambre', ovale(X, 598, 31)); d.pose('Nuit', ovale(X, 598, 21)); d.pose('Lune', plaque(X - 6, 584, 12, 28, 5));
  },
} satisfies Modele;

/** Reflet en haut de l'iris. */
function secteurOeil(x: number, y: number) { return courbe([x - 30, y - 8], [x - 16, y - 28], [x + 8, y - 32], [x + 2, y - 21], [x - 14, y - 14], [x - 22, y - 2]); }
