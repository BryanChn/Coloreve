import { suite } from '../crayon';
import { bloc, CARRE, face, image } from '../pixels';
import type { Modele } from '../types';

const ROND = ['..b..', '..v..', '.vvv.', 'vwllv', 'vllLv', 'vlLLv', '.vvv.'];
const HAUT = ['.b.', '.v.', 'vwv', 'vlv', 'vlv', 'vLv', 'vvv'];
const FIOLE = ['..b..', '..v..', '..v..', '.vwv.', '.vlv.', 'vllLv', 'vvvvv'];
const CARREE = ['.bb.', '.vv.', 'vvvv', 'vwlv', 'vllv', 'vlLv', 'vvvv'];
const LIVRES = ['.r..g', 'orbog', 'orbbg', 'orbog', 'orbbg'];
const PLANTE = ['..g...', 'g.gG.g', '.gGg.G', '..gGG.', '.pppp.', '..pp..'];
const CRANE = ['.www.', 'wwwww', 'wnwnw', 'wwwww', '.wnw.'];
const CHAT = ['n.....n.......', 'nn...nn.......', 'nnnnnnn......n', 'njnnnjn.....nn', 'nnnrnnn.....n.', '.nnnnn......n.', '..nnnnnnn...n.', '.nnnnnnnnn.nn.', '.nnnnnnnnnnn..', '.nmnnnmnnn....'];

