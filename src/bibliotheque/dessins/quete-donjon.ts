import { suite, type Crayon } from '../crayon';
import { bloc, face, grille, image } from '../pixels';
import type { Modele } from '../types';

/** Un donjon vu de dessus, comme dans les vieux jeux d'aventure : six salles, six ambiances. */
const COFFRE = ['oooooo', 'obbbbo', 'obbbbo', 'ooyyoo', 'nbyybn', 'nbbbbn', 'nnnnnn'], TORCHE = ['.y.', 'yjy', '.y.', '.b.', '.b.'];
const CHAMPI = ['.rrr.', 'rwrwr', '.ccc.', '..c..'], CRISTAL = ['..e..', '.eab.', '.eab.', 'eeabb', 'eaabb', 'eaabb', '.abb.'];
const NENUPHAR = ['.gg.', 'ggGg', '.Gg.'], POT = ['.bbb.', '..n..', '.bbb.', 'booob', 'bbbbb', '.nnn.'];
const HEROINE = ['..hhh..', '.hhahh.', '.hsssh.', '.sksks.', '.hsssh.', '.cjjjc.', 'ccttttc'.slice(0, 7), 'scttts.', '.cbbbc.', '..k.k..'];
const RENARD = ['o...o..', 'ooooo..', 'okoko.o', '.wkw.oo', '.ooooow', '.o.o...'];
const CHAUVE = ['n.....n', 'nn.n.nn', 'nnnnnnn', '.nrnrn.', '...n...'];
const CLE = ['.oo.', 'o..o', '.oo.', '.o..', '.oo.', '.o..', '.oo.'];

function salle(d: Crayon, x: number, y: number, l: number, h: number, [clair, moyen, fonce]: [string, string, string], motif: (i: number, j: number) => number) {
  // Murs en briques, puis dalles
  bloc(d, 'Encre', x, y, l, h);
  for (let j = 0; j < 5; j++) for (let i = -1; i < l; i += 4) { const u = Math.max(0, i + (j % 2 ? 2 : 0)), v = Math.min(l, i + (j % 2 ? 2 : 0) + 3); if (v > u && j < 4) bloc(d, j === 0 ? 'Craie' : (i + j * 3) % 5 ? 'Pierre' : 'Brume', x + u, y + j, v - u); }
  for (let j = 5; j < h; j++) for (let i = 1; i < l - 1; i++) bloc(d, [clair, moyen, fonce][motif(i - 1, j - 5)], x + i, y + j);
  bloc(d, fonce, x + 1, y + 5, l - 2);
  for (let j = 5; j < h; j++) for (const u of [0, l - 1]) bloc(d, j % 4 === 3 ? 'Encre' : j % 8 < 4 ? 'Pierre' : 'Brume', x + u, y + j);
}

