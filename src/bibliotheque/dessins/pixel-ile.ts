import { courbe, ovale, suite } from '../crayon';
import { bloc, CARRE, image } from '../pixels';
import type { Modele } from '../types';

const PALMIER = ['.gg.gg.', 'gGGgGGg', 'g.gbg.g', '..Gb...', '...b...', '...b...'], ARBRE = ['.ggg.', 'gGgGg', 'gGGgg', 'ggGgg', '.ggg.', '..b..'], SAPIN = ['..g..', '.gGg.', '.gGg.', 'gGGgg', '..b..'];
const MAISON = ['..rrrrr..', '.rRrRrRr.', 'rRrRrRrRr', 'rrrrrrrrr', '.wwwwwww.', '.wjwbwjw.', '.wwwbwww.'];
const TEMPLE = ['.....t.....', '...ttttt...', '.ttttottttt', 'wwwwwwwwwww', '.w.w.w.w.w.', '.w.w.w.w.w.', '.w.w.w.w.w.', 'wwwwwwwwwww'];
const BATEAU = ['....m....', '...wm....', '..wwmr...', '.wwwmrr..', '....m....', 'bbbbbbbbb', '.bBbBbBb.', '..bbbbb..'];
const COFFRE = ['.ccc.', 'cococ', 'ccjcc', 'ccccc'];

