import { courbe, etoile, ovale, plaque, poly, rect, ruban, secteur, suite, type Crayon } from '../crayon';
import { bougie, etoiles } from '../motifs';
import { pastille, soldat, souris, type Tenue } from '../soldat';
import type { Modele } from '../types';

const PI = Math.PI, L = 1152, H = 1632;
/** Danseuse vue de face, bras ouverts ; posée en (0, 0), haute de 330 environ. */
function danseuse(d: Crayon, a: string, b: string, cheveux: string) {
  d.pose('Dragée', ruban([-8, -150, 26], [-10, -80, 21], [-10, -14, 13])); d.pose('Dragée', ruban([10, -150, 26], [46, -96, 21], [14, -58, 14])); d.pose(b, poly([-20, -26], [0, -26], [-10, 6]));
  for (const [n, r, y, c, e] of [[11, 100, -150, a, b], [9, 74, -156, 'Neige', a]] as const) for (let i = 0; i < n; i++) { const t = -0.25 + (i / (n - 1)) * (PI + 0.5); d.pose(i % 2 ? e : c, secteur(0, y, 0, r, t - 0.17, t + 0.17, 0.44)); }
  d.symetrie(0, () => d.pose('Peau', ruban([-20, -228, 18], [-66, -236, 16], [-108, -274, 11]))); d.pose('Peau', rect(-9, -256, 18, 30)); d.pose(b, courbe([-24, -234, 1], [0, -222], [24, -234, 1], [18, -190], [24, -158, 1], [0, -152], [-24, -158, 1], [-18, -190])); d.pose('Or', ovale(0, -200, 8));
  d.pose(cheveux, ovale(0, -324, 19), ovale(0, -288, 32, 31)); d.pose('Peau', courbe([0, -298], [22, -284], [18, -262], [0, -248], [-18, -262], [-22, -284])); d.trait([-13, -276, 2], [-8, -272, 3], [-3, -276, 2]); d.trait([3, -276, 2], [8, -272, 3], [13, -276, 2]); d.pose('Or', etoile(0, -312, 13, 5, 0.55));
}

