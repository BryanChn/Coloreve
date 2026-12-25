import { etoile, ovale, plaque, poly, ruban, secteur } from '../crayon';
import { bougie, etoiles } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Minuit',
  couleurs: { Minuit: '#262a54', Violette: '#5b4390', Lilas: '#a88fd6', Lune: '#fcf0cd', Or: '#efb540', Bronze: '#9c6238', Émeraude: '#2f8570', Bouteille: '#1c5150', Parchemin: '#e6cda0', Lagon: '#5cb8c6' },
  dessiner(d) {
    d.pose('Violette', ovale(360, 420, 320, 380)); d.pose('Lilas', ovale(360, 330, 214)); d.pose('Lune', ovale(330, 310, 158)); d.pose('Lilas', ovale(396, 270, 128));
    etoiles(d, 'Or', [90, 110, 34], [630, 100, 40], [54, 420, 24], [674, 440, 28], [420, 260, 46]);
    // Table et bougies
    d.pose('Bronze', plaque(-20, 900, 760, 200, 1)); d.pose('Parchemin', poly([40, 960], [680, 960], [740, 1030], [-20, 1030]));
    bougie(d, 96, 910, 170, 62, { cire: 'Lune', ombre: 'Parchemin', flamme: 'Or', coeur: 'Lune' }); bougie(d, 632, 910, 110, 62, { cire: 'Lune', ombre: 'Parchemin', flamme: 'Or', coeur: 'Lune' });
    // Le grimoire, debout
    d.pose('Bouteille', plaque(178, 452, 384, 474, 22)); d.pose('Lune', plaque(196, 868, 356, 40, 8)); d.pose('Émeraude', plaque(200, 440, 370, 434, 20)); d.pose('Bouteille', plaque(200, 440, 54, 434, 16));
    for (const y of [500, 640, 780]) d.pose('Or', plaque(196, y, 60, 26, 8));
    d.pose('Or', plaque(280, 470, 262, 374, 14)); d.pose('Émeraude', plaque(298, 488, 226, 338, 8)); for (const [x, y, a] of [[298, 488, 0], [524, 488, 1], [524, 826, 2], [298, 826, 3]] as const) d.pose('Or', secteur(x, y, 0, 44, (a * Math.PI) / 2, ((a + 1) * Math.PI) / 2));
    // Une comète et un œil de pierre sur la couverture
    d.pose('Or', ovale(411, 657, 84)); d.pose('Bouteille', ovale(411, 657, 66)); d.pose('Lagon', ovale(411, 657, 46)); d.pose('Lune', etoile(411, 657, 36, 5, 0.5));
    d.pose('Bronze', plaque(536, 620, 54, 74, 12)); d.pose('Or', ovale(562, 656, 14));
    // Magie qui s'échappe
    d.pose('Lagon', ruban([230, 440, 4], [170, 370, 22], [240, 300, 26], [190, 220, 20], [230, 160, 4])); d.pose('Lagon', ruban([500, 440, 4], [570, 380, 22], [520, 320, 22], [580, 240, 4]));
  },
} satisfies Modele;
