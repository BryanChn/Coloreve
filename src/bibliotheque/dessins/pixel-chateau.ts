import { ovale, poly, suite } from '../crayon';
import { bloc, CARRE, image, trame } from '../pixels';
import type { Modele } from '../types';

const SAPIN = ['...s...', '..sSs..', '..SSs..', '.sSSss.', '.SSsSs.', 'sSSSsss', '.SsSSs.', 'SSSsSss', 'SsSSSsS', '...b...'];

export default {
  fond: 'Nuit', carre: CARRE,
  couleurs: {
    Nuit: '#2a2456', Violette: '#5b3b86', Magenta: '#a3457f', Corail: '#e5695f', Pêche: '#f8a968', Soleil: '#fde08a', Nacre: '#fdf3e3', Brume: '#c5b2d6',
    Pierre: '#8f86a8', Ardoise: '#5a5478', Toit: '#3d74a6', Azur: '#7fb9d9', Fanion: '#c6283e', Sapin: '#22564f', Mousse: '#3f8a58', Herbe: '#8cbb55', Écorce: '#6d4436', Sentier: '#d7a873', Eau: '#2f8f9d',
  },
  dessiner(d) {
    const h = suite(5);
    trame(d, ['Nuit', 'Violette', 'Magenta', 'Corail', 'Pêche', 'Soleil'], 0, 0, 45, 38);
    for (const [x, y] of [[3, 2], [9, 5], [15, 1], [21, 4], [28, 1], [34, 3], [41, 2], [6, 9], [38, 8], [43, 7], [12, 8]]) bloc(d, 'Nacre', x, y);
    // Soleil bas et nuages
    d.pose('Soleil', ovale(560, 470, 90)); d.pose('Nacre', ovale(560, 470, 62));
    for (const [x, y, l] of [[1, 13, 9], [31, 12, 11], [4, 22, 8], [35, 20, 9]]) { bloc(d, 'Nacre', x + 2, y - 1, l - 5); bloc(d, 'Nacre', x, y, l); bloc(d, 'Brume', x + 1, y + 1, l - 1); for (let i = 0; i < l; i += 2) bloc(d, 'Nacre', x + i, y + 1); }
    // Montagnes
    for (const [x, y, l] of [[60, 420, 180], [230, 390, 190], [640, 430, 200], [440, 420, 180]]) { d.pose('Brume', poly([x, y], [x + l, 660], [x - l, 660])); d.pose('Pierre', poly([x, y], [x + l, 660], [x + l * 0.1, 660])); d.pose('Nacre', poly([x, y], [x + 44, y + 58], [x + 8, y + 40], [x - 44, y + 58])); }
    // Colline du château
    for (let i = 0; i < 45; i++) bloc(d, 'Sapin', i, 38 + ((i * 7) % 3), 1, 14);
    d.pose('Mousse', ovale(360, 830, 330, 250)); for (let i = 0; i < 70; i++) { const x = 4 + Math.floor(h() * 37), y = 38 + Math.floor(h() * 12); bloc(d, i % 3 ? 'Herbe' : 'Sapin', x, y, i % 4 ? 1 : 2); }
    // Château : tours, murs, créneaux
    const tour = (x: number, y: number, l: number, bas: number, toit: number) => {
      bloc(d, 'Pierre', x, y, l, bas - y); bloc(d, 'Ardoise', x + l - 1, y, 1, bas - y); bloc(d, 'Nacre', x, y, 1, bas - y);
      for (let j = y + 1; j < bas; j++) for (let i = 1; i < l - 1; i++) if ((i * 2 + j * 3) % 7 === 0) bloc(d, 'Brume', x + i, j);
      for (let j = 0; j < toit; j++) { const m = Math.floor((j * (l / 2 + 1)) / toit); const c = x + (l - 1) / 2; bloc(d, 'Toit', Math.round(c - m), y - toit + j, 2 * m + 1); for (let i = -m; i <= m; i++) if ((i + j) % 2 === 0 && i < m) bloc(d, i < 0 ? 'Azur' : 'Toit', Math.round(c + i), y - toit + j); }
      const c = x + (l - 1) / 2; bloc(d, 'Écorce', c, y - toit - 4, 1, 4); bloc(d, 'Fanion', c + 1, y - toit - 4, 3, 1); bloc(d, 'Fanion', c + 1, y - toit - 3, 2, 1);
      bloc(d, 'Nuit', c, y + 2, 1, 2); bloc(d, 'Soleil', c, y + 3);
    };
    tour(20, 18, 5, 40, 7); tour(12, 26, 5, 42, 6); tour(28, 26, 5, 42, 6);
    bloc(d, 'Pierre', 14, 32, 17, 11); for (let j = 32; j < 43; j++) for (let i = 14; i < 31; i++) if ((i + j * 2) % 5 === 0) bloc(d, 'Brume', i, j); else if ((i * 3 + j) % 11 === 0) bloc(d, 'Ardoise', i, j);
    for (let i = 14; i < 31; i += 2) bloc(d, 'Nacre', i, 31);
    tour(9, 31, 5, 45, 5); tour(31, 31, 5, 45, 5);
    bloc(d, 'Ardoise', 19, 36, 7, 7); bloc(d, 'Écorce', 20, 37, 5, 6); for (const [x, y] of [[20, 37], [24, 37], [22, 39], [20, 41], [24, 41]]) bloc(d, 'Sentier', x, y); bloc(d, 'Soleil', 23, 40);
    for (const x of [16, 28]) { bloc(d, 'Nuit', x, 34, 1, 2); bloc(d, 'Soleil', x, 35); bloc(d, 'Fanion', x, 37, 1, 3); bloc(d, 'Soleil', x, 38); }
    // Sentier
    for (let j = 43; j < 64; j++) { const c = 22 + Math.round(4 * Math.sin((j - 43) / 4)), l = 2 + Math.floor((j - 43) / 5); bloc(d, 'Sentier', c - l + 1, j, 2 * l); for (let i = 0; i < 2 * l; i++) if ((i * 3 + j * 5) % 7 === 0) bloc(d, 'Pêche', c - l + 1 + i, j); else if ((i * 5 + j * 2) % 13 === 0) bloc(d, 'Écorce', c - l + 1 + i, j); }
    // Douves et pont
    for (let j = 50; j < 54; j++) for (let i = 0; i < 45; i++) bloc(d, (i + j * 3) % 6 < 2 ? 'Azur' : (i * 2 + j) % 9 === 0 ? 'Nacre' : 'Eau', i, j);
    for (let i = 20; i < 33; i++) { bloc(d, i % 2 ? 'Écorce' : 'Sentier', i, 50, 1, 4); } bloc(d, 'Nuit', 19, 49, 1, 5); bloc(d, 'Nuit', 33, 49, 1, 5);
    // Premier plan
    for (let j = 54; j < 64; j++) for (let i = 0; i < 45; i++) { const c = 22 + Math.round(4 * Math.sin((j - 43) / 4)), l = 2 + Math.floor((j - 43) / 5); if (i <= c - l || i > c + l) bloc(d, h() < 0.12 ? 'Herbe' : h() < 0.1 ? 'Sapin' : 'Mousse', i, j); }
    const clef = { s: 'Sapin', S: 'Mousse', b: 'Écorce' };
    for (const [x, y] of [[0, 41], [6, 43], [37, 42], [32, 40]]) image(d, x, y, SAPIN, { ...clef, S: 'Herbe' }); image(d, 1, 52, SAPIN, clef); image(d, 36, 53, SAPIN, clef); image(d, 8, 54, SAPIN, { ...clef, S: 'Herbe' });
    for (const [x, y, c] of [[16, 58, 'Fanion'], [4, 63, 'Soleil'], [34, 57, 'Nacre'], [43, 62, 'Fanion'], [33, 62, 'Soleil'], [17, 62, 'Nacre']] as const) { bloc(d, c, x - 1, y); bloc(d, c, x + 1, y); bloc(d, c, x, y - 1); bloc(d, 'Pêche', x, y); }
  },
} satisfies Modele;
