import { courbe, etoile, feuille, ovale, poly, rect, ruban, secteur, type Crayon } from '../crayon';
import { ecailles, feuille2, rayons } from '../motifs';
import type { Modele } from '../types';

const T = Math.PI * 2;
/** Plume à œil, comme celles de la queue. */
function plume(d: Crayon, x: number, y: number, l: number, a: number, c: string[]) {
  d.a(x, y, { angle: a }, () => {
    d.pose(c[0], feuille(0, 0, l, 62, 0)); d.pose(c[1], feuille(l * 0.12, 0, l * 0.84, 34, 0)); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) d.pose(c[4], feuille(l * (0.2 + i * 0.12), s * 7, 44, 18, s * 0.5));
    d.pose(c[2], ruban([10, 0, 12], [l * 0.55, 0, 12])); d.pose(c[3], ovale(l * 0.74, 0, 24, 19)); d.pose(c[4], ovale(l * 0.75, 0, 14, 11));
  });
}

export default {
  fond: 'Minuit',
  couleurs: {
    Minuit: '#1c2147', Outremer: '#2f4392', Azur: '#4b86c9', Givre: '#a8d3e8', Paon: '#1e7d86', Turquoise: '#57bdb0', Menthe: '#b4e0c4', Violette: '#5a3f8f',
    Iris: '#9279c6', Lilas: '#cbb4e2', Prune: '#57204f', Fuchsia: '#b8356f', Rose: '#ee93a5', Bordeaux: '#7d1b2e', Rubis: '#c92b36', Corail: '#ee6549',
    Orange: '#f28f33', Safran: '#f8bb3f', Citron: '#fbe173', Ivoire: '#fdf4dc', Bronze: '#94592c', Sable: '#dcb885',
  },
  dessiner(d) {
    // Cadre de carreaux
    d.pose('Bronze', rect(0, 0, 720, 1024));
    const carreau = (x: number, y: number, k: number) => { d.pose(k % 2 ? 'Paon' : 'Violette', rect(x, y, 48, 48)); d.pose(k % 2 ? 'Turquoise' : 'Iris', poly([x + 24, y + 3], [x + 45, y + 24], [x + 24, y + 45], [x + 3, y + 24])); d.pose(k % 2 ? 'Safran' : 'Rose', ovale(x + 24, y + 24, 9)); };
    for (let i = 0; i < 15; i++) { carreau(i * 48, 0, i); carreau(i * 48, 976, i); } for (let j = 1; j < 20; j++) { carreau(0, 48 * j + 12, j); carreau(672, 48 * j + 12, j); }
    d.pose('Bronze', rect(0, 46, 720, 14), rect(0, 964, 720, 14), rect(46, 46, 14, 932), rect(660, 46, 14, 932));
    const vitrail = rect(60, 60, 600, 904); d.pose('Minuit', vitrail);
    d.dans(vitrail, () => {
      // Ciel en éclats, autour du soleil
      rayons(d, 360, 330, 540, 900, 45, ['Outremer', 'Minuit', 'Violette']); rayons(d, 360, 330, 440, 540, 45, ['Minuit', 'Outremer', 'Violette'], 0.07); rayons(d, 360, 330, 350, 440, 42, ['Azur', 'Outremer'], 0.05); rayons(d, 360, 330, 276, 350, 36, ['Iris', 'Lilas', 'Violette']); rayons(d, 360, 330, 212, 276, 34, ['Givre', 'Azur'], 0.1); rayons(d, 360, 330, 150, 212, 24, ['Citron', 'Safran']); rayons(d, 360, 330, 0, 150, 16, ['Ivoire', 'Citron'], 0.1);
      for (let i = 0; i < 18; i++) { const a = (i * T) / 18; d.pose('Minuit', ovale(360 + Math.cos(a) * 313, 330 + Math.sin(a) * 313, 13)); d.pose('Safran', etoile(360 + Math.cos(a) * 313, 330 + Math.sin(a) * 313, 19, 4, 0.55)); }
      // Flammes du bas
      const flamme = (x: number, y: number, h: number, l: number, c: string[]) => c.forEach((n, i) => { const k = 1 - i * 0.27; d.pose(n, courbe([x + l * 0.2 * k, y - h * k, 1], [x + l * 0.26 * k, y - h * 0.55 * k], [x + l * 0.5 * k, y - h * 0.25 * k], [x + l * 0.32 * k, y + 14], [x - l * 0.32 * k, y + 14], [x - l * 0.5 * k, y - h * 0.3 * k], [x - l * 0.14 * k, y - h * 0.6 * k])); });
      d.symetrie(360, () => { for (const [x, y, h, l] of [[90, 850, 190, 84], [160, 880, 210, 88], [236, 900, 190, 84], [310, 920, 160, 80]]) flamme(x, y, h, l, ['Bordeaux', 'Fuchsia', 'Rose']); for (const [x, y, h, l] of [[70, 950, 170, 78], [132, 960, 190, 84], [204, 966, 180, 84], [276, 970, 160, 80], [340, 976, 130, 70]]) flamme(x, y, h, l, ['Rubis', 'Orange', 'Citron']); });
      // Queue
      d.symetrie(360, () => { for (const [a, l] of [[2.5, 330], [2.2, 370], [1.9, 380]]) plume(d, 352, 560, l, a, ['Rubis', 'Orange', 'Bordeaux', 'Paon', 'Citron']); }); plume(d, 360, 570, 370, Math.PI / 2, ['Fuchsia', 'Rose', 'Prune', 'Outremer', 'Safran']);
      // Ailes : trois rangs de plumes
      d.symetrie(360, () => {
        const rang = (n: number, l0: number, l1: number, large: number, c: string[], r: number, a0: number, a1: number) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), a = a0 + (a1 - a0) * t, L = l0 + (l1 - l0) * Math.sin(Math.PI * (0.18 + t * 0.62)); const x = 322 - Math.cos(t * 1.25) * r, y = 446 - Math.sin(t * 1.25) * r * 0.9; d.pose(c[i % c.length], feuille(x, y, L, large, a)); if (large > 50) feuille2(d, x, y, L, large, a, c[i % c.length], c[(i + 2) % c.length]); if (large > 40) d.pose(c[(i + 1) % c.length], feuille(x + Math.cos(a) * L * 0.42, y + Math.sin(a) * L * 0.42, L * 0.5, large * 0.44, a)); } };
        rang(11, 170, 290, 54, ['Rubis', 'Corail', 'Bordeaux'], 40, 2.75, 4.6); rang(10, 110, 200, 46, ['Orange', 'Safran', 'Corail'], 34, 2.8, 4.62); rang(9, 70, 126, 34, ['Citron', 'Ivoire', 'Safran'], 26, 2.85, 4.66); rang(7, 44, 74, 26, ['Turquoise', 'Paon', 'Menthe'], 18, 2.9, 4.7);
      });
      // Corps
      const corps = courbe([360, 300], [404, 330], [418, 420], [410, 520], [360, 610], [310, 520], [302, 420], [316, 330]); d.pose('Corail', corps); ecailles(d, corps, [300, 340, 420, 600], 27, ['Safran', 'Orange', 'Corail', 'Rubis'], (r, i) => r * 3 + i); d.dans(corps, () => d.pose('Orange', ovale(360, 300, 60, 56)));
      // Collier, tête
      for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.4; d.pose(i % 2 ? 'Paon' : 'Menthe', feuille(360 + Math.cos(a) * 34, 316 + Math.sin(a) * 20, 52, 25, a)); }
      d.symetrie(360, () => { for (const [a, l, c] of [[-2.35, 104, 'Fuchsia'], [-2.05, 126, 'Safran'], [-1.78, 140, 'Turquoise']] as const) { d.pose(c, feuille(360 - 14, 226, l, 24, a, -8)); d.a(346, 226, { angle: a }, () => { d.pose('Ivoire', ovale(l - 6, 0, 12)); d.pose('Rubis', ovale(l - 6, 0, 6.8)); }); } });
      const tete = courbe([360, 206], [404, 224], [418, 268], [398, 312], [360, 334], [322, 312], [302, 268], [316, 224]); d.volume(tete, 'Corail', 'Rubis', 0, 9); d.symetrie(360, () => { d.pose('Safran', courbe([306, 262, 1], [330, 238], [354, 262], [350, 292], [324, 300])); d.pose('Ivoire', courbe([312, 270, 1], [330, 256], [350, 274, 1], [332, 286])); d.encre(ovale(332, 271, 7)); d.trait([306, 262, 1], [328, 246, 5], [354, 266, 2]); });
      d.pose('Bronze', courbe([336, 288, 1], [360, 272], [384, 288, 1], [374, 316], [360, 346, 1], [346, 316])); d.pose('Sable', courbe([342, 290, 1], [360, 278], [360, 336, 1], [350, 314])); d.pose('Citron', poly([360, 214], [374, 236], [360, 258], [346, 236]));
      // Étincelles
      for (const [x, y, r] of [[110, 120, 24], [610, 120, 24], [92, 620, 20], [628, 620, 20], [200, 92, 18], [520, 92, 18], [120, 690, 16], [600, 690, 16]]) { d.pose('Ivoire', etoile(x, y, r, 4, 0.5)); }
    });
    d.symetrie(360, () => { for (const y of [68, 956]) { d.pose('Bronze', secteur(60, y < 500 ? 60 : 964, 0, 66, y < 500 ? 0 : -Math.PI / 2, y < 500 ? Math.PI / 2 : 0)); d.pose('Prune', secteur(60, y < 500 ? 60 : 964, 0, 52, y < 500 ? 0 : -Math.PI / 2, y < 500 ? Math.PI / 2 : 0)); d.pose('Safran', secteur(60, y < 500 ? 60 : 964, 0, 26, y < 500 ? 0 : -Math.PI / 2, y < 500 ? Math.PI / 2 : 0)); } });
  },
} satisfies Modele;