export default {
  fond: 'Nuit', largeur: L, hauteur: H,
  couleurs: {
    Nuit: '#252650', Indigo: '#454486', Lavande: '#9a92d2', Neige: '#fdf5e8', Glace: '#c3dbea', Lin: '#d9bfae', Rouge: '#cf3040', Grenat: '#7d1d38', Rose: '#ee8f9c', Dragée: '#f9c6cc', Peau: '#f5c69a', Or: '#f5bb42', Bronze: '#ac6d30', Flamme: '#fde692',
    Bleu: '#3a74bb', Turquoise: '#6fc6c0', Vert: '#57a565', Sapin: '#1f5e4b', Tilleul: '#b3d06c', Violet: '#74459c', Gris: '#8d8fa6', Noyer: '#5c3535', Bois: '#9a6040',
  },
  dessiner(d) {
    const h = suite(29), X = L / 2, a = (x: number, y: number, k: number, f: () => void, miroir = false) => d.a(x, y, { echelle: k, miroir }, f);
    // Fond de scène : ciel, collines de sucre, palais de confiserie
    d.pose('Indigo', ovale(X, 640, 470, 560)); d.pose('Lavande', ovale(X, 640, 380, 450)); etoiles(d, 'Flamme', [230, 330, 24], [900, 340, 26], [190, 520, 20], [960, 540, 20], [280, 660, 19], [880, 690, 19], [330, 420, 18], [830, 440, 18]);
    // Le grand sapin
    for (let j = 0; j < 6; j++) { const y = 1080 - j * 116, l = 350 - j * 54; d.pose('Sapin', courbe([X - l, y, 1], [X - l * 0.4, y - 110], [X, y - 210, 1], [X + l * 0.4, y - 110], [X + l, y, 1], [X + l * 0.5, y + 34], [X, y + 44], [X - l * 0.5, y + 34])); const n = Math.max(3, 11 - j * 2); for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * 2 - 1; d.pose(i % 2 ? 'Vert' : 'Tilleul', poly([X + t * l * 0.9 - 17, y + 24 - 24 * Math.abs(t)], [X + t * l * 0.82, y - 40 - 6 * (i % 3)], [X + t * l * 0.9 + 17, y + 24 - 24 * Math.abs(t)])); } }
    d.pose('Noyer', rect(X - 40, 1110, 80, 80));
    for (let j = 0; j < 5; j++) { const y = 1026 - j * 116, l = 292 - j * 53, n = 11 - j * 2; for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * 2 - 1; d.pose(i % 2 ? 'Or' : 'Neige', ovale(X + t * l * 0.88, y + 30 * (1 - t * t) - 18 * t, 12.5)); } }
    for (let j = 0; j < 5; j++) { const y = 1086 - j * 116, l = 270 - j * 48, n = 6 - j; for (let i = 0; i < n; i++) { const t = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, x = X + t * l * 0.8 + (j % 2 ? 12 : -8), r = 25 - j; const c = [['Rouge', 'Grenat'], ['Bleu', 'Nuit'], ['Rose', 'Rouge'], ['Violet', 'Nuit'], ['Turquoise', 'Bleu']][(i + j * 2) % 5]; if ((i + j) % 3 === 2) pastille(d, x, y, r, 'Neige', c[0]); else { d.volume(ovale(x, y, r), c[0], c[1], -6, -6); d.pose('Neige', ovale(x - r * 0.3, y - r * 0.34, 7)); } d.pose('Bronze', plaque(x - 8, y - r - 9, 16, 13, 3)); } }
    for (const [u, v] of [[-300, 1062], [300, 1062], [-236, 946], [236, 946], [-180, 830], [180, 830], [-126, 712], [126, 712]]) bougie(d, X + u, v, 34, 15, { cire: 'Neige', ombre: 'Rose', flamme: 'Or', coeur: 'Flamme' }); d.pose('Bronze', etoile(X, 304, 78, 6, 0.55)); d.pose('Or', etoile(X, 304, 62, 6, 0.55)); d.pose('Flamme', etoile(X, 304, 32, 6, 0.6));
    // Plancher en perspective
    d.pose('Noyer', rect(0, 1150, L, 260)); for (let i = 0; i < 16; i++) d.pose(i % 2 ? 'Bois' : 'Bronze', poly([X + (i - 8) * 76 + 3, 1154], [X + (i - 7) * 76 - 3, 1154], [X + (i - 7) * 120 - 4, 1410], [X + (i - 8) * 120 + 4, 1410]));
    d.pose('Grenat', ovale(X, 1276, 400, 92)); d.pose('Or', ovale(X, 1276, 376, 80)); d.pose('Rouge', ovale(X, 1276, 356, 70)); for (let i = 0; i < 24; i++) { const t = (i * PI) / 12; d.pose('Or', ovale(X + Math.cos(t) * 326, 1276 + Math.sin(t) * 57, 11, 9)); }
    // Cadeaux sous le sapin
    for (const [x, y, l, k, c, e] of [[320, 1190, 96, 84, 'Bleu', 'Neige'], [414, 1204, 80, 110, 'Vert', 'Or'], [742, 1204, 84, 104, 'Violet', 'Turquoise'], [838, 1190, 98, 78, 'Rose', 'Rouge'], [496, 1214, 78, 62, 'Turquoise', 'Rouge'], [660, 1214, 76, 66, 'Or', 'Grenat']] as const) { d.pose(c, rect(x - l / 2, y - k, l, k)); d.pose(e, rect(x - 9, y - k, 18, k), rect(x - l / 2, y - k * 0.58, l, 16)); d.pose(e, courbe([x, y - k, 1], [x - 40, y - k - 32], [x - 34, y - k + 2]), courbe([x, y - k, 1], [x + 40, y - k - 32], [x + 34, y - k + 2])); d.pose('Flamme', ovale(x, y - k - 2, 10)); }
    // Danseuses et souris
    a(352, 1316, 0.94, () => danseuse(d, 'Dragée', 'Rose', 'Noyer')); a(800, 1316, 0.94, () => danseuse(d, 'Turquoise', 'Bleu', 'Bronze')); a(X, 1350, 1.06, () => danseuse(d, 'Lavande', 'Violet', 'Or'));
    const S = { poil: 'Gris', ombre: 'Indigo', ventre: 'Neige', rose: 'Dragée', habit: 'Violet', habitOmbre: 'Nuit', or: 'Or', epee: 'Glace' };
    // Rideaux et cintre
    d.symetrie(X, () => { for (let i = 0; i < 6; i++) d.pose(i % 2 ? 'Grenat' : 'Rouge', courbe([-30 + i * 46, -20, 1], [30 + i * 46, -20, 1], [20 + i * 40, 400], [-6 + i * 22, 800], [10 + i * 28, 1100], [16 + i * 32, 1400, 1], [-34 + i * 32, 1400, 1], [-34 + i * 28, 1100], [-46 + i * 22, 800], [-24 + i * 40, 400])); d.pose('Or', ruban([-10, 786, 30], [60, 812, 32], [142, 782, 20])); for (let i = 0; i < 5; i++) d.pose(i % 2 ? 'Bronze' : 'Or', poly([10 + i * 26, 816], [34 + i * 26, 816], [22 + i * 26, 880])); });
    for (let i = 0; i < 9; i++) { const x = i * 128; d.pose(i % 2 ? 'Rouge' : 'Grenat', courbe([x, 60, 1], [x + 128, 60, 1], [x + 112, 170], [x + 64, 206], [x + 16, 170])); d.pose('Or', ruban([x + 8, 166, 14], [x + 64, 206, 18], [x + 120, 166, 14])); } for (let i = 0; i < 8; i++) { const x = 128 + i * 128; d.pose('Or', plaque(x - 11, 150, 22, 34, 6)); d.pose('Bronze', poly([x - 17, 184], [x + 17, 184], [x, 240])); }
    d.pose('Bronze', rect(0, 0, L, 74)); for (let i = 0; i < 16; i++) { d.pose(i % 2 ? 'Or' : 'Bois', plaque(i * 72 + 4, 8, 64, 58, 12)); d.pose(i % 2 ? 'Rouge' : 'Flamme', i % 2 ? ovale(i * 72 + 36, 37, 14) : etoile(i * 72 + 36, 37, 20, 5, 0.55)); }
    // Deux grands casse-noisettes montent la garde
    const base = { pantalon: 'Neige', pantalonOmbre: 'Glace', bottes: 'Nuit', bottesOmbre: 'Indigo', or: 'Or', orOmbre: 'Bronze', peau: 'Peau', joue: 'Rose', barbe: 'Neige', barbeOmbre: 'Lin', levre: 'Grenat', chapeauOmbre: 'Nuit', socle: 'Rouge' } satisfies Partial<Tenue>;
    a(168, 1404, 0.92, () => soldat(d, { ...base, veste: 'Vert', vesteOmbre: 'Sapin', chapeau: 'Violet', plumet: 'Rose', arme: 'sabre' })); a(984, 1404, 0.92, () => soldat(d, { ...base, veste: 'Bleu', vesteOmbre: 'Nuit', chapeau: 'Indigo', plumet: 'Turquoise', arme: 'sabre' }), true);
    a(446, 1412, 0.5, () => souris(d, { ...S, habit: 'Rouge', habitOmbre: 'Grenat' })); a(706, 1412, 0.5, () => souris(d, S), true);
    // Rampe de scène et fosse d'orchestre
    d.pose('Or', rect(0, 1404, L, 22)); d.pose('Grenat', rect(0, 1426, L, 210)); for (let i = 0; i < 12; i++) { const x = i * 96 + 48; d.pose('Rouge', plaque(x - 40, 1440, 80, 74, 12)); d.pose(i % 2 ? 'Or' : 'Bronze', etoile(x, 1477, 30, i % 2 ? 6 : 4, 0.5)); d.pose('Bronze', secteur(x, 1406, 0, 28, PI, 2 * PI)); d.pose('Flamme', secteur(x, 1406, 0, 17, PI, 2 * PI)); }
    // Spectateurs de dos
    const tons = ['Noyer', 'Nuit', 'Bois', 'Indigo', 'Bronze', 'Gris']; for (let i = 0; i < 10; i++) { const x = 58 + i * 115, y = 1598 + (i % 2) * 8, c = tons[Math.floor(h() * 6)]; d.pose(['Violet', 'Bleu', 'Sapin', 'Rose', 'Lavande'][i % 5], courbe([x - 54, 1650, 1], [x - 44, y + 4], [x, y - 14], [x + 44, y + 4], [x + 54, 1650, 1])); d.pose(c, ovale(x, y - 34, 31, 33)); if (i % 3 === 0) d.pose(c, ovale(x, y - 74, 17)); if (i % 3 === 1) d.pose('Rouge', poly([x - 30, y - 62], [x, y - 52], [x + 30, y - 62], [x + 26, y - 38], [x, y - 48], [x - 26, y - 38])); if (i % 3 === 2) { d.pose('Peau', ovale(x - 33, y - 30, 8, 11), ovale(x + 33, y - 30, 8, 11)); } }
  },
} satisfies Modele;
