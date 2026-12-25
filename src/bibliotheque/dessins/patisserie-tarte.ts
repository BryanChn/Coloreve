import { courbe, etoile, feuille, ovale, rect, secteur, type Crayon } from '../crayon';
import { feuille2, fleur } from '../motifs';
import type { Modele } from '../types';

const T = 2 * Math.PI;
/** Tranche de fruit vue de face : peau, chair en quartiers, cœur. */
function tranche(d: Crayon, x: number, y: number, r: number, peau: string, blanc: string, chair: string, n: number, a = 0) {
  d.pose(peau, ovale(x, y, r)); d.pose(blanc, ovale(x, y, r * 0.75)); for (let i = 0; i < n; i++) d.pose(chair, secteur(x, y, r * 0.16, r * 0.68, a + (i * T) / n + 0.09, a + ((i + 1) * T) / n - 0.09));
}
function kiwi(d: Crayon, x: number, y: number, r: number) {
  d.pose('Olive', ovale(x, y, r)); d.pose('Kiwi', ovale(x, y, r * 0.87)); for (let i = 0; i < 8; i++) d.pose('Encre', feuille(x + Math.cos((i * T) / 8) * r * 0.32, y + Math.sin((i * T) / 8) * r * 0.32, r * 0.36, 14, (i * T) / 8)); d.pose('Crème', ovale(x, y, r * 0.28));
}
function fraise(d: Crayon, x: number, y: number, r: number, a: number) {
  d.a(x, y, { angle: a }, () => { const f = courbe([r, 0], [r * 0.3, r * 0.62], [-r * 0.7, r * 0.56], [-r * 0.9, 0], [-r * 0.7, -r * 0.56], [r * 0.3, -r * 0.62]); d.pose('Fraise', f); d.croissant(f, 'Grenat', 0, -7); d.pose('Dragée', courbe([r * 0.6, 0], [0, r * 0.26], [-r * 0.5, 0], [0, -r * 0.26])); });
}