export default {
  fond: 'Ombre', carre: CARRE,
  couleurs: {
    Ombre: '#2b1d3f', Encre: '#181226', Prune: '#4b2f63', Pierre: '#6e5c86', Brume: '#a99bbd', Verre: '#c4e3e6', Nacre: '#fbf5e6', Chêne: '#8a5535', Noyer: '#5a3428', Miel: '#c98d4d',
    Rubis: '#cf2f46', Rose: '#f191a8', Orange: '#ee8534', Or: '#f8cc52', Jade: '#259072', Tilleul: '#96cf62', Cobalt: '#3557b5', Ciel: '#65b2e8', Violette: '#8a49bd', Lilas: '#cc9cec',
  },
  dessiner(d) {
    const h = suite(12);
    // Mur de pierres
    for (let j = 0; j < 50; j += 2) for (let i = -2; i < 45; i += 4) { const x = i + (j % 4 ? 2 : 0), r = h(); bloc(d, r < 0.3 ? 'Pierre' : r < 0.62 ? 'Prune' : 'Ombre', x, j, 4, 2); if (r > 0.86) bloc(d, 'Prune', x + 1, j); }
    // Fenêtre et lune
    bloc(d, 'Noyer', 16, 2, 13, 14); bloc(d, 'Cobalt', 17, 3, 11, 12); for (let j = 3; j < 15; j++) for (let i = 17; i < 28; i++) if ((i + j) % 2 && j > 9) bloc(d, 'Violette', i, j);
    for (const [y, x, l] of [[4, 22, 3], [5, 21, 5], [6, 21, 5], [7, 21, 5], [8, 22, 3]]) bloc(d, 'Or', x, y, l); for (const [x, y] of [[22, 5], [24, 7], [23, 6]]) bloc(d, 'Nacre', x, y); for (const [x, y] of [[18, 4], [19, 8], [26, 10], [27, 4], [18, 12]]) bloc(d, 'Nacre', x, y);
    bloc(d, 'Chêne', 20, 3, 1, 12); bloc(d, 'Chêne', 17, 9, 11, 1); bloc(d, 'Miel', 15, 16, 15, 1);
    // Étagères
    const etagere = (x: number, y: number, l: number) => { for (let i = 0; i < l; i++) bloc(d, i % 3 ? 'Miel' : 'Chêne', x + i, y); bloc(d, 'Noyer', x, y + 1, l); for (const u of [x + 1, x + l - 2]) bloc(d, 'Chêne', u, y + 1, 1, 2); };
    const C = (l: string, L: string) => ({ b: 'Miel', v: 'Verre', w: 'Nacre', l, L });
    const R = C('Rubis', 'Rose'), B = C('Ciel', 'Cobalt'), G = C('Tilleul', 'Jade'), V = C('Lilas', 'Violette'), O = C('Or', 'Orange');
    const pose = (y: number, x: number, liste: [string[], Record<string, string>][]) => { for (const [s, c] of liste) { image(d, x, y - s.length, s, c); x += Math.max(...s.map((k) => k.length)) + 1; } };
    const L1 = { r: 'Rubis', g: 'Jade', o: 'Orange', b: 'Ciel' }, L2 = { r: 'Violette', g: 'Or', o: 'Cobalt', b: 'Rose' }, P = { g: 'Jade', G: 'Tilleul', p: 'Orange' }, K = { w: 'Nacre', n: 'Encre' };
    pose(9, 0, [[ROND, R], [HAUT, B], [FIOLE, G]]); etagere(0, 9, 15); pose(19, 0, [[LIVRES, L1], [CARREE, V], [HAUT, O]]); etagere(0, 19, 15); pose(29, 0, [[CRANE, K], [ROND, B], [HAUT, R]]); etagere(0, 29, 15);
    pose(9, 30, [[HAUT, V], [ROND, O], [HAUT, G]]); etagere(30, 9, 15); pose(19, 31, [[FIOLE, R], [LIVRES, L2]]); etagere(30, 19, 15); pose(29, 30, [[PLANTE, P], [HAUT, B], [CARREE, G]]); etagere(30, 29, 15);
    // Bougies et herbes suspendues
    for (const x of [17, 27]) { bloc(d, 'Nacre', x, 13, 1, 3); bloc(d, 'Or', x, 12); bloc(d, 'Orange', x, 11); }
    for (let i = 0; i < 4; i++) { const x = 17 + i * 3; bloc(d, 'Noyer', x, 18, 1, 2); for (let j = 0; j < 4; j++) { bloc(d, j % 2 ? 'Tilleul' : 'Jade', x - 1, 20 + j, 3); bloc(d, i % 2 ? 'Rose' : 'Or', x + (j % 2 ? 1 : -1), 20 + j); } } bloc(d, 'Miel', 15, 17, 15, 1);
    // Fumée du chaudron
    for (const [x, y, l, c] of [[21, 26, 3, 'Lilas'], [19, 28, 5, 'Violette'], [23, 29, 4, 'Lilas'], [18, 31, 6, 'Lilas'], [22, 33, 5, 'Violette'], [20, 35, 5, 'Lilas'], [25, 27, 2, 'Violette']] as const) { bloc(d, c, x, y, l, 2); bloc(d, 'Nacre', x + 1, y); }
    for (const [x, y] of [[17, 27], [27, 31], [16, 34], [28, 25], [24, 25], [29, 35]]) bloc(d, 'Tilleul', x, y);
    // Sol de dalles
    for (let j = 50; j < 64; j++) for (let i = 0; i < 45; i++) { const c = (Math.floor(i / 5) + Math.floor((j - 50) / 3)) % 2; bloc(d, c ? 'Noyer' : 'Chêne', i, j); if (h() < 0.06) bloc(d, c ? 'Chêne' : 'Miel', i, j); }
    // Chaudron
    face(d, 11, 37, ['.gGgwggGgggw', 'xxxxxxxxxxxx', 'pnpnpnpnpnpn', '.xnnnnnnnnnn', 'xnpnncnnncnn', 'xppnnnnnnnnn', 'xpnnncnnoonn', 'xpnnnnnooyon', 'xpnncnnoyyyy', 'xnnnnnnooyon', '.xnnncnnoonn', '.xnnnnnnnnnn', '..xnnncnnncn', '...xxxxxxxxx'], { n: 'Jade', p: 'Tilleul', g: 'Tilleul', G: 'Lilas', w: 'Nacre', o: 'Or', y: 'Orange', x: 'Encre', c: 'Cobalt' });
    // Feu
    face(d, 13, 51, ['..o...o...', 'oroo.oro.o', 'royoroyoro', 'ryyoryyory'], { o: 'Orange', r: 'Rubis', y: 'Or' }, false); for (let i = 0; i < 11; i++) bloc(d, i % 2 ? 'Noyer' : 'Miel', 12 + i * 2, 55, 2);
    // Chat noir, livre ouvert, coffre
    image(d, 0, 44, CHAT, { n: 'Encre', j: 'Or', r: 'Rose', m: 'Pierre' });
    face(d, 32, 45, ['.mmmmm', 'mccccm', 'mcmccm', 'mmmmmo', 'ncccco', 'nccmcc', 'ncmccc', 'nnnnnn'], { m: 'Miel', c: 'Chêne', n: 'Noyer', o: 'Or' }); bloc(d, 'Encre', 37, 49, 1, 1);
    // Tapis et livre
    face(d, 8, 57, ['..rrrrrrrrrrrrr', '.roorroorroorro', 'rovvvvvvvvvvvvv', 'rrvjvvjvvjvvjvv', 'rovvvvvvvvvvvvv', '.roorroorroorro', '..rrrrrrrrrrrrr'], { r: 'Rubis', o: 'Or', v: 'Violette', j: 'Lilas' });
    face(d, 17, 57, ['.nnnn.', 'nwwwwn', 'nwbbwn', 'nwwwwn', 'nwbwwn', 'nnnnnn'], { n: 'Cobalt', w: 'Nacre', b: 'Brume' });
    for (const [x, y, c] of [[2, 57, 'Or'], [4, 60, 'Or'], [41, 56, 'Ciel'], [42, 60, 'Rose'], [39, 62, 'Or'], [3, 62, 'Tilleul']] as const) { bloc(d, c, x, y, 2, 2); bloc(d, 'Nacre', x, y); }
  },
} satisfies Modele;
