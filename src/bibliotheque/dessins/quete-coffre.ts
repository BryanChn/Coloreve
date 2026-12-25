import { ovale, poly } from '../crayon';
import { bloc, face, grille, image } from '../pixels';
import type { Modele } from '../types';

export default {
  fond: 'Grotte', ...grille(18, 26, 40),
  couleurs: {
    Grotte: '#2c2f52', Roche: '#4d5583', Lueur: '#8f8fc4', Bois: '#9a5a34', Noyer: '#5f3527', Or: '#f4bd42', Rayon: '#fdeeb5', Turquoise: '#2fa6a0', Mer: '#1c6a7c', Écume: '#a9e6d8', Rubis: '#cf3d4f',
  },
  dessiner(d) {
    // Pierres de la grotte
    for (const [x, y, l, h] of [[0, 1, 3, 2], [14, 0, 4, 2], [1, 7, 2, 2], [15, 6, 3, 2], [0, 12, 2, 3], [16, 12, 2, 2]]) bloc(d, 'Roche', x, y, l, h);
    d.pose('Lueur', ovale(360, 380, 290, 350)); d.pose('Rayon', poly([360, 330], [600, 640], [120, 640]));
    // La gemme qui s'élève
    image(d, 6, 2, ['.eeee.', 'eettTT', 'etttTT', 'etttTT', 'tttTTT', '.ttTT.', '..tT..'], { e: 'Écume', t: 'Turquoise', T: 'Mer' });
    // Couvercle, trésor, caisse
    face(d, 1, 11, ['.ooooooo', 'onbbbobb', 'onbbbobb', 'oooooooo', 'nnnnnnnn', 'nnjrnjjn', 'njjjjjrj'], { o: 'Or', n: 'Noyer', b: 'Bois', j: 'Or', r: 'Rubis' }, false);
    face(d, 0, 18, ['ooooooooo', 'obbnbbboo', 'obbnbbboN', 'obbnbbboo', 'obbnbbbbb', 'ooooooooo'], { o: 'Or', b: 'Bois', n: 'Noyer', N: 'Grotte' }, false);
    // Sol
    bloc(d, 'Roche', 0, 24, 18, 2); for (const [x, y, l] of [[0, 24, 3], [7, 25, 4], [14, 24, 3]]) bloc(d, 'Lueur', x, y, l);
    for (const [x, y] of [[4, 24], [13, 25]]) bloc(d, 'Or', x, y); bloc(d, 'Rubis', 5, 25);
    for (const [x, y] of [[2, 5], [15, 4], [1, 10], [16, 10]]) bloc(d, 'Rayon', x, y);
  },
} satisfies Modele;
