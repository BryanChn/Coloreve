import { courbe, ovale, poly, ruban, sous, suite, type Crayon, type Forme } from '../crayon';
import { bloc, face, grille, image, trame } from '../pixels';
import type { Modele } from '../types';

/** Un géant de pierre couvert de mousse se réveille dans sa vallée. Le plus grand dessin de la bibliothèque. */
const SAPIN = ['....s....', '...sSs...', '...SSs...', '..sSSss..', '..SSsSs..', '.sSsSSss.', '.SSSsSSs.', 'sSsSSsSss', '.SSsSSsS.', 'sSSSsSSss', 'SsSSSsSSs', '....b....', '....b....'];
const OISEAU = ['w...w', '.w.w.', '..w..'], HEROINE = ['...hhh...', '..hhahh..', '..hhhhh..', '..hhhhhh.', '.chhhhcc.', '.cccccccc', 'cccCcccCc', 'cccCcccCc', '.ccCcccCc', '.ccccccc.', '..kk.kk..', '..kk.kk..'];
const RENARD = ['.o...o...', '.oo.oo...', '.ooooo..w', '.ooooo.ow', '..ooo..oo', '..oooo.oo', '.ooooo.o.', '.ooooooo.', '.oo.oo...'];
const FLEUR = ['.p.', 'pjp', '.p.', '.t.', '.t.'];

/** Remplit une forme de pierres de tailles variées, éclairées par la gauche. */
function pierres(d: Crayon, f: Forme, [x0, y0, x1, y1]: number[], tons: string[], joint: string, h: () => number, lumiere: (x: number, y: number) => number) {
  d.dans(f, () => {
    bloc(d, joint, x0, y0, x1 - x0, y1 - y0);
    for (let y = y0; y < y1;) {
      const g = 2 + Math.floor(h() * 2);
      for (let x = x0 - Math.floor(h() * 4); x < x1;) {
        const l = 3 + Math.floor(h() * 4), k = Math.max(0, Math.min(tons.length - 1, Math.round(lumiere(x + l / 2, y) * (tons.length - 1) + (h() - 0.5) * 1.5)));
        bloc(d, tons[k], x, y, l - 1, g); if (h() < 0.42) bloc(d, tons[Math.min(tons.length - 1, k + 1)], x, y, 1 + Math.floor(h() * 2)); if (h() < 0.12) bloc(d, joint, x + 1, y + 1);
        x += l;
      }
      y += g + (h() < 0.6 ? 1 : 0);
    }
  });
}

