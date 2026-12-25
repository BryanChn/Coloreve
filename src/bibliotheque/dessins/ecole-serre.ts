import { courbe, etoile, feuille, ovale, plaque, poly, rect, ruban, secteur, type Crayon, type Point } from '../crayon';
import { champignon, etoiles, feuille2, fleur, fougere, palme, rameau } from '../motifs';
import type { Modele } from '../types';

function pot(d: Crayon, x: number, y: number, l: number, h: number, a: string, b: string, deco: string) {
  d.volume(poly([x - l / 2, y - h], [x + l / 2, y - h], [x + l * 0.36, y], [x - l * 0.36, y]), a, b, -l * 0.16, 0); d.pose(deco, poly([x - l * 0.46, y - h * 0.62], [x + l * 0.46, y - h * 0.62], [x + l * 0.42, y - h * 0.34], [x - l * 0.42, y - h * 0.34])); d.pose(b, plaque(x - l * 0.57, y - h - 10, l * 1.14, 22, 6));
}
/** Fleur dentue, gourmande mais gentille. */
function croqueuse(d: Crayon, x: number, y: number, r: number, a: number) {
  d.a(x, y, { angle: a }, () => {
    for (const s of [-1, 1]) { const f = courbe([-r * 0.9, 0], [-r * 0.5, s * r * 0.85], [r * 0.4, s * r * 0.95], [r * 1.05, s * r * 0.5, 1], [0, s * r * 0.12]); d.pose('Magenta', f); d.pose('Rose', courbe([-r * 0.5, s * r * 0.16], [r * 0.2, s * r * 0.5], [r * 0.92, s * r * 0.46], [r * 0.2, s * r * 0.16])); for (let i = 0; i < 4; i++) d.pose('Lune', poly([r * (0.02 + i * 0.25), s * r * (0.2 + i * 0.09)], [r * (0.26 + i * 0.25), s * r * (0.28 + i * 0.09)], [r * (0.16 + i * 0.25), s * r * (-0.02 + i * 0.09)])); d.pose('Violette', courbe([-r * 0.86, s * r * 0.08], [-r * 0.5, s * r * 0.3], [0, s * r * 0.62], [r * 0.5, s * r * 0.86], [-r * 0.1, s * r * 0.84], [-r * 0.6, s * r * 0.55])); }
    for (const k of [-0.9, 0, 0.9]) d.pose('Tilleul', feuille(-r * 0.92, 0, r * 0.6, r * 0.3, k));
    d.pose('Corail', ruban([-r * 0.5, 0, r * 0.26], [r * 0.3, r * 0.05, r * 0.24], [r * 0.8, -r * 0.08, 6]));
  });
}

