import { courbe, ovale, plaque, poly, ruban, sous } from '../crayon';
import { champignon, etoiles, fougere, herbe, plans } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Minuit',
  couleurs: {
    Minuit: '#1f2f52', Brume: '#3d5c86', Aube: '#7fa3b8', Lune: '#fbeec2', Braise: '#f0a04b', Cannelle: '#c4683c',
    Amanite: '#b5394a', Grenat: '#7a2440', Rosée: '#f3c9bd', Crème: '#e4d0ae', Noisette: '#b08e6a', Écorce: '#6a4a3e',
    Ébène: '#3f2c33', Mousse: '#7d9a4c', Sapin: '#3c6349', Sousbois: '#224239', Lavande: '#8f79ad',
  },
  dessiner(d) {
    // Ciel et lune entre les arbres
    d.pose('Brume', ovale(360, 210, 300, 260));
    d.pose('Aube', ovale(395, 170, 150));
    d.pose('Lune', ovale(395, 170, 92));
    d.croissant(ovale(395, 170, 92), 'Rosée', 14, 14);
    d.pose('Rosée', ovale(365, 145, 16, 12), ovale(400, 200, 13, 10), ovale(412, 128, 9));
    etoiles(d, 'Lune', [200, 80, 15], [250, 190, 12], [545, 70, 14], [560, 210, 12], [170, 250, 12], [292, 48, 11], [510, 300, 11]);
    // Arbres lointains
    for (const [x, l, c] of [[150, 34, 'Minuit'], [255, 26, 'Minuit'], [520, 30, 'Minuit'], [596, 40, 'Minuit']] as const) {
      d.pose(c, ruban([x - 8, -20, l * 0.8], [x + 6, 200, l * 0.75], [x, 420, l], [x - 6, 640, l * 1.7]));
    }
    d.pose('Minuit', ruban([150, 210, 14], [205, 150, 10], [235, 120, 1]), ruban([520, 250, 14], [478, 200, 10], [462, 160, 1]), ruban([596, 170, 16], [560, 130, 10], [530, 120, 1]));
    plans(d,
      ['Sousbois', [-20, 520], [90, 470], [200, 500], [330, 455], [470, 490], [600, 455], [740, 500]],
      ['Sapin', [-20, 610], [120, 575], [260, 590], [420, 565], [560, 585], [740, 560]],
      ['Mousse', [-20, 760], [130, 700], [330, 690], [540, 700], [740, 745]]);
    // Buissons
    for (const [x, y, r] of [[120, 590, 46], [180, 612, 34], [590, 585, 50], [540, 610, 34]]) { d.pose('Sousbois', ovale(x, y, r, r * 0.8)); d.croissant(ovale(x, y, r, r * 0.8), 'Sapin', -8, -12); }

    // Maison : pied
    const pied = courbe([262, 470, 1], [458, 470, 1], [462, 560], [474, 660], [512, 742], [360, 768], [208, 742], [246, 660], [258, 560]);
    d.pose('Crème', pied);
    d.dans(pied, () => {
      d.pose('Noisette', sous([[410, 440], [418, 560], [440, 680], [470, 800], [700, 800]]));
      d.pose('Noisette', ruban([284, 520, 1], [280, 600, 13], [262, 690, 12], [240, 750, 1]));
      d.pose('Rosée', ruban([300, 490, 1], [302, 545, 14], [298, 590, 1]), ruban([392, 640, 1], [404, 700, 14], [420, 752, 1]));
    });
    // Lamelles sous le chapeau
    const lamelles = ovale(360, 462, 218, 44);
    d.pose('Noisette', lamelles);
    d.dans(lamelles, () => { for (let i = -7; i <= 7; i += 2) d.pose('Crème', poly([360 + i * 13, 440], [360 + (i + 1) * 13, 440], [360 + (i + 1) * 36, 520], [360 + i * 36, 520])); });
    // Cheminée
    d.pose('Écorce', poly([476, 296], [474, 222], [514, 216], [522, 330]));
    d.pose('Ébène', poly([498, 306], [496, 218], [514, 216], [522, 330]));
    d.pose('Noisette', plaque(466, 206, 58, 17, 6));
    d.pose('Aube', ovale(508, 178, 17, 14), ovale(528, 146, 22, 17), ovale(552, 106, 27, 20));
    // Chapeau
    const chapeau = courbe([112, 462, 1], [128, 380], [206, 290], [330, 236], [450, 256], [560, 340], [608, 462, 1], [500, 436], [360, 426], [220, 436]);
    d.volume(chapeau, 'Amanite', 'Grenat', 16, 34, 'Cannelle', 0.55);
    d.dans(chapeau, () => {
      for (const [x, y, a, b, r] of [[300, 300, 40, 27, -0.3], [420, 292, 28, 19, 0.25], [214, 372, 27, 23, -0.6], [372, 372, 42, 28, 0], [492, 364, 32, 25, 0.5], [290, 402, 20, 13, 0], [556, 420, 22, 18, 0.7], [162, 428, 19, 15, -0.5], [446, 414, 19, 12, 0.1]]) {
        d.pose('Crème', ovale(x, y, a, b, r));
        d.croissant(ovale(x, y, a, b, r), 'Rosée', 5, 8);
      }
    });
    // Porte
    d.pose('Écorce', courbe([302, 752, 1], [302, 650], [360, 594], [418, 650], [418, 752, 1]));
    const porte = courbe([316, 754, 1], [316, 656], [360, 612], [404, 656], [404, 754, 1]);
    d.pose('Cannelle', porte);
    d.dans(porte, () => { d.pose('Braise', poly([345, 600], [375, 600], [375, 770], [345, 770])); });
    d.pose('Lune', ovale(360, 660, 17));
    d.pose('Grenat', ovale(392, 700, 6.5));
    d.trait([360, 643, 2.4], [360, 677, 2.4]); d.trait([343, 660, 2.4], [377, 660, 2.4]);
    // Fenêtres
    for (const [x, y] of [[290, 562], [430, 562]]) {
      d.pose('Écorce', ovale(x, y, 34, 38)); d.pose('Lune', ovale(x, y, 20, 24)); d.croissant(ovale(x, y, 20, 24), 'Braise', -7, 9);
      d.trait([x, y - 26, 3], [x, y + 26, 3]); d.trait([x - 22, y, 3], [x + 22, y, 3]);
      d.pose('Cannelle', plaque(x - 30, y + 34, 60, 14, 5));
    }
    // Chemin de pierres
    d.pose('Noisette', courbe([300, 752, 1], [420, 752, 1], [448, 830], [400, 900], [470, 1040, 1], [190, 1040, 1], [240, 900], [320, 830]));
    for (const [x, y, a, b, r] of [[360, 776, 44, 13, 0], [402, 812, 30, 13, 0.1], [342, 818, 26, 13, -0.1], [366, 852, 36, 14, 0.1], [300, 870, 30, 14, -0.2], [356, 896, 32, 15, 0], [282, 918, 32, 17, -0.1], [346, 942, 30, 17, 0.15], [276, 972, 42, 19, 0], [372, 988, 42, 20, 0.05], [300, 1014, 32, 14, 0], [226, 1012, 22, 16, 0]]) {
      d.pose('Crème', ovale(x, y, a, b, r)); d.croissant(ovale(x, y, a, b, r), 'Rosée', 5, 7);
    }
    // Grands troncs du premier plan
    for (const cote of [0, 1]) d.a(cote ? 720 : 0, 0, { miroir: !!cote }, () => {
      const tronc = courbe([-30, -30, 1], [70, -30, 1], [62, 160], [74, 340], [66, 520], [84, 690], [132, 810], [60, 830], [-30, 830, 1]);
      d.pose('Écorce', tronc);
      d.dans(tronc, () => {
        d.pose('Ébène', courbe([-30, -30, 1], [22, -30, 1], [18, 200], [30, 420], [16, 640], [40, 840, 1], [-30, 840, 1]));
        d.pose('Noisette', ruban([52, 40, 1], [47, 150, 12], [56, 270, 1]), ruban([58, 420, 1], [50, 520, 13], [62, 640, 1]), ruban([72, 700, 1], [84, 760, 13], [110, 806, 1]));
        d.pose('Écorce', ruban([6, 100, 1], [4, 220, 12], [12, 330, 1]), ruban([10, 480, 1], [4, 600, 13], [14, 720, 1]));
      });
      if (!cote) { d.pose('Ébène', ovale(50, 340, 15, 24, 0.1)); d.pose('Écorce', ovale(50, 343, 7, 13, 0.1)); }
      // Branche
      d.pose('Écorce', ruban([50, 120, 40], [130, 78, 26], [210, 74, 16], [264, 96, 2]));
      d.croissant(ruban([50, 120, 40], [130, 78, 26], [210, 74, 16], [264, 96, 2]), 'Ébène', 0, -9);
    });
    // Feuillage en haut
    for (const [x, y, r, c] of [[30, 20, 74, 'Sousbois'], [130, 4, 62, 'Sapin'], [230, -10, 50, 'Sousbois'], [690, 16, 74, 'Sousbois'], [590, 0, 58, 'Sapin'], [494, -14, 46, 'Sousbois'], [70, 60, 36, 'Mousse'], [648, 58, 36, 'Mousse'], [170, 40, 28, 'Mousse'], [548, 36, 26, 'Mousse']] as const) { d.pose(c, ovale(x, y, r, r * 0.72)); if (c !== 'Mousse') d.croissant(ovale(x, y, r, r * 0.72), c === 'Sapin' ? 'Sousbois' : 'Minuit', 0, 16); }
    // Lanternes
    const lanterne = (x: number, haut: number, y: number) => {
      d.trait([x, haut, 2.6], [x, y, 2.6]);
      d.pose('Braise', ovale(x, y + 44, 46)); d.pose('Lune', ovale(x, y + 44, 33));
      d.pose('Ébène', courbe([x, y - 4, 1], [x + 24, y + 18, 1], [x - 24, y + 18, 1]));
      d.pose('Braise', plaque(x - 18, y + 18, 36, 48, 5)); d.pose('Lune', courbe([x, y + 24, 1], [x + 9, y + 47], [x, y + 58], [x - 9, y + 47]));
      d.pose('Ébène', plaque(x - 23, y + 64, 46, 13, 4));
    };
    lanterne(212, 78, 150); lanterne(588, 78, 196);
    // Premier plan
    fougere(d, 20, 890, 210, -0.95, 60, ['Mousse', 'Sousbois'], 6);
    fougere(d, 710, 880, 210, -2.2, -60, ['Sousbois', 'Mousse'], 6);
    plans(d, ['Sapin', [-20, 850], [80, 850], [170, 900], [250, 1040]]);
    plans(d, ['Sapin', [470, 1040], [540, 900], [640, 860], [740, 850]]);
    const rouge = { chapeau: 'Amanite', ombre: 'Grenat', pois: 'Crème', pied: 'Crème', lamelles: 'Noisette' }, violet = { chapeau: 'Lavande', ombre: 'Brume', pois: 'Rosée', pied: 'Rosée', lamelles: 'Noisette' }, ambre = { chapeau: 'Braise', ombre: 'Cannelle', pois: 'Lune', pied: 'Crème', lamelles: 'Noisette' };
    champignon(d, 96, 962, 1.25, rouge, -0.08); champignon(d, 168, 990, 0.85, ambre, 0.12);
    champignon(d, 604, 958, 1.4, violet, 0.06); champignon(d, 530, 996, 0.95, ambre, -0.1); champignon(d, 678, 990, 0.9, rouge, 0.1);
    champignon(d, 176, 762, 0.72, violet, -0.1); champignon(d, 566, 768, 0.75, rouge, 0.1); champignon(d, 520, 790, 0.6, ambre, -0.05);
    herbe(d, 36, 1030, 90, ['Mousse', 'Sousbois'], 5, 20); herbe(d, 440, 1034, 80, ['Mousse', 'Sousbois'], 5, 19); herbe(d, 640, 1036, 70, ['Mousse', 'Sousbois'], 5, 19);
    // Lucioles
    d.pose('Lune', ovale(140, 520, 8), ovale(560, 520, 8), ovale(480, 850, 7.5), ovale(610, 640, 7.5));
  },
} satisfies Modele;
