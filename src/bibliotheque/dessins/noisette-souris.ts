import { courbe, ovale, plaque, poly, rect, ruban } from '../crayon';
import { bougie, etoiles } from '../motifs';
import { pastille, souris } from '../soldat';
import type { Modele } from '../types';

export default {
  fond: 'Nuit',
  couleurs: {
    Nuit: '#2a2650', Prune: '#4d3b7d', Lilas: '#9481c2', Rouge: '#c22f45', Grenat: '#7a1f42', Rose: '#f2a2a4', Or: '#f4bb45', Ambre: '#c67a31', Neige: '#fdf3df', Gris: '#8c90a8', Ardoise: '#5c5f7e', Perle: '#cdd0dc',
    Fromage: '#fbd76a', Bois: '#8b5640', Noyer: '#5a3535', Menthe: '#6fb79a',
  },
  dessiner(d) {
    // Salle du trône : rideaux, tapis, fenêtre de lune
    for (let i = 0; i < 6; i++) d.pose('Prune', rect(i * 130 - 10, -10, 66, 900)); d.pose('Lilas', ovale(360, 390, 262, 330)); d.pose('Prune', ovale(360, 390, 232, 300)); d.pose('Neige', ovale(480, 210, 48)); etoiles(d, 'Fromage', [220, 220, 22], [300, 140, 17], [170, 380, 17], [556, 330, 18], [540, 470, 16]);
    d.symetrie(360, () => { for (let i = 0; i < 4; i++) d.pose(i % 2 ? 'Grenat' : 'Rouge', courbe([-20 + i * 42, -20, 1], [36 + i * 42, -20, 1], [24 + i * 34, 300], [-10 + i * 16, 560], [6 + i * 26, 900, 1], [-40 + i * 26, 900, 1], [-40 + i * 16, 560], [-20 + i * 34, 300])); d.pose('Or', ruban([-10, 556, 26], [50, 574, 26], [100, 540, 14])); });
    for (let i = 0; i < 8; i++) d.pose(i % 2 ? 'Rouge' : 'Grenat', courbe([i * 90, -10, 1], [i * 90 + 90, -10, 1], [i * 90 + 78, 60], [i * 90 + 45, 84], [i * 90 + 12, 60])); for (let i = 0; i < 7; i++) d.pose('Or', ovale(90 + i * 90, 46, 15, 21));
    d.pose('Noyer', rect(-10, 880, 740, 160)); for (let i = 0; i < 6; i++) d.pose('Bois', poly([i * 130 + 6, 886], [i * 130 + 118, 886], [i * 150 + 80 - 40, 1030], [i * 150 - 90, 1030]));
    // Grand fromage, puis le roi
    d.pose('Ambre', poly([110, 820], [630, 820], [630, 930], [110, 930])); d.pose('Fromage', poly([110, 820], [420, 740], [630, 820])); for (const [x, y, r] of [[170, 876, 24], [270, 900, 17], [452, 870, 27], [564, 892, 20], [348, 862, 14]]) d.pose('Fromage', ovale(x, y, r, r * 0.86)); d.pose('Ambre', ovale(300, 796, 28, 10), ovale(500, 798, 24, 9));
    d.a(364, 812, { echelle: 1.78 }, () => { d.pose('Rouge', courbe([-50, -186, 1], [50, -186, 1], [104, -60], [118, 0, 1], [-118, 0, 1], [-104, -60])); for (let i = 0; i < 6; i++) { d.pose(i % 2 ? 'Perle' : 'Neige', plaque(-118 + i * 39.4, -10, 39.4, 20, 6)); } souris(d, { poil: 'Gris', ombre: 'Ardoise', ventre: 'Neige', rose: 'Rose', habit: 'Menthe', habitOmbre: 'Ardoise', or: 'Or', roi: true, epee: 'Perle' }); });
    // Chandelles, bonbons, noisettes
    bougie(d, 62, 960, 150, 38, { cire: 'Neige', ombre: 'Perle', halo: 'Ambre', flamme: 'Or', coeur: 'Neige' }); bougie(d, 668, 960, 120, 38, { cire: 'Neige', ombre: 'Perle', halo: 'Ambre', flamme: 'Or', coeur: 'Neige' });
    pastille(d, 160, 978, 34, 'Neige', 'Rouge'); pastille(d, 236, 990, 26, 'Neige', 'Menthe'); pastille(d, 560, 982, 33, 'Neige', 'Rouge');
    for (const [x, y, a] of [[330, 976, 0.2], [400, 986, -0.4], [480, 974, 0.5]]) d.a(x, y, { angle: a }, () => { d.pose('Bois', courbe([0, 32], [-30, 6], [-24, -10], [24, -10], [30, 6])); d.pose('Ambre', courbe([-31, -4], [-20, -26], [0, -36], [20, -26], [31, -4], [0, 4])); });
  },
} satisfies Modele;
