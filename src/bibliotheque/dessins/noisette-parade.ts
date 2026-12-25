import { ovale, plaque, poly, rect, ruban, sous, suite } from '../crayon';
import { etoiles } from '../motifs';
import { pastille, soldat, type Tenue } from '../soldat';
import type { Modele } from '../types';

export default {
  fond: 'Nuit',
  couleurs: {
    Nuit: '#23294f', Indigo: '#434a86', Lavande: '#918fc6', Neige: '#fcf5ea', Glace: '#c3d5e6', Lin: '#dcc3ae', Rouge: '#d03440', Grenat: '#83213d', Rose: '#f0938f', Peau: '#f7cba2', Or: '#f6bd45', Bronze: '#b27433', Flamme: '#fde48d',
    Bleu: '#3773b8', Marine: '#234a7c', Vert: '#3f8f63', Sapin: '#1d5449', Violet: '#7a4aa2', Brique: '#a65a48', Noyer: '#5e3a3a', Turquoise: '#6cc3bd',
  },
  dessiner(d) {
    const h = suite(51);
    // Rue de la ville, la nuit : maisons, fenêtres, guirlandes
    etoiles(d, 'Flamme', [60, 40, 17], [170, 80, 15], [290, 36, 18], [420, 70, 16], [540, 34, 17], [660, 76, 17]);
    for (const [x, l, y, a, b] of [[-10, 132, 230, 'Brique', 'Violet'], [122, 118, 170, 'Indigo', 'Vert'], [240, 120, 250, 'Lavande', 'Grenat'], [360, 124, 190, 'Brique', 'Marine'], [484, 116, 240, 'Indigo', 'Rouge'], [600, 130, 180, 'Lavande', 'Sapin']] as const) {
      d.pose(a, rect(x, y, l, 600)); d.pose(b, poly([x - 8, y + 6], [x + l / 2, y - 84], [x + l + 8, y + 6])); d.pose('Neige', ruban([x - 8, y + 2, 16], [x + l / 2, y - 84, 20], [x + l + 8, y + 2, 16])); d.pose('Flamme', ovale(x + l / 2, y - 26, 14));
      for (let j = 0; j < 4; j++) for (const u of [0.28, 0.72]) { const X = x + l * u, Y = y + 28 + j * 84; d.pose('Noyer', rect(X - 21, Y, 42, 54)); d.pose(h() < 0.72 ? 'Or' : 'Nuit', rect(X - 13, Y + 8, 26, 38)); d.pose('Neige', plaque(X - 25, Y + 48, 50, 13, 5)); }
    }
    for (const [y, k] of [[140, 40], [318, 44]] as const) for (let i = 0; i < 12; i++) { const x = 20 + i * 62, v = y + k * Math.sin(((i % 6) / 5) * Math.PI); d.pose(['Rouge', 'Turquoise', 'Or', 'Violet'][i % 4], poly([x - 18, v - 12], [x + 18, v - 12], [x, v + 24])); }
    // Pavés enneigés
    d.pose('Glace', sous([[-20, 800], [360, 780], [740, 800]])); for (let j = 0; j < 4; j++) for (let i = -1; i < 8; i++) if ((i * 3 + j * 2) % 4 !== 1) d.pose((i + j) % 3 ? 'Lavande' : 'Neige', plaque(i * 100 + (j % 2) * 50 + 4, 826 + j * 50, 90, 40, 14));
    // Trois casse-noisettes
    const base = { pantalon: 'Neige', pantalonOmbre: 'Glace', bottes: 'Nuit', bottesOmbre: 'Indigo', or: 'Or', orOmbre: 'Bronze', peau: 'Peau', joue: 'Rose', barbe: 'Neige', barbeOmbre: 'Lin', levre: 'Grenat' };
    const tenues: [number, number, number, Tenue][] = [
      [142, 930, 0.84, { ...base, veste: 'Bleu', vesteOmbre: 'Marine', chapeau: 'Marine', chapeauOmbre: 'Nuit', plumet: 'Turquoise', socle: 'Violet', arme: 'canne' }],
      [580, 930, 0.84, { ...base, veste: 'Vert', vesteOmbre: 'Sapin', chapeau: 'Violet', chapeauOmbre: 'Nuit', plumet: 'Or', socle: 'Violet', arme: 'sabre' }],
      [360, 984, 0.98, { ...base, veste: 'Rouge', vesteOmbre: 'Grenat', chapeau: 'Nuit', chapeauOmbre: 'Indigo', plumet: 'Rouge', socle: 'Vert', arme: 'tambour' }],
    ];
    for (const [x, y, k, t] of tenues) d.a(x, y, { echelle: k }, () => soldat(d, t));
    // Bonbons et flocons
    pastille(d, 46, 976, 34, 'Neige', 'Rouge'); pastille(d, 676, 976, 34, 'Neige', 'Vert'); pastille(d, 236, 996, 24, 'Neige', 'Violet'); pastille(d, 490, 998, 24, 'Neige', 'Bleu');
    for (let k = 0; k < 24; k++) d.pose('Neige', ovale(h() * 720, h() * 190, 7 + h() * 4));
  },
} satisfies Modele;