export default {
  fond: 'Nuit',
  couleurs: {
    Nuit: '#33426e', Ardoise: '#5a6390', Lin: '#e9e3dc', Bleuet: '#4a5fb0', Myrtille: '#29245c', Pervenche: '#9aa8e0', Croûte: '#d99a4e', Dorée: '#f3d29a', Cannelle: '#9c5a30', Crème: '#fff2cf', Citron: '#fadb58', Orange: '#f08a2c', Abricot: '#fbb562',
    Fraise: '#dd3346', Grenat: '#861c3c', Dragée: '#f7a8a8', Framboise: '#c92f72', Kiwi: '#a5c93d', Olive: '#5a7a2c', Menthe: '#3f9068', Encre: '#22201f', Raisin: '#7c3f86',
  },
  dessiner(d) {
    const X = 360, Y = 512;
    // Torchon à carreaux
    for (let i = 0; i < 9; i++) for (let j = 0; j < 13; j++) d.pose((i + j) % 2 ? 'Ardoise' : (i % 2 ? 'Lin' : 'Nuit'), rect(i * 80, j * 80 - 8, 80, 80));
    // Plat et croûte festonnée
    d.pose('Lin', ovale(X, Y, 352)); d.pose('Ardoise', ovale(X, Y, 340)); d.pose('Cannelle', ovale(X, Y, 330));
    for (let i = 0; i < 36; i++) { const a = (i * T) / 36; d.pose(i % 2 ? 'Croûte' : 'Dorée', ovale(X + Math.cos(a) * 308, Y + Math.sin(a) * 308, 30, 25, a)); }
    d.pose('Cannelle', ovale(X, Y, 294)); d.pose('Crème', ovale(X, Y, 284));
    // Anneau de fraises, puis tranches d'orange et kiwis, puis baies, puis abricots
    for (let i = 0; i < 22; i++) { const a = (i * T) / 22; fraise(d, X + Math.cos(a) * 252, Y + Math.sin(a) * 252, 36, a + Math.PI); }
    for (let i = 0; i < 22; i++) { const a = ((i + 0.5) * T) / 22; d.pose('Bleuet', ovale(X + Math.cos(a) * 276, Y + Math.sin(a) * 276, 12)); }
    for (let i = 0; i < 12; i++) { const a = (i * T) / 12, x = X + Math.cos(a) * 178, y = Y + Math.sin(a) * 178; if (i % 2) kiwi(d, x, y, 45); else tranche(d, x, y, 47, 'Orange', 'Crème', 'Abricot', 8, a); }
    for (let i = 0; i < 16; i++) {
      const a = ((i + 0.5) * T) / 16, x = X + Math.cos(a) * 113, y = Y + Math.sin(a) * 113;
      if (i % 2) { d.volume(ovale(x, y, 21), 'Bleuet', 'Myrtille', -7, -7); d.pose('Pervenche', etoile(x, y, 13, 5, 0.6)); } else { for (let k = 0; k < 6; k++) d.pose(k % 2 ? 'Framboise' : 'Dragée', ovale(x + Math.cos((k * T) / 6) * 14, y + Math.sin((k * T) / 6) * 14, 10)); d.pose('Grenat', ovale(x, y, 8)); }
    }
    for (let i = 0; i < 36; i++) { const a = ((i + 0.5) * T) / 36; d.pose(i % 3 ? 'Framboise' : 'Citron', ovale(X + Math.cos(a) * 221, Y + Math.sin(a) * 221, i % 3 ? 11 : 9)); }
    for (let i = 0; i < 12; i++) { const a = (i * T) / 12, f = feuille(X + Math.cos(a) * 34, Y + Math.sin(a) * 34, 58, 36, a); d.pose(i % 2 ? 'Abricot' : 'Orange', f); d.croissant(f, i % 2 ? 'Croûte' : 'Cannelle', -5, -5); }
    fleur(d, X, Y, 56, 8, 'Crème', 'Citron', 'Dragée'); 
    // Feuilles de menthe
    for (const a of [0.5, 2.6, 4.7]) { const x = X + Math.cos(a) * 216, y = Y + Math.sin(a) * 216; feuille2(d, x, y, 54, 30, a + 0.5, 'Menthe', 'Olive'); feuille2(d, x, y, 54, 30, a - 0.7, 'Kiwi', 'Menthe'); }
    // Autour du plat : citrons, fruits, feuilles, couverts
    tranche(d, 84, 92, 74, 'Citron', 'Crème', 'Citron', 9); tranche(d, 636, 944, 72, 'Citron', 'Crème', 'Citron', 9, 0.3); kiwi(d, 646, 84, 58); tranche(d, 78, 944, 62, 'Orange', 'Crème', 'Orange', 8);
    const raisin = (x: number, y: number) => { for (const [u, v] of [[0, 0], [28, 4], [-26, 6], [-12, 28], [16, 30], [2, 54]]) { d.volume(ovale(x + u, y + v, 17), 'Raisin', 'Myrtille', -6, -6); } feuille2(d, x, y - 8, 56, 36, -2.4, 'Kiwi', 'Olive'); }; raisin(196, 70); raisin(520, 936);
    for (const [x, y, a] of [[168, 150, 0.4], [560, 150, 2.7], [560, 880, -2.6], [150, 880, -0.5]]) feuille2(d, x, y, 66, 34, a, 'Menthe', 'Kiwi');
    for (const [x, y] of [[300, 60], [404, 96], [470, 46], [340, 116], [330, 920], [250, 968], [410, 966], [380, 914]]) { d.volume(ovale(x, y, 21), 'Bleuet', 'Myrtille', -7, -7); d.pose('Pervenche', etoile(x, y, 12, 5, 0.6)); }
    for (const [x, y, a] of [[290, 996, 0.4], [560, 52, 1.2], [262, 140, -0.5], [448, 900, 2]]) fraise(d, x, y, 34, a);
  },
} satisfies Modele;
