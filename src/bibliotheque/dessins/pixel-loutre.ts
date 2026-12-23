import { courbe, ovale, ruban, suite } from '../crayon';
import { bloc, CARRE, face, image, trame } from '../pixels';
import type { Modele } from '../types';

const NENUPHAR = ['..ggggg..', '.gGgggGg.', 'ggggG..gg', 'gGggg.ggg', '.gggGggg.', '..ggggg..'], LOTUS = ['..r..', 'r.R.r', 'rRwRr', '.rjr.'];
const POISSON = ['...oo...', 'o.oooo..', 'oowowono', 'o.oooo..', '...oo...'], LIBELLULE = ['bb...bb', '.bbcbb.', 'bbbcbbb', '...c...', '...c...', '...c...'];
const ROSEAU = ['.b.', '.b.', '.b.', '.g.', 'gg.', '.gg', '.g.', 'gg.', '.g.', '.gg', '.g.', 'gg.', '.g.', '.g.'];

export default {
  fond: 'Rivière', carre: CARRE,
  couleurs: {
    Rivière: '#23688c', Courant: '#3c94b4', Reflet: '#8fd3dc', Écume: '#f1faf0', Encre: '#2a1e2e', Loutre: '#7d4b32', Noisette: '#ab7145', Miel: '#dca066', Crème: '#f9e6c4', Rose: '#ee8f97',
    Corail: '#ea5c4c', Orange: '#f59a3e', Jonquille: '#fbd85e', Aube: '#f7bfa5', Lilas: '#b79be0', Prune: '#6b4a92', Forêt: '#1f5c4b', Feuille: '#4d9b55', Tilleul: '#a6d063',
  },
  dessiner(d) {
    const h = suite(77);
    // Aube et rive
    trame(d, ['Prune', 'Lilas', 'Aube', 'Jonquille'], 0, 0, 45, 20); d.pose('Écume', ovale(360, 250, 86)); d.pose('Jonquille', ovale(360, 250, 60));
    for (let i = 0; i < 45; i++) { const t = 12 + Math.round(2.6 * Math.sin(i * 0.7) + 2 * Math.sin(i * 0.29 + 1)); bloc(d, 'Forêt', i, t, 1, 10); for (let j = t; j < 21; j++) if ((i * 5 + j * 3) % 7 < 2) bloc(d, (i + j) % 3 ? 'Feuille' : 'Tilleul', i, j); }
    // Rivière
    trame(d, ['Reflet', 'Courant', 'Rivière', 'Courant'], 0, 21, 45, 43); for (let k = 0; k < 34; k++) { const x = Math.floor(h() * 42), y = 22 + Math.floor(h() * 41); bloc(d, k % 3 ? 'Reflet' : 'Écume', x, y, 2 + (k % 3)); }
    // Ondes autour de la loutre
    for (const [k, c] of [[1.16, 'Reflet'], [1.07, 'Écume']] as const) d.pose(c, courbe(...([[360, 250], [560, 330], [600, 520], [570, 760], [470, 900], [250, 900], [150, 760], [120, 520], [160, 330]] as const).map(([x, y]) => [360 + (x - 360) * k, 560 + (y - 560) * k] as const)));
    // Loutre sur le dos : queue, pattes, corps
    d.pose('Loutre', ruban([360, 840, 110], [420, 920, 80], [530, 940, 50])); for (const [x, y] of [[24, 55], [26, 57], [29, 58], [22, 53]]) bloc(d, 'Noisette', x, y, 2);
    d.symetrie(360, () => { d.pose('Loutre', courbe([190, 800], [230, 760], [300, 800], [290, 880], [220, 890])); }); for (const x of [13, 15, 17, 27, 29, 31]) { bloc(d, 'Miel', x, 54, 1, 2); }
    const corps = courbe([360, 460], [500, 500], [550, 640], [520, 780], [430, 860], [290, 860], [200, 780], [170, 640], [220, 500]); d.pose('Loutre', corps); d.dans(corps, () => { for (let j = 28; j < 55; j++) for (let i = 9; i < 36; i++) if ((i * 3 + j * 5) % 11 < 2) bloc(d, 'Noisette', i, j); });
    const ventre = courbe([360, 500], [450, 540], [480, 650], [450, 770], [360, 820], [270, 770], [240, 650], [270, 540]); d.pose('Miel', ventre); d.dans(ventre, () => { for (let j = 30; j < 53; j++) for (let i = 14; i < 31; i++) if ((i * 2 + j * 3) % 7 === 0) bloc(d, 'Crème', i, j, (i + j) % 2 ? 2 : 1); });
    // Tête
    d.symetrie(360, () => { d.pose('Loutre', ovale(196, 330, 42)); d.pose('Rose', ovale(200, 336, 22)); }); const tete = courbe([360, 262], [490, 296], [550, 400], [510, 500], [360, 546], [210, 500], [170, 400], [230, 296]); d.pose('Loutre', tete); d.dans(tete, () => { for (let j = 16; j < 26; j++) for (let i = 10; i < 35; i++) if ((i * 3 + j * 4) % 10 === 0) bloc(d, 'Noisette', i, j); });
    d.pose('Miel', courbe([360, 400], [440, 380], [514, 440], [470, 510], [360, 534], [250, 510], [206, 440], [280, 380])); d.pose('Crème', courbe([360, 420], [420, 416], [444, 460], [410, 506], [360, 512], [310, 506], [276, 460], [300, 416]));
    face(d, 14, 22, ['.eee.....', 'eween....', 'eeeen....', '.eee...nn', '........n'], { e: 'Encre', w: 'Écume', n: 'Encre' }); for (const x of [14, 28]) bloc(d, 'Rose', x, 27, 3, 2); bloc(d, 'Encre', 21, 25, 3, 2); bloc(d, 'Loutre', 22, 27, 1, 2); bloc(d, 'Loutre', 20, 29, 2); bloc(d, 'Loutre', 23, 29, 2); for (const x of [18, 26]) { bloc(d, 'Loutre', x, 28); bloc(d, 'Loutre', x, 30); }
    // Coquillage tenu entre les pattes
    d.symetrie(360, () => { d.pose('Loutre', ruban([196, 580, 60], [250, 660, 56], [318, 650, 50])); }); face(d, 17, 37, ['...rRr', '.rRrRr', 'rRrRrR', 'RrRrRr', '.RrRrR', '..jjjj'], { r: 'Rose', R: 'Corail', j: 'Jonquille' }); for (const x of [15, 16, 28, 29]) bloc(d, 'Miel', x, 40, 1, 2);
    // Couronne de fleurs
    for (let i = 0; i < 7; i++) { const x = 13 + i * 3, y = 18 - Math.round(2.6 * Math.sin((i / 6) * Math.PI)), c = ['Corail', 'Écume', 'Lilas', 'Jonquille'][i % 4]; bloc(d, 'Feuille', x - 1, y + 1, 3); bloc(d, c, x - 1, y); bloc(d, c, x + 1, y); bloc(d, c, x, y - 1); bloc(d, c, x, y + 1); bloc(d, c === 'Jonquille' ? 'Orange' : 'Jonquille', x, y); }
    // Nénuphars, poissons, roseaux, libellules
    const N = { g: 'Feuille', G: 'Tilleul' }, L = { r: 'Rose', R: 'Corail', w: 'Écume', j: 'Jonquille' };
    for (const [x, y] of [[0, 34], [36, 41], [0, 50], [35, 55], [4, 57], [36, 28]]) image(d, x, y, NENUPHAR, N); image(d, 2, 32, LOTUS, L); image(d, 38, 53, LOTUS, L); image(d, 38, 39, LOTUS, { ...L, r: 'Lilas', R: 'Prune' }); image(d, 6, 55, LOTUS, { ...L, r: 'Lilas', R: 'Prune' });
    image(d, 0, 43, POISSON, { o: 'Orange', w: 'Écume', n: 'Encre' }); image(d, 37, 48, POISSON, { o: 'Corail', w: 'Jonquille', n: 'Encre' }, true); image(d, 15, 59, POISSON, { o: 'Lilas', w: 'Écume', n: 'Encre' });
    for (const [x, y] of [[0, 16], [3, 13], [39, 14], [42, 11]]) image(d, x, y, ROSEAU, { b: 'Loutre', g: 'Tilleul' }); image(d, 6, 4, LIBELLULE, { b: 'Reflet', c: 'Prune' }); image(d, 32, 6, LIBELLULE, { b: 'Écume', c: 'Corail' });
  },
} satisfies Modele;