export default {
  fond: 'Nuit',
  couleurs: {
    Nuit: '#20305c', Crépuscule: '#4b4f94', Lilas: '#b7a0e0', Violette: '#6d469c', Verre: '#a9d5de', Lune: '#fdf2d0', Cuivre: '#b46a3c', Bronze: '#6b3f33', Or: '#f4b942', Corail: '#ee7658', Rose: '#f3a3ba', Magenta: '#b43274',
    Sapin: '#1c4d47', Fougère: '#317b57', Feuille: '#66ab57', Tilleul: '#b9d86a', Lagon: '#2f93a3', Turquoise: '#74d3c4', Terre: '#8c5a4a', Sable: '#dbb282',
  },
  dessiner(d) {
    const X = 360, PI = Math.PI;
    // Verrière : carreaux de ciel et de lune
    for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) d.pose(['Nuit', 'Crépuscule', 'Lagon'][(i * 2 + j * j) % 5 < 2 ? 0 : (i + j) % 4 ? 1 : 2], rect(i * 120, j * 116 - 20, 120, 116));
    d.pose('Lilas', ovale(520, 180, 100)); d.pose('Lune', ovale(520, 180, 80)); d.pose('Lilas', ovale(546, 160, 20), ovale(496, 208, 15)); etoiles(d, 'Lune', [80, 60, 22], [190, 180, 17], [66, 270, 16], [300, 60, 18], [660, 60, 19], [650, 300, 16], [330, 260, 16]);
    for (let i = 1; i < 6; i++) d.pose('Cuivre', rect(i * 120 - 7, -10, 14, 800)); for (const y of [212, 444]) d.pose('Cuivre', rect(0, y - 7, 720, 14));
    d.pose('Bronze', ruban([-20, 180, 24], [130, 60, 24], [X, 10, 24], [590, 60, 24], [740, 180, 24])); d.pose('Cuivre', ruban([-20, 210, 14], [130, 88, 14], [X, 36, 14], [590, 88, 14], [740, 210, 14]));
    // Suspensions : lierre et lanternes
    for (const [x, y] of [[150, 232], [600, 330]] as const) { d.pose('Bronze', rect(x - 6, 60, 12, y - 130)); d.pose('Cuivre', poly([x - 32, y - 40], [x + 32, y - 40], [x + 12, y - 74], [x - 12, y - 74])); d.pose('Or', courbe([x - 34, y - 40, 1], [x + 34, y - 40, 1], [x + 28, y + 26], [x, y + 40], [x - 28, y + 26])); d.pose('Lune', ovale(x, y - 4, 17, 25)); d.pose('Bronze', plaque(x - 24, y + 30, 48, 14, 5)); }
    const liane = (n: number, ...p: Point[]) => rameau(d, p, n, 54, 32, ['Feuille', 'Fougère'], 'Sapin', 0.9); liane(7, [330, 20, 11], [300, 130, 11], [350, 240, 10], [310, 340, 10]); liane(6, [20, 130, 11], [50, 240, 10], [14, 360, 10], [40, 470, 10]); liane(6, [704, 140, 11], [670, 250, 10], [706, 380, 10], [676, 500, 10]);
    // Grandes palmes du fond
    for (const [x, y, l, a] of [[130, 720, 300, -1.9], [150, 720, 320, -1.35], [560, 720, 320, -1.75], [590, 720, 300, -1.2], [350, 700, 300, -1.57]]) palme(d, x, y, l, 104, a, ['Fougère', 'Sapin', 'Feuille'], 5);
    // Établi
    d.pose('Cuivre', rect(-10, 700, 740, 34)); d.pose('Bronze', rect(-10, 734, 740, 300)); for (let i = 0; i < 6; i++) d.pose('Terre', rect(i * 122 + 6, 744, 108, 290));
    // La croqueuse au centre
    for (const p of [[[360, 640, 24], [330, 520, 22], [270, 460, 20]], [[366, 640, 24], [410, 500, 22], [450, 420, 20]], [[362, 640, 24], [380, 560, 22], [470, 560, 18]]] as Point[][]) d.pose('Tilleul', ruban(...p)); croqueuse(d, 236, 420, 74, -2.7); croqueuse(d, 480, 384, 84, -0.7); croqueuse(d, 512, 556, 54, 0.1);
    for (const [x, y, a] of [[340, 560, 2.6], [380, 540, -0.2], [352, 620, 3], [372, 616, 0.2]]) feuille2(d, x, y, 90, 42, a, 'Feuille', 'Fougère'); pot(d, 362, 712, 176, 88, 'Turquoise', 'Lagon', 'Lune');
    // À gauche : mandragore potelée ; à droite : lotus de lune
    pot(d, 120, 712, 140, 74, 'Corail', 'Magenta', 'Or'); const m = courbe([72, 640], [74, 586], [120, 566], [166, 586], [168, 640]); d.volume(m, 'Sable', 'Terre', -9, 0); d.encre(ovale(104, 606, 5, 6), ovale(136, 606, 5, 6)); d.trait([110, 622, 3], [120, 628, 4], [130, 622, 3]); d.pose('Rose', ovale(90, 620, 9, 7), ovale(150, 620, 9, 7)); for (const [a, c] of [[-2.4, 'Feuille'], [-1.95, 'Tilleul'], [-1.55, 'Feuille'], [-1.15, 'Tilleul'], [-0.7, 'Feuille']] as const) d.pose(c, feuille(120, 572, 92, 32, a));
    pot(d, 606, 712, 140, 74, 'Lilas', 'Violette', 'Turquoise'); for (const [x, y, c] of [[560, 590, 'Lune'], [650, 570, 'Turquoise'], [606, 530, 'Rose']] as const) { d.pose('Fougère', ruban([606, 640, 13], [(x + 606) / 2, 610, 12], [x, y, 11])); for (let i = 0; i < 5; i++) d.pose(i % 2 ? 'Lilas' : c, feuille(x, y, 46, 27, -PI + (i * PI) / 4)); d.pose('Or', ovale(x, y - 3, 11)); }
    // Étagère du bas : bocaux, champignons, livres, arrosoir
    d.pose('Cuivre', rect(-10, 930, 740, 24)); d.pose('Sapin', rect(-10, 954, 740, 90));
    for (const [x, c, e] of [[56, 'Magenta', 'Rose'], [142, 'Lagon', 'Turquoise'], [228, 'Or', 'Lune']] as const) { d.pose('Verre', plaque(x - 34, 818, 68, 112, 16)); d.pose(c, plaque(x - 25, 852, 50, 70, 10)); d.pose(e, ovale(x - 8, 878, 9), ovale(x + 10, 896, 8)); d.pose('Sable', plaque(x - 22, 800, 44, 22, 5)); }
    champignon(d, 312, 930, 0.95, { chapeau: 'Corail', ombre: 'Magenta', pois: 'Lune', pied: 'Lune', lamelles: 'Sable' });
    d.volume(poly([420, 830], [520, 830], [532, 930], [408, 930]), 'Turquoise', 'Lagon', -14, 0); d.pose('Lagon', ruban([524, 890, 20], [570, 850, 17], [600, 812, 15])); d.pose('Turquoise', poly([584, 802], [622, 830], [634, 806], [598, 784])); d.pose('Lagon', ruban([432, 826, 14], [470, 776, 14], [508, 826, 14])); d.pose('Or', etoile(468, 882, 27, 5, 0.5));
    for (const [x, c, l] of [[590, 'Violette', 32], [622, 'Corail', 30], [652, 'Or', 26], [678, 'Lilas', 38]] as const) { d.pose(c, rect(x, 838 + (x % 4) * 4, l, 92)); d.pose('Lune', rect(x, 862, l, 14)); }
    // Fougères au premier plan
    fougere(d, 60, 1040, 170, -1.2, 26, ['Tilleul', 'Feuille'], 6); fougere(d, 210, 1040, 140, -1.9, -20, ['Tilleul', 'Feuille'], 5); fougere(d, 520, 1040, 150, -1.3, 20, ['Tilleul', 'Feuille'], 6); fougere(d, 680, 1040, 160, -1.9, -24, ['Tilleul', 'Feuille'], 6);
    for (const [x, y, r] of [[120, 1000, 34], [290, 1006, 30], [420, 996, 36], [606, 1000, 32]]) fleur(d, x, y, r, 6, 'Rose', 'Or', 'Lilas'); for (const [x, y] of [[200, 470], [420, 280], [560, 470], [260, 300], [80, 540]]) d.pose('Or', secteur(x, y, 0, 9, 0, 2 * PI));
  },
} satisfies Modele;
