import { courbe, etoile, ovale, plaque, poly, ruban } from '../crayon';
import type { Modele } from '../types';

export default {
  fond: 'Prune',
  couleurs: { Prune: '#5a3a5e', Framboise: '#a8375c', Dragée: '#f3b3c0', Crème: '#fff0dc', Vanille: '#f2d59b', Caramel: '#c98647', Cerise: '#cf2f45', Menthe: '#7fc3b1', Citron: '#f6c945' },
  dessiner(d) {
    d.pose('Framboise', ovale(360, 470, 330)); d.pose('Prune', plaque(-20, 860, 760, 200, 1)); d.pose('Vanille', ovale(360, 880, 270, 46)); d.pose('Caramel', courbe([110, 896], [360, 930], [610, 896], [540, 950], [360, 966], [180, 950]));
    // Caissette plissée
    const caisse = poly([164, 610], [556, 610], [492, 884], [228, 884]); d.pose('Menthe', caisse);
    d.dans(caisse, () => { for (let i = 0; i < 6; i++) { const x = 176 + i * 66, b = 232 + i * 46; d.pose(i % 2 ? 'Crème' : 'Menthe', poly([x, 600], [x + 34, 600], [b + 26, 890], [b, 890])); } });
    // Crème en trois tours
    const tour = (x: number, y: number, l: number, h: number) => { const f = courbe([x - l, y], [x - l * 0.86, y - h * 0.7], [x, y - h], [x + l * 0.86, y - h * 0.7], [x + l, y], [x + l * 0.7, y + h * 0.42], [x, y + h * 0.5], [x - l * 0.7, y + h * 0.42]); d.volume(f, 'Dragée', 'Framboise', -9, -14); d.dans(f, () => d.pose('Crème', ruban([x - l * 0.9, y - h * 0.25, 10], [x - l * 0.3, y + h * 0.02, h * 0.3], [x + l * 0.4, y - h * 0.3, h * 0.26], [x + l * 0.85, y - h * 0.62, 8]))); };
    tour(360, 580, 232, 130); tour(364, 442, 176, 118); tour(356, 318, 112, 100);
    // Cerise
    d.pose('Prune', ruban([372, 190, 14], [390, 120, 13], [440, 74, 15])); d.volume(ovale(362, 214, 60), 'Cerise', 'Framboise', 12, 14); d.pose('Crème', ovale(340, 192, 14, 11, -0.6));
    // Vermicelles et étoiles
    for (const [x, y, a, c] of [[214, 560, 0.6, 'Citron'], [300, 640, -0.5, 'Menthe'], [440, 630, 0.4, 'Citron'], [508, 540, -0.8, 'Menthe'], [250, 440, -0.4, 'Cerise'], [440, 470, 0.7, 'Menthe'], [330, 372, 0.4, 'Citron']] as const) d.a(x, y, { angle: a }, () => d.pose(c, plaque(-20, -8, 40, 16, 7)));
    for (const [x, y, r] of [[90, 130, 34], [640, 190, 40], [610, 60, 24], [60, 700, 26], [664, 720, 30]]) d.pose('Citron', etoile(x, y, r, 4, 0.42));
  },
} satisfies Modele;
