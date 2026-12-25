import { feuille, ovale, rect } from '../crayon';
import { etoiles } from '../motifs';
import { soldat } from '../soldat';
import type { Modele } from '../types';

export default {
  fond: 'Sapin',
  couleurs: { Sapin: '#1f5148', Mousse: '#4a8c66', Neige: '#fbf4e8', Lin: '#d9c8b8', Rouge: '#c9303c', Grenat: '#84203a', Or: '#f3b843', Bronze: '#ad7030', Peau: '#f6c79c', Rose: '#ec8c86', Nuit: '#2c2b4a', Bleu: '#46618f' },
  dessiner(d) {
    d.pose('Mousse', ovale(360, 470, 310, 440)); d.pose('Bleu', rect(-10, 930, 740, 110)); d.pose('Neige', ovale(360, 960, 330, 40));
    d.a(360, 958, { echelle: 1.03 }, () => soldat(d, { veste: 'Rouge', vesteOmbre: 'Grenat', pantalon: 'Neige', pantalonOmbre: 'Lin', bottes: 'Nuit', bottesOmbre: 'Bleu', or: 'Or', orOmbre: 'Bronze', peau: 'Peau', joue: 'Rose', barbe: 'Neige', barbeOmbre: 'Lin', chapeau: 'Nuit', chapeauOmbre: 'Bleu', plumet: 'Rouge', socle: 'Rouge', levre: 'Grenat' }));
    etoiles(d, 'Or', [70, 90, 34], [650, 80, 38], [44, 400, 24], [676, 430, 26], [80, 760, 26], [640, 740, 30]);
    for (const [x, m] of [[70, 1], [650, -1]]) { for (const a of [-2.5, -1.57, -0.6]) d.pose('Mousse', feuille(x, 960, 78, 40, a)); for (const [u, v] of [[-14, 0], [16, 4], [0, -22]]) d.pose('Rouge', ovale(x + u * m, 956 + v, 16)); }
  },
} satisfies Modele;
