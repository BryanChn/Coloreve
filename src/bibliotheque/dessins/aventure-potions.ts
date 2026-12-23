import { courbe, etoile, ovale, plaque, poly, rect, ruban, sous, type Forme } from '../crayon';
import { bougie, champignon, cristal, etoiles, rameau } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Pierre',
  couleurs: {
    Pierre: '#584a63', Ombre: '#3a2f47', Nuit: '#26305c', Lune: '#fbe9b4', Miel: '#eab050', Cuivre: '#c06f3d',
    Bois: '#8a5640', Noyer: '#5c3933', Parchemin: '#ead2b0', Framboise: '#b83d63', Rosée: '#eba4a8', Améthyste: '#8d6bb1',
    Brume: '#b9a9cf', Sauge: '#86a873', Sapin: '#3e6b52', Lagon: '#3d93a0', Givre: '#a9d9d6',
  },
  dessiner(d) {
    // Mur de pierres
    for (let r = 0; r < 9; r++) for (let i = 0; i < 6; i++) {
      const x = -60 + i * 150 + (r % 2) * 74, y = 6 + r * 92;
      if ((i * 7 + r * 5) % 4 === 0) d.pose('Ombre', plaque(x, y, 138, 80, 16));
    }
    // Fenêtre ronde
    d.pose('Noyer', ovale(360, 176, 160)); d.croissant(ovale(360, 176, 160), 'Bois', 12, 16);
    const vitre = ovale(360, 176, 128);
    d.pose('Nuit', vitre);
    d.dans(vitre, () => {
      d.pose('Améthyste', sous([[200, 200], [300, 172], [380, 196], [520, 150]]));
      d.pose('Lune', ovale(402, 118, 40)); d.pose('Miel', ovale(392, 108, 8.5, 7), ovale(414, 130, 10, 8));
      etoiles(d, 'Lune', [288, 104, 15], [326, 72, 12], [310, 144, 12], [462, 158, 12]);
      d.pose('Sapin', sous([[200, 250], [280, 226], [380, 250], [520, 220]]));
      for (const [x, h] of [[262, 70], [296, 52], [446, 74], [476, 52]]) d.pose('Lagon', poly([x, 262 - h], [x + 19, 280], [x - 19, 280]));
      d.pose('Noyer', rect(353, 40, 14, 280), rect(220, 180, 300, 14));
    });
    // Herbes qui sèchent
    d.trait([0, 34, 3], [110, 46, 3], [226, 28, 3]); d.trait([720, 30, 3], [610, 46, 3], [494, 28, 3]);
    for (const [x, y, a, b] of [[44, 42, 'Sauge', 'Sapin'], [122, 46, 'Rosée', 'Framboise'], [610, 46, 'Brume', 'Améthyste'], [680, 40, 'Sauge', 'Sapin']] as const) {
      rameau(d, [[x, y, 9], [x + 2, y + 70, 9], [x, y + 140, 7]], 4, 46, 22, [a, b], 'Noyer', 0.6);
      d.pose('Cuivre', plaque(x - 13, y + 8, 26, 14, 5));
    }
    // Étagères
    const etagere = (y: number) => {
      d.pose('Ombre', rect(-10, y + 24, 740, 24));
      d.pose('Bois', rect(-10, y, 740, 26));
      d.pose('Cuivre', rect(-10, y, 250, 13), rect(420, y, 180, 13));
    };
    const equerre = (x: number, y: number) => { d.pose('Noyer', courbe([x - 13, y + 26, 1], [x + 13, y + 26, 1], [x + 12, y + 62], [x, y + 82], [x - 12, y + 62])); };
    etagere(404); etagere(622);
    for (const y of [404, 622]) for (const x of [70, 650]) equerre(x, y);

    /** Une fiole : le verre, le liquide jusqu'à `niveau`, un reflet, un bouchon. */
    const fiole = (x: number, y: number, f: Forme, niveau: number, verre: string, liquide: string, fonce: string, col: number, haut: number, bulles: [number, number, number][] = []) => d.a(x, y, {}, () => {
      d.pose(verre, f);
      d.dans(f, () => {
        d.pose(liquide, sous([[-90, niveau - 4], [-30, niveau + 5], [30, niveau - 5], [90, niveau + 4]], 60));
        d.pose(fonce, sous([[-90, niveau * 0.35 - 5], [0, niveau * 0.35 + 4], [90, niveau * 0.35 - 14]], 60));
        for (const [bx, by, r] of bulles) d.pose(verre, ovale(bx, by, r));
      });
      d.pose('Cuivre', poly([-col + 2, haut - 17], [col - 2, haut - 17], [col - 4, haut + 2], [-col + 4, haut + 2]));
      d.pose('Parchemin', plaque(-col - 5, haut - 2, col * 2 + 10, 13, 5));
    });
    const ronde = (r: number, col: number, h: number) => courbe([-col, -h, 1], [col, -h, 1], [col, -r * 1.85], [r * 0.8, -r * 1.5], [r, -r * 0.8], [r * 0.62, -4], [0, 0], [-r * 0.62, -4], [-r, -r * 0.8], [-r * 0.8, -r * 1.5], [-col, -r * 1.85]);
    const cone = (l: number, col: number, h: number) => courbe([-col, -h, 1], [col, -h, 1], [col, -h * 0.62], [l, -14], [l - 10, 0], [-l + 10, 0], [-l, -14], [-col, -h * 0.62]);
    const haute = (l: number, h: number) => plaque(-l, -h, 2 * l, h, 12);

    // Étagère du haut
    fiole(76, 404, ronde(48, 13, 124), -52, 'Givre', 'Framboise', 'Améthyste', 15, -124, [[-14, -34, 8], [16, -28, 7]]);
    fiole(170, 404, haute(24, 88), -58, 'Givre', 'Sauge', 'Sapin', 17, -88);
    d.pose('Miel', etoile(170, 370, 14, 5, 0.5));
    // Livres debout et penché
    for (const [x, l, h, c, b] of [[214, 32, 112, 'Framboise', 'Miel'], [247, 26, 96, 'Lagon', 'Parchemin'], [274, 34, 120, 'Sapin', 'Miel']] as const) {
      d.pose(c, plaque(x, 404 - h, l, h, 4)); d.pose(b, rect(x, 404 - h + 18, l, 13), rect(x, 404 - 34, l, 13));
    }
    d.a(318, 404, { angle: -0.2 }, () => { d.pose('Améthyste', plaque(0, -104, 28, 104, 4)); d.pose('Brume', rect(0, -84, 28, 13), rect(0, -34, 28, 13)); });
    fiole(418, 404, cone(48, 12, 116), -58, 'Brume', 'Miel', 'Cuivre', 14, -116, [[-12, -42, 7], [10, -26, 8]]);
    // Crâne d'un petit monstre, gentil
    const crane = courbe([500, 404], [482, 382], [476, 350], [500, 322], [536, 316], [570, 326], [590, 354], [582, 384], [564, 404]);
    d.volume(crane, 'Parchemin', 'Rosée', 5, -12);
    d.pose('Parchemin', courbe([492, 334, 1], [474, 304], [470, 280, 1], [494, 296], [512, 322, 1]), courbe([574, 334, 1], [594, 304], [600, 280, 1], [574, 296], [554, 322, 1]));
    d.pose('Ombre', ovale(512, 362, 15, 17, 0.2), ovale(556, 362, 15, 17, -0.2), poly([534, 378], [542, 392], [526, 392]));
    d.pose('Miel', ovale(512, 364, 6.5), ovale(556, 364, 6.5));
    fiole(652, 404, ronde(44, 12, 112), -66, 'Givre', 'Lagon', 'Nuit', 14, -112, [[-10, -44, 8], [14, -26, 7]]);

    // Étagère du milieu
    cristal(d, 50, 624, 118, 36, -0.16, ['Givre', 'Lagon', 'Brume']); cristal(d, 112, 624, 92, 32, 0.24, ['Rosée', 'Framboise', 'Brume']); cristal(d, 82, 624, 146, 40, 0.02, ['Brume', 'Améthyste', 'Rosée']);
    fiole(196, 622, ronde(50, 14, 132), -62, 'Givre', 'Miel', 'Cuivre', 16, -132);
    d.pose('Lune', ovale(196, 580, 17)); d.pose('Miel', ovale(204, 575, 13));
    fiole(284, 622, haute(26, 112), -78, 'Brume', 'Rosée', 'Framboise', 18, -112, [[-8, -52, 7], [8, -26, 7]]);
    // Terrarium
    const cloche = courbe([334, 622, 1], [334, 540], [362, 486], [404, 470], [446, 486], [474, 540], [474, 622, 1]);
    d.pose('Givre', cloche);
    d.dans(cloche, () => {
      d.pose('Brume', ruban([446, 500, 1], [462, 540, 13], [462, 596, 1]));
      d.pose('Sapin', sous([[320, 596], [380, 580], [430, 592], [490, 584]], 640));
      champignon(d, 386, 594, 0.62, { chapeau: 'Framboise', ombre: 'Améthyste', pois: 'Parchemin', pied: 'Parchemin', lamelles: 'Rosée' }, -0.1);
      champignon(d, 430, 598, 0.44, { chapeau: 'Miel', ombre: 'Cuivre', pois: 'Lune', pied: 'Parchemin', lamelles: 'Rosée' }, 0.12);
    });
    d.pose('Cuivre', plaque(322, 610, 164, 14, 6), ovale(404, 464, 10, 9));
    // Pile de livres et bougie
    for (const [x, y, l, c, e] of [[504, 594, 132, 'Lagon', 'Nuit'], [514, 566, 116, 'Framboise', 'Noyer'], [506, 538, 122, 'Miel', 'Cuivre']] as const) {
      d.pose(c, plaque(x, y, l, 28, 7)); d.pose('Parchemin', rect(x + 26, y + 7, l - 24, 14)); d.pose(e, rect(x + 12, y, 13, 28));
    }
    bougie(d, 566, 538, 34, 26, { cire: 'Parchemin', ombre: 'Rosée', halo: 'Cuivre', flamme: 'Miel', coeur: 'Lune' });
    fiole(676, 622, cone(38, 11, 96), -48, 'Givre', 'Sauge', 'Sapin', 13, -96, [[-8, -30, 7]]);

    // Table
    d.pose('Noyer', rect(-10, 896, 740, 140)); d.pose('Bois', rect(-10, 896, 740, 34));
    d.pose('Bois', ruban([20, 956, 1], [160, 964, 13], [330, 954, 1]), ruban([380, 994, 1], [520, 984, 14], [700, 996, 1]), ruban([60, 1006, 1], [190, 1000, 13], [300, 1010, 1]));
    // Vapeur du chaudron
    d.pose('Brume', ruban([200, 760, 40], [160, 716, 34], [216, 684, 22], [190, 660, 2]), ruban([262, 760, 34], [300, 722, 28], [262, 690, 18], [280, 664, 2]));
    // Chaudron
    d.pose('Cuivre', ovale(230, 920, 90, 17)); d.pose('Miel', ovale(168, 910, 20, 13), ovale(230, 914, 24, 14), ovale(292, 910, 20, 13));
    const chaudron = courbe([112, 772, 1], [348, 772, 1], [372, 836], [330, 896], [230, 912], [130, 896], [88, 836]);
    d.volume(chaudron, 'Ombre', 'Nuit', 18, 14, 'Pierre', 0.9);
    d.pose('Pierre', ovale(230, 770, 136, 30)); d.pose('Sapin', ovale(230, 768, 116, 20));
    d.dans(ovale(230, 768, 116, 20), () => { d.pose('Sauge', ovale(180, 766, 40, 12), ovale(272, 774, 44, 11)); });
    d.pose('Sauge', ovale(214, 754, 15), ovale(250, 748, 11), ovale(300, 756, 13)); d.pose('Givre', ovale(210, 749, 6.5), ovale(300, 752, 6));
    d.pose('Miel', etoile(230, 846, 40, 8, 0.68)); d.pose('Lune', ovale(230, 846, 11));
    // Cuillère
    d.pose('Bois', ruban([306, 768, 15], [348, 706, 14], [380, 660, 15]));
    // Livre ouvert
    d.pose('Framboise', poly([398, 900], [420, 794], [694, 794], [716, 900], [566, 920], [548, 920]));
    d.symetrie(557, () => {
      const page = courbe([557, 806, 1], [598, 786], [684, 794, 1], [700, 886, 1], [610, 882], [557, 906, 1]);
      d.volume(page, 'Parchemin', 'Rosée', -12, 0);
    });
    d.a(488, 838, { echelle: 0.8 }, () => { d.pose('Améthyste', ovale(0, 0, 30, 24)); d.pose('Lune', etoile(0, 0, 20, 5, 0.5)); });
    for (const y of [822, 838, 854, 868]) d.trait([590, y - 2, 1], [630, y - 5, 2.6], [672, y - 2, 1]);
    d.trait([452, 870, 1], [486, 866, 2.6], [524, 872, 1]);
    // Plume et petites choses
    d.pose('Lagon', courbe([600, 760, 1], [640, 690], [694, 660, 1], [690, 716], [640, 768]));
    d.trait([586, 790, 3], [636, 728, 2.4], [688, 668, 1]);
    d.pose('Miel', ovale(404, 954, 15), ovale(440, 966, 13)); d.pose('Framboise', ovale(424, 940, 13)); d.pose('Sauge', ovale(56, 946, 15, 12), ovale(38, 968, 13, 11));
  },
} satisfies Modele;
