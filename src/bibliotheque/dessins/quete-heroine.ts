import { ovale, suite } from '../crayon';
import { bloc, face, grille, image, trame } from '../pixels';
import type { Modele } from '../types';

const RENARD = [
  '.n.......n....', '.on.....no....', '.oRo...oRo....', '.oooooooooo...', '.ooooooooooo..', '.oonoooonoo...', '.wwnoooonww...', '..wwwoowwww...', '...wwnnwww....', '....wwwwoo..o.',
  '...oowwwooo.oo', '...owwwwooooow', '...owwwwoooooo', '...oowwooooroo', '...oowoooorooo', '...oo.oooorro.', '...nn.nnooo...',
];
const CHAMPI = ['.rwr.', 'rrrwr', '.ccc.', '..c..'];

export default {
  fond: 'Nuit', ...grille(36, 51, 20),
  couleurs: {
    Nuit: '#22274f', Indigo: '#3f3f7d', Violette: '#6f5aa6', Brume: '#a893cf', Lune: '#fdf2cf', Sapin: '#1f4f57', Fougère: '#37806a', Mousse: '#7ab56b', Terre: '#6a4552', Sentier: '#b98a78',
    Cuivre: '#c65f33', Abricot: '#ef9b52', Peau: '#f7cda6', Rose: '#ec8d8f', Carmin: '#b52b45', Grenat: '#771f3f', Or: '#f8c84d', Bleu: '#3d86bd', Ciel: '#8fcbe3', Cuir: '#4a2a2e',
  },
  dessiner(d) {
    const h = suite(21);
    trame(d, ['Nuit', 'Indigo', 'Violette', 'Brume'], 0, 0, 36, 32);
    d.pose('Brume', ovale(560, 130, 92)); d.pose('Lune', ovale(560, 130, 72)); for (const [x, y, l] of [[26, 4, 2], [29, 7, 2], [28, 5, 1]]) bloc(d, 'Brume', x, y, l);
    for (const [x, y] of [[3, 2], [9, 4], [15, 1], [20, 5], [6, 8], [33, 12], [18, 9], [2, 13]]) bloc(d, 'Lune', x, y);
    // Forêt : deux rangs de sapins
    const sapin = (x: number, haut: number, bas: number, c: string, e: string) => { for (let j = haut; j < bas; j++) { const m = Math.min(5, Math.floor(((j - haut) % 7) * 0.7 + (j - haut) / 7)); bloc(d, c, x - m, j, 2 * m + 1); if ((j - haut) % 3 === 1) bloc(d, e, x - m, j, Math.max(1, m)); } };
    for (const [x, y] of [[3, 14], [11, 17], [20, 15], [29, 16]]) sapin(x, y, 40, 'Indigo', 'Violette');
    for (const [x, y] of [[-1, 18], [7, 22], [33, 19], [26, 24]]) sapin(x, y, 42, 'Sapin', 'Fougère');
    // Clairière et chemin
    for (let i = 0; i < 36; i++) { const t = 37 + (i * 7) % 3; bloc(d, 'Fougère', i, t, 1, 14); bloc(d, 'Mousse', i, t + 1 + (i % 2), 1, 1); }
    for (let j = 40; j < 51; j++) { const l = 6 + Math.floor((j - 40) * 0.9); bloc(d, 'Sentier', 16 - l, j, 2 * l); for (let i = 0; i < 2 * l; i++) if (h() < 0.13) bloc(d, h() < 0.5 ? 'Terre' : 'Peau', 16 - l + i, j, 2); }
    for (let k = 0; k < 24; k++) bloc(d, k % 2 ? 'Sapin' : 'Mousse', Math.floor(h() * 36), 41 + Math.floor(h() * 10), 1, 1 + (k % 2));
    // Halo de la lanterne
    d.pose('Violette', ovale(110, 620, 120)); d.pose('Abricot', ovale(110, 620, 88)); d.pose('Or', ovale(110, 620, 60));
    // L'aventurière
    face(d, 4, 14, [
      '......HHHHH', '....HHHaaHH', '...HHaaaHHH', '..HHaHHHHHH', '..HHHHHHsHH', '.HHHHsHsssH', '.HHHsssssss', '.HHHsseesss', '.HHssswesss', '.HHssseesss', '.HHsrrsssss', '.HHHsssssRR', '..HHHssssss', '..HHoooooow', '.cHHoOoooow',
      '.cccoooooow', 'cccctttttto', 'ccCcttttTto', 'ccCstttttto', 'cCcstttTtto', 'cCccbbbbbbj', 'cCccttttttj', 'cCcctTttttt', 'cCcctttttTt', 'ccCcTTTTTTT', '.cC..ssss..', '.....kkkk..', '.....kbkk..', '....kkkkk..', '....kkkkk..',
    ], { H: 'Cuivre', a: 'Abricot', s: 'Peau', e: 'Cuir', w: 'Lune', r: 'Rose', R: 'Carmin', o: 'Or', O: 'Abricot', c: 'Carmin', C: 'Grenat', t: 'Bleu', T: 'Ciel', b: 'Terre', j: 'Or', k: 'Cuir' });
    // Bras levé et lanterne
    bloc(d, 'Bleu', 4, 29, 3, 2); bloc(d, 'Peau', 3, 28, 2, 2); bloc(d, 'Cuir', 4, 27, 1, 1);
    face(d, 2, 28, ['..k', '.kk', 'kjj', 'kjw', 'kjj', 'kkk'], { k: 'Cuir', j: 'Abricot', w: 'Lune' });
    // Sac en bandoulière, renard, champignons, lucioles
    for (let i = 0; i < 6; i++) bloc(d, 'Terre', 10 + i, 30 + Math.floor(i * 0.7)); image(d, 15, 34, ['bbbb', 'bjjb', 'kkkk'], { b: 'Terre', j: 'Or', k: 'Cuir' });
    image(d, 22, 30, RENARD, { o: 'Abricot', n: 'Cuir', R: 'Rose', w: 'Lune', r: 'Cuivre' });
    image(d, 0, 43, CHAMPI, { r: 'Carmin', w: 'Lune', c: 'Peau' }); image(d, 31, 46, CHAMPI, { r: 'Violette', w: 'Brume', c: 'Lune' }); image(d, 27, 47, CHAMPI, { r: 'Rose', w: 'Lune', c: 'Peau' });
    for (const [x, y] of [[21, 26], [31, 29], [24, 19], [1, 24], [33, 38], [30, 22]]) bloc(d, 'Or', x, y);
  },
} satisfies Modele;