export default {
  fond: 'Encre', ...grille(64, 91),
  couleurs: {
    Encre: '#1b1830', Ardoise: '#3a3560', Pierre: '#665f8e', Brume: '#978fbb', Craie: '#ece7f2', Sable: '#e2c48e', Ocre: '#bd8f56', Terre: '#7d5438', Noyer: '#4b2f2c', Or: '#f6b833', Flamme: '#fce67a',
    Braise: '#ee6f2d', Lave: '#c2292f', Grenat: '#701c3a', Rose: '#ef8fae', Mauve: '#9a4fb0', Feuille: '#58a34b', Sapin: '#24604a', Tilleul: '#b0d458', Lagon: '#2b8fb0', Cobalt: '#28559f', Glace: '#8fd8ea', Peau: '#f6c9a2',
  },
  dessiner(d) {
    const h = suite(9), K = { o: 'Or', b: 'Terre', n: 'Noyer', y: 'Flamme' }, T = { y: 'Braise', j: 'Flamme', b: 'Terre' };
    const torche = (x: number, y: number) => image(d, x, y, TORCHE, T);
    // 1. La salle du trésor
    salle(d, 0, 0, 31, 29, ['Sable', 'Ocre', 'Terre'], (i, j) => (i % 4 === 3 || j % 4 === 3 ? 1 : (i >> 2) * 7 % 5 === (j >> 2) % 5 ? 2 : 0));
    face(d, 5, 9, ['rrrrrrrrrrr', 'rooooooooor', 'rorgrgrgrgr'.slice(0, 11), 'rogrrrrrrrr', 'rorrgrgrgrg', 'rogrrrrrrrr', 'rorrgrgrgrg', 'rogrrrrrrrr', 'rorrgrgrgrg', 'rogrrrrrrrr', 'rorgrgrgrgr', 'rooooooooor', 'rrrrrrrrrrr'], { r: 'Lave', o: 'Or', g: 'Grenat' });
    image(d, 12, 11, COFFRE, K); image(d, 3, 7, COFFRE, K); image(d, 22, 7, COFFRE, K); for (const x of [2, 13, 26]) torche(x, 0);
    for (const [x, y] of [[8, 19], [10, 20], [19, 19], [17, 20], [21, 18], [11, 18], [3, 16], [27, 17], [4, 24], [25, 24]]) { bloc(d, 'Flamme', x, y); bloc(d, 'Or', x + 1, y); } image(d, 2, 21, POT, { b: 'Mauve', n: 'Grenat', o: 'Rose' }); image(d, 24, 21, POT, { b: 'Lagon', n: 'Cobalt', o: 'Glace' });
    // 2. La salle des eaux
    salle(d, 33, 0, 31, 29, ['Brume', 'Pierre', 'Ardoise'], (i, j) => ((i >> 1) + (j >> 1)) % 2 ? 0 : (i * 3 + j) % 11 ? 1 : 2);
    for (let j = 9; j < 25; j++) for (let i = 37; i < 60; i++) if (Math.hypot((i - 48) / 11.5, (j - 16.5) / 8) < 1.05) bloc(d, Math.hypot((i - 48) / 11.5, (j - 16.5) / 8) > 0.92 ? 'Craie' : (i + 2 * j) % 9 < 2 ? 'Glace' : (i * 2 + j * 5) % 13 < 3 ? 'Cobalt' : 'Lagon', i, j);
    for (const [x, y] of [[40, 13], [53, 12], [42, 20], [54, 18]]) image(d, x, y, NENUPHAR, { g: 'Feuille', G: 'Tilleul' }); for (const [x, y] of [[41, 13], [55, 18]]) { bloc(d, 'Rose', x, y - 1, 2); bloc(d, 'Craie', x, y); }
    face(d, 44, 9, ['...cc', '..cpp', '.cpgg', '.cpgp', '.cpgg', '..cpp', '..app', '..aaa', '.aawa', 'aaawa'].map((l) => l.slice(0, 5)), { c: 'Craie', p: 'Pierre', g: 'Glace', a: 'Cobalt', w: 'Craie' });
    for (const [x, y] of [[36, 4], [59, 4]]) { for (let j = 0; j < 20; j++) { bloc(d, j % 3 ? 'Feuille' : 'Tilleul', x + (j % 4 > 1 ? 1 : 0), y + j); if (j % 5 === 2) bloc(d, 'Rose', x + 1 - (j % 4 > 1 ? 1 : 0), y + j); } } torche(47, 0);
    // 3. Le jardin oublié
    salle(d, 0, 31, 31, 29, ['Feuille', 'Sapin', 'Tilleul'], (i, j) => { const v = (i * 7 + j * 13 + ((i * j) % 5)) % 17; return v < 2 ? 1 : v === 6 ? 2 : 0; });
    for (let k = 0; k < 8; k++) { const x = 3 + k * 3, y = 39 + Math.round(3 * Math.sin(k)); bloc(d, 'Sapin', x, y + 1, 1, 2); bloc(d, ['Rose', 'Craie', 'Or'][k % 3], x - 1, y); bloc(d, ['Rose', 'Craie', 'Or'][k % 3], x + 1, y); bloc(d, ['Rose', 'Craie', 'Or'][k % 3], x, y - 1); bloc(d, 'Braise', x, y); }
    face(d, 9, 42, ['...ggGg', '.ggGggg', 'gGgggGg', 'ggggGgg', 'gGggggG', '.gggGgg', '..gGggg', '.....bb', '.....nb', '....nbb', '...nbnb'], { g: 'Sapin', G: 'Tilleul', b: 'Terre', n: 'Noyer' }); for (const [x, y] of [[12, 44], [18, 45], [15, 43], [11, 47], [19, 47], [15, 47]]) bloc(d, 'Lave', x, y);
    image(d, 2, 53, CHAMPI, { r: 'Lave', w: 'Craie', c: 'Sable' }); image(d, 24, 45, CHAMPI, { r: 'Mauve', w: 'Rose', c: 'Craie' }); image(d, 23, 54, CHAMPI, { r: 'Lave', w: 'Craie', c: 'Sable' }); image(d, 3, 46, CHAMPI, { r: 'Mauve', w: 'Rose', c: 'Craie' });
    for (let i = 1; i < 30; i += 3) { bloc(d, 'Sapin', i, 32, 2, 2 + (i % 4)); bloc(d, 'Tilleul', i, 33 + (i % 2)); }
    // 4. La salle de lave
    salle(d, 33, 31, 31, 29, ['Ardoise', 'Encre', 'Pierre'], (i, j) => (i % 5 === 4 || j % 4 === 3 ? 1 : (i * j) % 7 === 3 ? 2 : 0));
    for (let j = 37; j < 60; j++) for (let i = 34; i < 63; i++) { const r = 39 + Math.round(2 * Math.sin(j / 2)), q = 57 + Math.round(2 * Math.sin(j / 2.6)); if (i < r || i > q) { const v = (i * 5 + j * 3) % 11; bloc(d, i === r - 1 || i === q + 1 ? 'Flamme' : v < 2 ? 'Or' : v < 6 ? 'Braise' : 'Lave', i, j); } }
    face(d, 41, 40, ['.....hh', '....hrr', '.o.hrrr', '.ohrrrr', '.hrrrrr', 'hrryyrr', 'hrykyrr', 'hrryyrr', 'hrrrrrr', '.hrrwnn', '.hrrnnn', '..hrrwn', '..hhrrr', '.hh.hhh'], { h: 'Grenat', r: 'Lave', y: 'Flamme', k: 'Encre', o: 'Or', w: 'Craie', n: 'Encre' }); bloc(d, 'Braise', 46, 42, 3); bloc(d, 'Braise', 46, 47, 3); torche(36, 31); torche(47, 31); torche(58, 31);
    for (const x of [43, 47, 51]) face(d, x, 56, ['.g', 'gr', 'gg'], { g: 'Pierre', r: 'Brume' });
    // 5. La grotte de cristal
    salle(d, 0, 62, 31, 29, ['Cobalt', 'Ardoise', 'Lagon'], (i, j) => { const v = ((i >> 1) * 3 + (j >> 1) * 5) % 13; return v < 4 ? 1 : v < 6 ? 2 : 0; });
    for (const [x, y, c] of [[2, 68, 0], [8, 66, 1], [22, 67, 0], [25, 73, 1], [3, 78, 1], [23, 82, 0], [10, 82, 1]] as const) image(d, x, y, CRISTAL, c ? { e: 'Craie', a: 'Rose', b: 'Mauve' } : { e: 'Craie', a: 'Glace', b: 'Lagon' });
    for (const [x, y] of [[13, 65], [19, 72], [4, 74]]) image(d, x, y, CHAUVE, { n: 'Encre', r: 'Lave' }); image(d, 15, 75, CLE, { o: 'Or' }); for (const [x, y] of [[13, 74], [20, 77], [13, 81], [19, 80]]) bloc(d, 'Flamme', x, y);
    // 6. L'entrée
    salle(d, 33, 62, 31, 29, ['Pierre', 'Ardoise', 'Brume'], (i, j) => (j % 3 === 2 || (i + (j % 6 > 2 ? 2 : 0)) % 6 === 5 ? 1 : (i * 5 + j * 7) % 19 < 3 ? 2 : 0));
    for (let j = 67; j < 91; j++) { bloc(d, 'Grenat', 45, j, 7); bloc(d, 'Or', 45, j); bloc(d, 'Or', 51, j); if (j % 3 === 0) bloc(d, 'Rose', 48, j); else if (j % 3 === 1) { bloc(d, 'Lave', 47, j); bloc(d, 'Lave', 49, j); } }
    image(d, 45, 76, HEROINE, { h: 'Braise', a: 'Or', s: 'Peau', k: 'Encre', c: 'Lave', j: 'Flamme', t: 'Lagon', b: 'Noyer' }); image(d, 54, 80, RENARD, { o: 'Braise', k: 'Encre', w: 'Craie' });
    for (const x of [36, 58]) { face(d, x, 66, ['cc', '.p', '.p', 'cp', '.p', '.p', '.p', 'pp', 'cc'].map((l) => l), { c: 'Craie', p: 'Brume' }); image(d, x - 1, 82, POT, { b: 'Ocre', n: 'Terre', o: 'Sable' }); } torche(40, 62); torche(54, 62);
    // Portes et escaliers entre les salles
    const porte = (x: number, y: number) => { for (let j = 0; j < 12; j++) bloc(d, j % 2 ? 'Ocre' : 'Sable', x, y + j, 5); for (const u of [x - 1, x + 5]) for (let j = 0; j < 12; j += 1) bloc(d, j % 3 ? 'Noyer' : 'Or', u, y + j); };
    const passage = (y: number) => { for (let i = 29; i < 35; i++) bloc(d, i % 2 ? 'Ocre' : 'Sable', i, y, 1, 4); bloc(d, 'Or', 29, y - 1, 6); bloc(d, 'Or', 29, y + 4, 6); };
    porte(13, 25); porte(45, 25); porte(13, 56); passage(14); passage(47); passage(78); bloc(d, 'Terre', 45, 56, 7, 12); for (let j = 56; j < 67; j++) for (let i = 45; i < 52; i++) bloc(d, i === 45 || i === 51 ? 'Or' : j % 2 ? 'Noyer' : 'Terre', i, j); for (const [x, y] of [[46, 58], [48, 58], [50, 58], [46, 62], [50, 62]]) bloc(d, 'Craie', x, y); image(d, 47, 60, ['.o.', 'ono', '.n.', 'ooo'], { o: 'Or', n: 'Encre' });
    for (let k = 0; k < 14; k++) bloc(d, 'Craie', 34 + Math.floor(h() * 28), 68 + Math.floor(h() * 22));
  },
} satisfies Modele;