export default {
  fond: 'Large', carre: CARRE,
  couleurs: {
    Large: '#234a86', Vague: '#3a7fc0', Lagon: '#4fc0c8', Écume: '#e4f6ee', Sable: '#f3d793', Dune: '#d9a75d', Prairie: '#8cc152', Pré: '#5f9e44', Forêt: '#2b6b46', Écorce: '#73462f',
    Roche: '#7c7488', Lave: '#ef5a2f', Braise: '#f9a938', Basalte: '#443a55', Tuile: '#c2394a', Corail: '#ef8b85', Chaux: '#fdf6e2', Jaune: '#fae266', Nuit: '#241d3a', Lilas: '#b08fd8',
  },
  dessiner(d) {
    const h = suite(31);
    for (let j = 0; j < 64; j++) for (let i = 0; i < 45; i++) if ((i * 2 + j * 5) % 13 < 2) bloc(d, 'Vague', i, j); 
    const cote: [number, number][] = [[350, 70], [520, 90], [640, 190], [660, 330], [610, 440], [650, 570], [640, 740], [540, 880], [380, 930], [220, 890], [100, 790], [70, 640], [130, 520], [80, 390], [90, 230], [200, 110]];
    const ile = (k: number) => courbe(...cote.map(([x, y]) => [360 + (x - 360) * k, 500 + (y - 500) * k] as [number, number]));
    d.pose('Vague', ile(1.14)); d.pose('Lagon', ile(1.08)); d.pose('Écume', ile(1)); d.pose('Sable', ile(0.96)); 
    const dans = ile(0.95); d.dans(dans, () => { for (let k = 0; k < 90; k++) bloc(d, 'Dune', Math.floor(h() * 45), Math.floor(h() * 64)); }); 
    d.pose('Pré', ile(0.83)); d.dans(ile(0.8), () => { for (let j = 4; j < 60; j++) for (let i = 4; i < 42; i++) { const r = h(); if (r < 0.2) bloc(d, 'Prairie', i, j, r < 0.08 ? 2 : 1); else if (r > 0.975) bloc(d, ['Corail', 'Jaune', 'Lilas', 'Chaux'][(i + j) % 4], i, j); } });
    // Volcan
    d.pose('Roche', courbe([230, 330, 1], [310, 150], [350, 120, 1], [430, 120, 1], [470, 150], [560, 330, 1])); d.dans(courbe([230, 330, 1], [310, 150], [350, 120, 1], [430, 120, 1], [470, 150], [560, 330, 1]), () => { for (let j = 7; j < 21; j++) for (let i = 14; i < 36; i++) if (i > 25 + (j % 3) && (i + j) % 4) bloc(d, 'Basalte', i, j); else if ((i * 3 + j * 2) % 9 === 0) bloc(d, 'Lilas', i, j); });
    bloc(d, 'Lave', 21, 7, 7, 2); for (const [x, y, l] of [[22, 7, 2], [25, 8, 2]]) bloc(d, 'Braise', x, y, l); for (const [x, y, n] of [[22, 9, 6], [25, 9, 9], [27, 9, 4]]) for (let k = 0; k < n; k++) bloc(d, k % 3 === 1 ? 'Braise' : 'Lave', x + (k > 3 ? 1 : 0), y + k);
    for (const [x, y, l] of [[23, 3, 4], [21, 1, 5], [26, 0, 6], [25, 5, 3]]) { bloc(d, 'Chaux', x, y, l, 2); bloc(d, 'Lilas', x + 1, y + 1, l - 2); }
    // Rivière, lac, ponts
    let x = 30; for (let j = 21; j < 60; j++) { x += [0, -1, 0, 0, -1, 0, 1, 0][(j * 3) % 8]; bloc(d, 'Lagon', x, j, 3); bloc(d, (j % 3) ? 'Vague' : 'Écume', x + (j % 3), j); if (j === 30 || j === 48) for (let i = -1; i < 4; i++) { bloc(d, i % 2 ? 'Écorce' : 'Dune', x + i, j - 1, 1, 3); } }
    d.pose('Lagon', ovale(212, 640, 72, 50)); for (let j = 37; j < 43; j++) for (let i = 9; i < 18; i++) if ((i + j * 2) % 5 === 0) d.dans(ovale(212, 640, 66, 46), () => bloc(d, 'Écume', i, j)); for (const [u, v] of [[11, 39], [15, 41]]) { bloc(d, 'Forêt', u, v, 2); bloc(d, 'Corail', u, v - 1); }
    // Sentier
    for (let i = 10; i < 37; i++) { const y = 30 + Math.round(1.6 * Math.sin(i / 3)); if (i < 26 || i > 30) bloc(d, i % 3 ? 'Sable' : 'Dune', i, y, 1, 2); } for (let j = 31; j < 53; j++) bloc(d, j % 3 ? 'Sable' : 'Dune', 20 + Math.round(1.5 * Math.sin(j / 3)), j, 2);
    // Lieux
    const M = { r: 'Tuile', R: 'Corail', w: 'Chaux', j: 'Jaune', b: 'Écorce' }; image(d, 7, 23, MAISON, M); image(d, 32, 32, MAISON, { ...M, r: 'Large', R: 'Vague' }); image(d, 23, 40, MAISON.map((l) => l.slice(1)), { ...M, r: 'Basalte', R: 'Lilas' });
    image(d, 10, 45, TEMPLE, { t: 'Braise', o: 'Tuile', w: 'Chaux' }); image(d, 34, 44, COFFRE, { c: 'Écorce', o: 'Braise', j: 'Jaune' });
    for (const [u, v] of [[6, 14], [9, 17], [36, 13], [37, 19], [12, 12], [34, 23], [5, 32], [27, 34]]) image(d, u, v, SAPIN, { g: 'Forêt', G: 'Prairie', b: 'Écorce' });
    for (const [u, v] of [[14, 33], [24, 24], [17, 23], [35, 26], [24, 49], [31, 49], [6, 40]]) image(d, u, v, ARBRE, { g: 'Forêt', G: 'Pré', b: 'Écorce' });
    for (const [u, v] of [[10, 53], [18, 53], [28, 52], [4, 45]]) image(d, u, v, PALMIER, { g: 'Forêt', G: 'Prairie', b: 'Écorce' });
    // Mer : bateau, tentacule, rose des vents
    image(d, 0, 54, BATEAU, { m: 'Nuit', w: 'Chaux', r: 'Tuile', b: 'Écorce', B: 'Dune' }); image(d, 35, 0, ['..n..n..', '..c..c..', '.cCccCc.', 'cCccccCc', '.c.cc.c.'], { n: 'Nuit', c: 'Tuile', C: 'Corail' });
    image(d, 37, 56, ['...r...', '...r...', '..wrw..', 'bbbjbbb', '..wrw..', '...w...', '...w...'], { r: 'Tuile', w: 'Chaux', b: 'Jaune', j: 'Nuit' }); image(d, 0, 1, ['..vvv..', '.vVVVv.', 'vVwVVVv', 'vVVVVvv', 'V.V.V.V'], { v: 'Lilas', V: 'Corail', w: 'Nuit' });
  },
} satisfies Modele;
