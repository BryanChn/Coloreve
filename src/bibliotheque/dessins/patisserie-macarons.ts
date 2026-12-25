import { courbe, ovale, plaque, poly, rect, ruban, secteur, sous } from '../crayon';
import { fleur, rameau } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Sauge',
  couleurs: {
    Sauge: '#8fae9b', Tilleul: '#c3d3a0', Pistache: '#9cbf5e', Olive: '#5e7c45', Rose: '#ee9aae', Framboise: '#bf3f66', Lavande: '#a792d0', Violette: '#68508f', Citron: '#f8d667', Miel: '#dc9a3c', Chocolat: '#6b4034', Praline: '#b98260', Crème: '#fdf1dd', Faïence: '#5f93b8', Nuit: '#34496d',
  },
  dessiner(d) {
    // Papier peint à rayures, nappe
    for (let i = 0; i < 5; i++) d.pose('Tilleul', rect(40 + i * 150, -10, 68, 800));
    d.pose('Crème', sous([[-20, 790], [360, 770], [740, 790]])); for (let i = 0; i < 9; i++) d.pose(i % 2 ? 'Rose' : 'Framboise', poly([i * 90 - 40, 1030], [i * 90, 960], [i * 90 + 40, 1030]));
    // Une coque, sa collerette, sa crème, l'autre coque
    const macaron = (x: number, y: number, l: number, a: number, [clair, fonce, creme]: [string, string, string]) => d.a(x, y, { angle: a }, () => {
      const h = l * 0.42;
      const bas = courbe([-l, 10, 1], [l, 10, 1], [l * 0.93, h * 0.6], [l * 0.55, h], [-l * 0.55, h], [-l * 0.93, h * 0.6]); d.volume(bas, clair, fonce, -4, -16);
      d.pose(fonce, plaque(-l * 1.03, 2, l * 2.06, 20, 9)); d.pose(creme, plaque(-l * 0.96, -20, l * 1.92, 26, 12)); d.pose(fonce, plaque(-l * 1.03, -38, l * 2.06, 20, 9));
      const haut = courbe([-l, -32, 1], [-l * 0.94, -h * 0.9], [-l * 0.5, -h * 1.5], [l * 0.5, -h * 1.5], [l * 0.94, -h * 0.9], [l, -32, 1]); d.volume(haut, clair, fonce, -10, -12); d.pose('Crème', ruban([-l * 0.62, -h * 1.12, 5], [-l * 0.35, -h * 1.3, 15], [0, -h * 1.36, 6]));
    });
    // Assiette sur pied
    d.pose('Faïence', poly([330, 850], [430, 850], [450, 930], [310, 930])); d.pose('Nuit', ovale(380, 934, 130, 20)); d.volume(courbe([110, 826, 1], [650, 826, 1], [560, 872], [200, 872]), 'Faïence', 'Nuit', 0, -14); d.pose('Crème', ovale(380, 824, 280, 22));
    macaron(270, 762, 118, 0.02, ['Rose', 'Framboise', 'Crème']); macaron(502, 762, 118, -0.03, ['Pistache', 'Olive', 'Chocolat']);
    macaron(384, 646, 116, 0.05, ['Citron', 'Miel', 'Framboise']); macaron(376, 532, 112, -0.05, ['Lavande', 'Violette', 'Crème']); macaron(388, 420, 108, 0.06, ['Praline', 'Chocolat', 'Miel']); macaron(380, 312, 102, -0.1, ['Rose', 'Framboise', 'Pistache']);
    // Fleurs au sommet et sur la table
    rameau(d, [[90, 1000, 12], [70, 860, 11], [120, 720, 10]], 5, 84, 40, ['Pistache', 'Olive'], 'Olive'); fleur(d, 120, 690, 54, 6, 'Crème', 'Citron', 'Lavande'); fleur(d, 60, 800, 44, 5, 'Rose', 'Citron', 'Crème');
    fleur(d, 400, 204, 58, 6, 'Lavande', 'Citron', 'Crème'); d.pose('Olive', ruban([340, 236, 4], [300, 206, 32], [258, 214, 3])); d.pose('Olive', ruban([456, 234, 4], [498, 206, 32], [540, 220, 3]));
    // Tasse de thé
    d.pose('Nuit', secteur(690, 880, 34, 56, -1.7, 1.7)); d.volume(courbe([540, 830, 1], [700, 830, 1], [690, 910], [650, 950], [590, 950], [550, 910]), 'Crème', 'Faïence', -16, 0); d.pose('Faïence', ovale(620, 830, 80, 19)); d.pose('Miel', ovale(620, 832, 64, 12)); d.pose('Nuit', ovale(620, 958, 96, 14)); fleur(d, 612, 890, 28, 5, 'Rose', 'Citron');
    d.pose('Crème', ruban([600, 800, 3], [580, 760, 17], [612, 720, 18], [596, 676, 3]));
  },
} satisfies Modele;