export default {
  fond: 'Nuit', ...grille(84, 120),
  couleurs: {
    Nuit: '#1f2350', Indigo: '#41408a', Violette: '#7f5bb0', Mauve: '#bb7fc0', Rosée: '#f0a5ad', Abricot: '#fac58a', Lune: '#fff3cf', Glacier: '#8aa3d4', Cime: '#5c6ea8',
    Basalte: '#33324a', Ardoise: '#565a72', Granit: '#7e8596', Pierre: '#a9afb4', Craie: '#d8d9cf', Sapin: '#17453f', Fougère: '#2f7350', Mousse: '#62a04e', Tilleul: '#aecf5c', Lagon: '#2b93a6', Turquoise: '#5fd6cb', Écume: '#d3f6ee',
    Or: '#f3b531', Braise: '#e2622f', Carmin: '#b32a46', Écorce: '#5d3b33', Ocre: '#b58351',
  },
  dessiner(d) {
    const h = suite(44), C = 16;
    // Ciel du soir, deux lunes, nuages
    trame(d, ['Nuit', 'Indigo', 'Violette', 'Mauve', 'Rosée', 'Abricot'], 0, 0, 84, 62, 2);
    d.pose('Mauve', ovale(210, 190, 112)); d.pose('Lune', ovale(210, 190, 90)); for (const [x, y, l] of [[10, 9, 3], [14, 13, 4], [9, 14, 2], [15, 8, 2], [12, 16, 2]]) bloc(d, 'Abricot', x, y, l, 2); d.pose('Glacier', ovale(1130, 110, 46)); d.pose('Écume', ovale(1118, 102, 26));
    for (let k = 0; k < 34; k++) bloc(d, k % 4 ? 'Lune' : 'Turquoise', Math.floor(h() * 84), Math.floor(h() * 22));
    for (const [x, y, l] of [[2, 26, 16], [58, 22, 20], [66, 36, 16], [0, 40, 12]]) { bloc(d, 'Lune', x + 3, y - 2, l - 9); bloc(d, 'Lune', x + 1, y - 1, l - 3); bloc(d, 'Rosée', x, y, l); bloc(d, 'Mauve', x + 2, y + 1, l - 3); for (let i = 0; i < l; i += 3) bloc(d, 'Lune', x + i, y); for (let i = 1; i < l - 3; i += 4) bloc(d, 'Rosée', x + 2 + i, y + 1); }
    // Montagnes
    const mont = (x: number, y: number, l: number) => { d.pose('Glacier', poly([x, y], [x + l, 1000], [x - l, 1000])); d.pose('Cime', poly([x, y], [x + l, 1000], [x + l * 0.15, 1000], [x - l * 0.06, y + 180])); d.pose('Écume', poly([x, y], [x + 62, y + 96], [x + 26, y + 74], [x + 6, y + 120], [x - 22, y + 78], [x - 60, y + 96])); };
    mont(120, 560, 260); mont(1230, 520, 280); mont(330, 660, 220); mont(1030, 640, 230);
    // Forêt au loin
    for (let i = 0; i < 84; i++) { const t = 58 + Math.round(3 * Math.sin(i * 0.5) + 2 * Math.sin(i * 1.7)); bloc(d, 'Fougère', i, t, 1, 70); for (let j = t; j < 84; j++) { const v = (i * 5 + j * 7 + (i * j) % 3) % 13; if (v === 2) bloc(d, 'Sapin', i, j, 1, 2); else if (v === 5 && j % 3 === 0) bloc(d, 'Mousse', i, j); } }
    // Le colosse : épaules, bras, tête
    const tons = ['Ardoise', 'Granit', 'Pierre', 'Craie'], eclat = (cx: number, r: number) => (x: number, y: number) => 0.62 - (x - cx) / (2.4 * r) - (y - 60) / 260;
    const corps = courbe([672, 520], [900, 560], [1020, 700], [940, 960], [930, 1240], [672, 1300], [414, 1240], [404, 960], [324, 700], [444, 560]);
    d.pose('Basalte', courbe([672, 500], [920, 540], [1046, 696], [966, 960], [954, 1260], [672, 1320], [390, 1260], [378, 960], [298, 696], [424, 540])); pierres(d, corps, [16, 30, 68, 84], tons, 'Basalte', h, eclat(42, 26));
    for (const s of [-1, 1]) {
      const X = (v: number) => 672 + s * v, bras = ruban([X(350), 690, 220], [X(494), 880, 176], [X(500), 1050, 176], [X(420), 1200, 190]), main = courbe([X(500), 1160], [X(400), 1110], [X(260), 1130], [X(190), 1210], [X(230), 1300], [X(380), 1330], [X(500), 1290]);
      d.pose('Basalte', ruban([X(350), 690, 260], [X(494), 880, 224], [X(500), 1050, 224], [X(420), 1200, 220])); pierres(d, bras, s < 0 ? [2, 34, 36, 86] : [48, 34, 82, 86], tons, 'Basalte', h, eclat(s < 0 ? 16 : 68, 8));
      d.pose('Basalte', main); pierres(d, main, s < 0 ? [8, 66, 34, 86] : [50, 66, 76, 86], tons.slice(1), 'Basalte', h, eclat(s < 0 ? 24 : 60, 8)); for (const v of [250, 310, 370]) bloc(d, 'Basalte', Math.round(X(v) / C), 75, 1, 7);
    }
    const tete = courbe([672, 250], [830, 270], [920, 380], [910, 540], [830, 680], [672, 720], [514, 680], [434, 540], [424, 380], [514, 270]);
    d.pose('Basalte', courbe([672, 230], [846, 252], [944, 376], [934, 548], [846, 702], [672, 744], [498, 702], [410, 548], [400, 376], [498, 252])); pierres(d, tete, [26, 15, 58, 46], tons, 'Basalte', h, (x, y) => 0.75 - (x - 42) / 50 - (y - 30) / 70);
    // Visage : arcade, yeux de lumière, nez, bouche, runes
    face(d, 29, 26, ['..BBBBBBB.....', '.BPPPPPPPBB..G', 'BPPPPPPPPPPBGP', '.BBBBBBBPPPBGP', '.BttttttBBBBPP', 'BtteeeettBB.PP', 'BteewweetB..PC', 'BtteeeettB.GPC', '.BttttttB..GPC', '..BBBBBB..GPPC', '..........GPPC', '..........BGGP', '...........BBB', '..............', '....BB........', '....BBBBBBBBBB', '.....BGBGBGBGB', '......BBBBBBBB'], { B: 'Basalte', P: 'Pierre', G: 'Granit', C: 'Craie', t: 'Lagon', e: 'Turquoise', w: 'Écume' });
    face(d, 38, 19, ['...tt', '..t.e', '.t.e.', '.t..t', '..tt.', '....t'], { t: 'Turquoise', e: 'Écume' });
    // Cœur de lumière dans la poitrine
    d.pose('Basalte', ovale(672, 910, 112)); d.pose('Lagon', ovale(672, 910, 92)); d.pose('Turquoise', ovale(672, 910, 66)); d.pose('Écume', ovale(672, 910, 34)); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; bloc(d, k % 2 ? 'Turquoise' : 'Lagon', Math.round(41.5 + 9 * Math.cos(a)), Math.round(56.5 + 9 * Math.sin(a)), 1, 1); }
    for (const [x, y] of [[24, 54], [58, 52], [28, 68], [55, 68], [14, 58], [69, 60]]) image(d, x, y, ['tt.', '.t.', 'ttt', 't..'], { t: 'Turquoise' });
    // Mousse, lianes et petits arbres sur la tête et les épaules
    const mousse = (cx: number, cy: number, l: number, e: number, pend = 5) => { for (let i = -l; i <= l; i++) { const t = Math.round(cy + (i * i * e) / (l * l)), b = 2 + ((i * i * 3 + i * 7 + 900) % pend); for (let j = 0; j < b; j++) bloc(d, j === 0 ? 'Tilleul' : (i * 3 + j * 5 + 90) % 7 < 3 ? 'Fougère' : 'Mousse', cx + i, t + j); if ((i + 90) % 4 === 0) bloc(d, 'Mousse', cx + i, t - 1); } };
    mousse(42, 14, 15, 8, 6); mousse(19, 37, 9, 5); mousse(65, 37, 9, 5); mousse(21, 72, 6, 2, 4); mousse(63, 72, 6, 2, 4);
    const E = { s: 'Fougère', S: 'Tilleul', b: 'Écorce' }, S = { s: 'Sapin', S: 'Mousse', b: 'Écorce' }; image(d, 38, 2, SAPIN, S); image(d, 31, 6, SAPIN, E); image(d, 45, 5, SAPIN, E); image(d, 13, 26, SAPIN, S); image(d, 64, 25, SAPIN, S); image(d, 20, 28, SAPIN, E);
    for (const [x, y, n] of [[29, 22, 12], [56, 21, 14], [14, 44, 9], [71, 43, 12], [24, 42, 8], [61, 41, 7]]) for (let j = 0; j < n; j++) { bloc(d, j % 3 ? 'Fougère' : 'Tilleul', x + (j % 4 > 1 ? 1 : 0), y + j); if (j % 5 === 3) bloc(d, 'Rosée', x + (j % 4 > 1 ? 0 : 1), y + j); }
    for (const [x, y] of [[14, 14], [70, 16], [6, 47], [76, 48], [60, 13]]) image(d, x, y, OISEAU, { w: x % 4 ? 'Lune' : 'Nuit' });
    // Rivière et cascade au premier plan
    for (let i = 0; i < 84; i++) { const t = 83 + Math.round(2 * Math.sin(i * 0.4)); for (let j = t; j < 104; j++) { const v = ((i >> 1) + j * 5 + (j >> 2) * 3) % 13; bloc(d, j === t ? 'Écume' : v < 3 ? 'Turquoise' : v === 6 ? 'Écume' : v < 11 ? 'Lagon' : 'Cime', i, j); } }
    const herbe = (x: number, y: number, l: number, b: number) => { for (let i = 0; i < l; i++) { const t = y + ((i * 7) % 3), u = x + i; bloc(d, 'Fougère', u, t, 1, b - t); bloc(d, i % 2 ? 'Tilleul' : 'Mousse', u, t); for (let j = t + 1; j < b; j++) { const v = (u * 7 + j * 11 + ((u * j) % 5)) % 23; if (v < 3) bloc(d, 'Mousse', u, j, 1, 2); else if (v === 5) bloc(d, 'Tilleul', u, j); else if (v === 8) bloc(d, 'Sapin', u, j, 2); } } };
    herbe(0, 88, 20, 120); herbe(66, 89, 18, 120); d.pose('Basalte', sous([[-20, 1690], [220, 1590], [480, 1560], [700, 1590], [980, 1560], [1200, 1620], [1370, 1680]])); herbe(0, 102, 84, 120);
    // Pierres du gué
    for (const [x, y] of [[24, 93], [31, 96], [38, 92], [46, 96], [54, 93], [60, 97]]) { bloc(d, 'Craie', x + 1, y - 1, 3); bloc(d, 'Pierre', x, y, 5); bloc(d, 'Ardoise', x, y + 1, 5); bloc(d, 'Mousse', x + 1 + (x % 3), y - 1); }
    // Chemin, aventurière de dos et renard
    for (let j = 103; j < 120; j++) { const l = 4 + Math.floor((j - 103) / 2.2), c = 42 - Math.round((j - 103) / 5); for (let i = -l; i < l; i++) { const v = (i * 5 + j * 3 + 200) % 11; bloc(d, v < 2 ? 'Abricot' : v === 6 ? 'Écorce' : 'Ocre', c + i, j); } }
    image(d, 36, 101, HEROINE, { h: 'Braise', a: 'Or', c: 'Carmin', C: 'Écorce', k: 'Basalte' }); bloc(d, 'Écorce', 46, 98, 1, 16); image(d, 45, 95, ['.e.', 'ete', '.e.'], { e: 'Or', t: 'Lune' }); image(d, 26, 105, RENARD, { o: 'Braise', w: 'Lune' });
    for (const [x, y, k] of [[-2, 86, 0], [6, 91, 1], [73, 85, 1], [66, 92, 0], [78, 93, 0], [-3, 98, 1]]) image(d, x, y, SAPIN, k ? S : E);
    for (const [x, y, c] of [[14, 107, 'Rosée'], [20, 113, 'Lune'], [6, 113, 'Carmin'], [58, 107, 'Mauve'], [65, 112, 'Rosée'], [73, 109, 'Lune'], [79, 113, 'Carmin'], [54, 114, 'Lune'], [12, 115, 'Mauve']] as const) image(d, x, y, FLEUR, { p: c, j: 'Or', t: 'Sapin' });
    for (const [x, y] of [[10, 80], [22, 88], [52, 86], [70, 80], [33, 90], [48, 90], [28, 100], [57, 101], [15, 95], [68, 101]]) bloc(d, 'Or', x, y);
  },
} satisfies Modele;
