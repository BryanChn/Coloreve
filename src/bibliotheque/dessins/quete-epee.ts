import { ovale, poly, suite } from '../crayon';
import { bloc, face, grille, image } from '../pixels';
import type { Modele } from '../types';

const PAPILLON = ['a.a', 'aba', '.b.', 'a.a'], FLEUR = ['.p.', 'pjp', '.p.', '.t.'];

export default {
  fond: 'Forêt', ...grille(31, 44, 24),
  couleurs: {
    Forêt: '#1d4a4a', Sapin: '#2f7355', Mousse: '#5ba15a', Tilleul: '#b3d668', Lumière: '#fbf3b8', Clairière: '#e2dc83', Écorce: '#5b3a35', Granit: '#6d7390', Pierre: '#a3abc0', Craie: '#e6ebf0',
    Acier: '#83c3dc', Or: '#efb23f', Bronze: '#a5672f', Rubis: '#c93552', Rose: '#f0a0b4', Lavande: '#8d72bd',
  },
  dessiner(d) {
    const h = suite(3);
    // Lumière qui descend entre les arbres
    d.pose('Sapin', ovale(372, 480, 330, 520)); d.pose('Mousse', ovale(372, 460, 250, 460));
    d.pose('Tilleul', poly([330, 0], [414, 0], [640, 860], [104, 860])); d.pose('Clairière', poly([346, 0], [398, 0], [540, 860], [204, 860])); d.pose('Lumière', ovale(372, 400, 120, 330));
    // Troncs et feuillage
    d.symetrie(372, (c) => { d.pose('Écorce', poly([24, 0], [96, 0], [84, 480], [120, 840], [0, 840])); for (const [x, y] of c > 0 ? [[2, 12], [3, 19], [1, 25]] : [[1, 15], [3, 22], [2, 28]]) bloc(d, 'Bronze', x, y, 1, 3); });
    const touffe = (x: number, y: number, l: number) => { for (const [i, j, w, k] of [[1, 0, l - 2, 4], [0, 1, l, 2]]) bloc(d, 'Sapin', x + i, y + j, w, k); for (let i = 0; i < l; i++) { if (i % 2 === 0) bloc(d, 'Mousse', x + i, y + 1 + (i % 4 ? 1 : 0)); if (i % 3 === 1) bloc(d, 'Forêt', x + i, y + 3); } };
    for (const [x, y, l] of [[-2, -1, 9], [24, -1, 9], [6, -2, 7], [18, -2, 7], [-3, 5, 8], [26, 5, 8], [-2, 15, 5], [28, 17, 5]]) touffe(x, y, l);
    // Herbe
    for (let i = 0; i < 31; i++) { const t = 34 + (i * 5) % 3; bloc(d, 'Sapin', i, t, 1, 12); bloc(d, 'Mousse', i, t + 2 + (i % 2), 1, 10); }
    for (let k = 0; k < 26; k++) bloc(d, k % 3 ? 'Tilleul' : 'Sapin', Math.floor(h() * 31), 39 + Math.floor(h() * 5), 1, 1 + (k % 2));
    // Rocher : trois marches, une lune gravée, de la mousse
    face(d, 5, 30, ['......pppp.', '....cppppps', '...cpppppss', '...gpppppgg', '..cppppgggg', '.cppppppppj', '.cpppppjppj', 'cpppppppjjj', 'cpppppppppj', 'ggpppppppgg', 'gggggpggggg'], { c: 'Craie', p: 'Pierre', g: 'Granit', s: 'Granit', j: 'Lavande' });
    for (const [x, y, l] of [[6, 37, 2], [8, 35, 2], [21, 34, 3], [23, 37, 2], [9, 40, 3], [19, 39, 2], [13, 31, 1]]) { bloc(d, 'Mousse', x, y, l); bloc(d, 'Tilleul', x, y - 1); }
    // L'épée : pommeau, fusée, garde en feuilles, lame
    face(d, 8, 4, ['......bo', '.....boj', '.....orr', '.....boj', '......lb', '......lL', '......lb', '......lL', '.oo...lb', 'ojoo..oo', 'obojooor', '.oobooor', '...bboor', '.....bbo'], { o: 'Or', j: 'Lumière', b: 'Bronze', r: 'Rubis', l: 'Lavande', L: 'Rose' });
    for (let j = 18; j < 33; j++) { bloc(d, 'Craie', 13, j, 2); bloc(d, 'Acier', 15, j); bloc(d, 'Pierre', 16, j); bloc(d, 'Granit', 17, j); } for (const j of [19, 23, 27]) bloc(d, 'Lavande', 15, j, 1, 2);
    bloc(d, 'Lumière', 14, 21, 1, 3); bloc(d, 'Granit', 12, 32, 7);
    // Fleurs et papillons
    for (const [x, y, c] of [[1, 38, 'Rose'], [27, 37, 'Lavande'], [4, 40, 'Lavande'], [24, 40, 'Rose'], [12, 40, 'Craie'], [17, 40, 'Rose']] as const) image(d, x, y, FLEUR, { p: c, j: 'Or', t: 'Forêt' });
    image(d, 5, 18, PAPILLON, { a: 'Rose', b: 'Écorce' }); image(d, 22, 21, PAPILLON, { a: 'Acier', b: 'Écorce' }); image(d, 21, 8, PAPILLON, { a: 'Or', b: 'Écorce' });
    for (const [x, y] of [[8, 22], [10, 27], [21, 26], [23, 16], [9, 11]]) bloc(d, 'Craie', x, y);
  },
} satisfies Modele;
