import { courbe, etoile, feuille, ovale, plaque, poly, rect, ruban, secteur, sous, type Point } from '../crayon';
import { nuage, rayons } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Pêche',
  couleurs: {
    Pêche: '#f8d3a4', Soleil: '#fbeab8', Abricot: '#efa968', Corail: '#dc6b52', Grenat: '#97344a', Prune: '#552a49',
    Voile: '#f3e6d0', Lin: '#d3b792', Bois: '#a8693f', Noyer: '#6b4037', Or: '#e3a83c', Brume: '#c8a7b7',
    Écume: '#d5ece4', Lagon: '#7cc0bd', Égée: '#3b8a9f', Large: '#2a5a7e', Abysse: '#22395d',
  },
  dessiner(d) {
    // Soleil couchant
    rayons(d, 470, 380, 0, 900, 30, ['Pêche', 'Abricot'], 0.05);
    d.pose('Corail', ovale(470, 380, 196)); d.pose('Abricot', ovale(470, 380, 164)); d.pose('Soleil', ovale(470, 380, 130));
    nuage(d, -50, 190, 150, [36, 60, 44], 'Voile', 'Brume', 15); nuage(d, 520, 760, 120, [40, 56, 34], 'Voile', 'Brume', 15); nuage(d, 560, 770, 300, [30, 44, 28], 'Voile', 'Brume', 13); nuage(d, -60, 110, 330, [30, 46], 'Voile', 'Brume', 13);
    // Mer du fond et îles
    d.pose('Brume', courbe([-20, 560, 1], [-20, 490, 1], [40, 470], [100, 506], [160, 496], [220, 560, 1])); d.pose('Prune', courbe([-20, 560, 1], [-20, 526, 1], [60, 510], [130, 540], [170, 560, 1]));
    d.pose('Égée', rect(-10, 552, 740, 500));
    d.pose('Soleil', courbe([380, 566], [470, 558], [570, 566], [470, 575]), courbe([410, 590], [490, 582], [600, 592], [500, 601])); d.pose('Abricot', courbe([440, 614], [520, 606], [630, 616], [530, 626]));
    // Rocher des sirènes
    const roc = courbe([510, 720, 1], [526, 640], [560, 570], [610, 546], [650, 530], [690, 510], [740, 516, 1], [740, 760, 1], [510, 760, 1]);
    d.pose('Prune', roc); d.dans(roc, () => { d.pose('Grenat', courbe([560, 700], [572, 620], [600, 574], [624, 580], [606, 640], [600, 720]), courbe([650, 500], [684, 474], [700, 500], [676, 560], [650, 570])); d.pose('Brume', courbe([640, 610], [680, 600], [700, 640], [670, 690], [640, 670])); });
    // Sirène, de dos, et sa lyre
    d.a(640, 486, { echelle: 1.06 }, () => {
      d.volume(courbe([-22, 40], [-60, 54], [-86, 92], [-88, 126], [-70, 132], [-50, 100], [-10, 84], [26, 70], [24, 34]), 'Lagon', 'Égée', -3, -12);
      d.pose('Écume', courbe([-78, 122, 1], [-112, 120], [-126, 146, 1], [-96, 144], [-82, 170, 1], [-64, 144], [-66, 124, 1]));
      d.pose('Voile', courbe([-20, -24], [2, -34], [24, -22], [26, 20], [28, 46], [-24, 46], [-20, 10])); d.pose('Voile', ruban([-12, -16, 15], [-40, -6, 14], [-52, -30, 13]));
      d.pose('Or', secteur(-62, -42, 16, 29, 0.35, Math.PI - 0.35)); d.pose('Or', ruban([-88, -34, 12], [-92, -58, 12], [-82, -76, 9]), ruban([-36, -34, 12], [-32, -58, 12], [-42, -76, 9])); d.trait([-88, -64, 3], [-36, -64, 3]); for (const x of [-74, -62, -50]) d.trait([x, -64, 1.6], [x, -18, 1.6]);
      const cheveux = courbe([2, -84], [30, -70], [33, -34], [40, 0], [30, 44], [12, 30], [6, -4], [-10, -24], [-26, -34], [-28, -60]);
      d.volume(cheveux, 'Grenat', 'Prune', 9, 0, 'Corail', 0.9); d.pose('Or', ruban([-26, -56, 12], [4, -66, 13], [32, -54, 12]));
    });
    // Vagues derrière le bateau
    const vague = (y: number, h: number, l: number, dx: number, base: string, crete: string, creux: string) => {
      const pts: Point[] = []; for (let x = -l + dx; x < 740 + l; x += l) pts.push([x, y], [x + l * 0.5, y - h * 0.55]);
      d.pose(base, sous(pts));
      for (let x = -l + dx; x < 740; x += l) {
        d.pose(crete, courbe([x + l * 0.02, y + 6, 1], [x + l * 0.26, y - h * 0.5], [x + l * 0.6, y - h], [x + l * 0.92, y - h * 0.62], [x + l * 0.9, y - h * 0.28, 1], [x + l * 0.72, y - h * 0.5], [x + l * 0.52, y - h * 0.34], [x + l * 0.6, y + 2, 1], [x + l * 0.3, y + 12]));
        d.pose(creux, courbe([x + l * 0.16, y + 4], [x + l * 0.36, y - h * 0.42], [x + l * 0.5, y - h * 0.46], [x + l * 0.42, y - h * 0.16], [x + l * 0.44, y + 3]));
      }
    };
    vague(706, 54, 170, 30, 'Large', 'Lagon', 'Égée');
    d.a(-6, 132, { echelle: 0.84 }, () => {
      // Mât, vergue, voile
      d.pose('Noyer', ruban([300, 96, 13], [298, 400, 16], [296, 730, 18])); d.pose('Corail', courbe([302, 70, 1], [250, 82], [206, 70, 1], [224, 94], [204, 116, 1], [252, 110], [302, 118, 1]));
      d.trait([300, 130, 2], [150, 420, 2], [84, 660, 2]); d.trait([300, 130, 2], [470, 420, 2], [536, 650, 2]);
      const voile = courbe([112, 176, 1], [300, 190], [492, 176, 1], [520, 320], [490, 500, 1], [300, 536], [116, 500, 1], [92, 330]);
      d.pose('Voile', voile);
      d.dans(voile, () => {
        for (const x of [142, 254, 366, 478]) d.pose('Corail', ruban([x, 160, 44], [x + (x - 300) * 0.16, 330, 48], [x, 560, 44]));
        d.pose('Lin', courbe([80, 470, 1], [300, 510], [530, 470, 1], [530, 560, 1], [80, 560, 1]));
        // Oeil peint, contre le mauvais sort
        d.pose('Soleil', ovale(302, 336, 104)); d.pose('Grenat', ovale(302, 336, 90)); d.pose('Voile', courbe([222, 338, 1], [262, 290], [342, 290], [382, 338, 1], [342, 378], [262, 378])); d.pose('Égée', ovale(302, 334, 38)); d.pose('Abysse', ovale(302, 334, 20)); d.pose('Écume', ovale(290, 320, 8));
      });
      d.pose('Bois', ruban([84, 170, 14], [300, 184, 18], [520, 170, 14])); for (const x of [120, 210, 390, 480]) d.pose('Noyer', plaque(x - 7, 164, 14, 28, 4));
      // Coque
      const coque = courbe([24, 640, 1], [60, 660], [120, 700], [300, 716], [470, 700], [560, 640], [584, 540], [560, 500, 1], [620, 520], [634, 600], [612, 700], [560, 800], [440, 850], [200, 850], [90, 800], [40, 730], [10, 700, 1]);
      d.pose('Bois', coque);
      d.dans(coque, () => {
        d.pose('Grenat', courbe([-10, 700, 1], [60, 740], [200, 776], [430, 776], [560, 740], [660, 600, 1], [660, 900, 1], [-10, 900, 1])); d.pose('Noyer', courbe([-10, 770, 1], [100, 800], [220, 822], [430, 822], [580, 780], [660, 700, 1], [660, 900, 1], [-10, 900, 1]));
        d.pose('Or', ruban([20, 668, 13], [120, 722, 15], [300, 740, 15], [480, 722, 15], [590, 660, 13]));
      });
      d.pose('Or', courbe([556, 506, 1], [540, 470], [560, 430], [606, 424], [634, 456], [622, 490], [592, 490], [590, 466, 1], [606, 460], [586, 450], [570, 470], [590, 520, 1]));
      // Bélier et oeil de proue
      d.pose('Or', poly([-4, 716], [40, 694], [64, 740], [40, 762])); d.pose('Voile', courbe([62, 728, 1], [88, 706], [122, 720], [136, 744, 1], [106, 756], [80, 748])); d.pose('Abysse', ovale(100, 732, 13));
      // Boucliers
      for (let i = 0; i < 6; i++) { const x = 176 + i * 66, y = 704 - Math.max(0, i - 3) ** 2 * 5 - (i === 0 ? 6 : 0); d.pose(i % 2 ? 'Or' : 'Égée', ovale(x, y, 30)); d.pose(i % 2 ? 'Corail' : 'Voile', ovale(x, y, 20)); d.pose(i % 2 ? 'Voile' : 'Grenat', i % 2 ? etoile(x, y, 15, 5, 0.5) : ovale(x, y, 9)); }
      // Rames
      for (let i = 0; i < 6; i++) { const x = 170 + i * 66; d.pose('Lin', ruban([x, 768, 13], [x - 40, 850, 13], [x - 66, 906, 13])); d.pose('Abricot', feuille(x - 58, 890, 66, 32, 2.02)); }
    });
    // Vagues devant
    vague(884, 76, 190, -60, 'Égée', 'Écume', 'Lagon'); vague(948, 80, 210, 20, 'Large', 'Lagon', 'Écume'); vague(1014, 74, 180, -40, 'Abysse', 'Égée', 'Lagon');
    // Dauphin
    d.a(600, 850, { angle: 0.1, echelle: 1.1 }, () => {
      const f = courbe([-94, 26, 1], [-76, 4], [-50, -30], [0, -46], [46, -28], [78, 16], [84, 40], [56, 22], [10, 4], [-40, 10], [-66, 26]);
      d.pose('Abysse', courbe([-10, -40, 1], [10, -78], [34, -80, 1], [30, -52], [36, -30, 1])); d.volume(f, 'Large', 'Écume', 0, 15); d.pose('Abysse', courbe([78, 28, 1], [66, 60], [80, 78, 1], [94, 56], [122, 54, 1], [106, 34])); d.pose('Abysse', courbe([-24, 4, 1], [-20, 34], [2, 44, 1], [8, 20], [6, 2, 1])); d.encre(ovale(-60, -4, 4.4)); d.trait([-88, 20, 1], [-70, 16, 2.4], [-56, 8, 1]);
    });
  },
} satisfies Modele;
