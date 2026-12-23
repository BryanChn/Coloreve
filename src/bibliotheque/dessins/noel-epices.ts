import { courbe, etoile, feuille, ovale, plaque, poly, rect, ruban, secteur, sous, type Crayon } from '../crayon';
import type { Modele } from '../types';

const T = Math.PI * 2;
function sucette(d: Crayon, x: number, y: number, r: number, h: number, a: string, b: string) {
  d.pose('Sucre', rect(x - 6.5, y, 13, h)); d.pose(a, ovale(x, y, r)); for (let i = 0; i < 6; i += 2) d.pose(b, secteur(x, y, 0, r, (i * T) / 6, ((i + 1) * T) / 6)); d.pose('Sucre', ovale(x, y, r * 0.27));
}
function canne(d: Crayon, x: number, y: number, k: number, miroir = false) {
  d.a(x, y, { echelle: k, miroir }, () => {
    const f = ruban([0, 0, 26], [0, -70, 26], [0, -140, 26], [16, -178, 26], [50, -176, 26], [62, -140, 25]); d.pose('Sucre', f);
    d.dans(f, () => { for (let i = 0; i < 4; i++) d.pose('Cerise', poly([-20, -8 - i * 40], [20, -30 - i * 40], [20, -12 - i * 40], [-20, 10 - i * 40])); d.pose('Cerise', poly([4, -210], [22, -210], [30, -150], [16, -150]), poly([42, -200], [80, -186], [70, -164], [36, -170])); });
  });
}

export default {
  fond: 'Soir',
  couleurs: {
    Soir: '#3c4a7d', Lavande: '#8d90c4', Glace: '#c2d8ea', Sucre: '#f8f3ec', Crème: '#f4dcae', Caramel: '#dba055', Épice: '#b36f3b', Biscuit: '#8a4d30',
    Chocolat: '#55302a', Cerise: '#c23446', Framboise: '#7d2142', Fraise: '#ee9aa2', Citron: '#f3c848', Menthe: '#7cc2a4', Sapin: '#3a7a63', Orange: '#e67f3c',
  },
  dessiner(d) {
    // Ciel, lune-biscuit, flocons
    d.pose('Lavande', sous([[-20, 250], [160, 200], [360, 240], [560, 190], [740, 240]]));
    d.pose('Crème', ovale(130, 130, 70)); d.croissant(ovale(130, 130, 70), 'Caramel', 9, 10); for (const [x, y] of [[104, 110], [146, 96], [150, 148], [108, 156]]) d.pose('Chocolat', ovale(x, y, 9));
    const flocon = (x: number, y: number, r: number) => { for (let i = 0; i < 6; i++) d.pose('Sucre', feuille(x, y, r, r * 0.42, (i * T) / 6)); d.pose('Glace', ovale(x, y, r * 0.28)); };
    flocon(610, 90, 44); flocon(270, 60, 34); flocon(480, 50, 30); flocon(50, 300, 34); flocon(676, 260, 38); flocon(220, 210, 28);
    // Collines de glaçage
    d.pose('Glace', sous([[-20, 560], [120, 500], [300, 540], [480, 490], [740, 550]]));
    // Sapins en cornet
    const cornet = (x: number, y: number, k: number, a: string, b: string) => d.a(x, y, { echelle: k }, () => { const f = courbe([0, -190, 1], [34, -110], [62, 0, 1], [0, 12], [-62, 0, 1], [-34, -110]); d.pose(a, f); d.dans(f, () => { for (const t of [-150, -98, -46]) d.pose(b, ruban([-70, t + 26, 17], [0, t + 14, 20], [70, t - 14, 17])); }); for (const [u, v, c] of [[-20, -30, 'Cerise'], [22, -62, 'Citron'], [-8, -112, 'Fraise'], [30, -10, 'Orange']] as const) d.pose(c, ovale(u, v, 8.5)); d.pose('Citron', etoile(0, -196, 24, 5, 0.5)); });
    cornet(70, 640, 1.05, 'Menthe', 'Sapin'); cornet(652, 640, 1.1, 'Menthe', 'Sapin');
    // Maison
    d.pose('Biscuit', rect(478, 250, 50, 130)); d.pose('Épice', rect(478, 280, 50, 15), rect(478, 316, 50, 15)); d.pose('Sucre', courbe([466, 262, 1], [470, 236], [502, 228], [536, 236], [540, 262, 1], [526, 280], [514, 262], [500, 284], [486, 262], [476, 276]));
    const mur = poly([176, 770], [176, 480], [360, 260], [544, 480], [544, 770]); d.volume(mur, 'Épice', 'Biscuit', 26, 0, 'Caramel', 0.6);
    // Toit
    d.pose('Biscuit', poly([122, 520], [360, 214], [598, 520], [560, 548], [360, 292], [160, 548]));
    d.symetrie(360, () => {
      d.pose('Sucre', courbe([110, 512, 1], [360, 190, 1], [360, 240, 1], [336, 262], [326, 296], [306, 292], [292, 338], [268, 334], [254, 384], [230, 380], [212, 432], [190, 428], [172, 486], [150, 478], [138, 532], [120, 536]));
      for (let i = 0; i < 6; i++) { const t = i / 5.6, x = 140 + t * 196, y = 502 - t * 254; d.pose(['Cerise', 'Citron', 'Menthe', 'Orange', 'Fraise', 'Lavande'][i], ovale(x, y, 14, 14)); }
    });
    d.pose('Cerise', courbe([360, 254, 1], [324, 220], [328, 186], [360, 200, 1], [392, 186], [396, 220])); d.pose('Fraise', ovale(340, 206, 8, 7));
    // Fenêtre ronde et volutes
    d.pose('Sucre', ovale(360, 390, 50)); d.pose('Citron', ovale(360, 390, 36)); d.trait([360, 354, 4], [360, 426, 4]); d.trait([324, 390, 4], [396, 390, 4]); for (let i = 0; i < 8; i++) d.pose(i % 2 ? 'Cerise' : 'Menthe', ovale(360 + Math.cos((i * T) / 8) * 64, 390 + Math.sin((i * T) / 8) * 64, 10));
    // Frise de glaçage
    d.pose('Sucre', ruban([180, 492, 14], [270, 500, 14], [360, 494, 14], [450, 500, 14], [540, 492, 14])); for (let i = 0; i < 8; i++) d.pose('Sucre', courbe([190 + i * 44, 496, 1], [222 + i * 44, 496, 1], [220 + i * 44, 518], [206 + i * 44, 528], [192 + i * 44, 518]));
    // Porte
    d.pose('Sucre', courbe([290, 772, 1], [290, 632], [360, 560], [430, 632], [430, 772, 1])); const porte = courbe([306, 772, 1], [306, 638], [360, 580], [414, 638], [414, 772, 1]); d.pose('Chocolat', porte); d.dans(porte, () => d.symetrie(360, () => { d.pose('Biscuit', plaque(318, 640, 34, 48, 6), plaque(318, 704, 34, 54, 6)); })); d.pose('Fraise', courbe([360, 634, 1], [338, 612], [342, 596], [360, 604, 1], [378, 596], [382, 612])); d.pose('Citron', ovale(400, 696, 8));
    // Fenêtres à volets
    d.symetrie(360, () => { d.pose('Sucre', plaque(208, 566, 66, 84, 8)); d.pose('Citron', plaque(218, 576, 46, 64, 4)); d.trait([241, 576, 4], [241, 640, 4]); d.trait([218, 608, 4], [264, 608, 4]); d.pose('Fraise', plaque(188, 566, 21, 84, 4), plaque(273, 566, 17, 84, 4)); d.pose('Sucre', courbe([196, 650, 1], [286, 650, 1], [280, 670], [264, 662], [250, 678], [236, 662], [220, 676], [204, 664])); 
      for (let i = 0; i < 3; i++) d.pose(['Cerise', 'Menthe', 'Orange'][i], ovale(212 + i * 30, 712, 12)); });
    // Neige au sol et chemin de bonbons
    d.pose('Sucre', sous([[-20, 740], [150, 762], [290, 770], [430, 770], [580, 760], [740, 740]]));
    d.pose('Crème', courbe([306, 770, 1], [414, 770, 1], [440, 850], [520, 920], [560, 1040, 1], [200, 1040, 1], [230, 920], [290, 850]));
    for (const [x, y, c, o] of [[360, 796, 'Fraise', 'Cerise'], [326, 834, 'Menthe', 'Sapin'], [396, 838, 'Citron', 'Orange'], [356, 876, 'Lavande', 'Soir'], [300, 902, 'Orange', 'Cerise'], [420, 902, 'Fraise', 'Cerise'], [350, 936, 'Citron', 'Orange'], [280, 972, 'Fraise', 'Cerise'], [430, 968, 'Menthe', 'Sapin'], [352, 1000, 'Lavande', 'Soir']] as const) d.volume(ovale(x, y, 28, 17), c, o, 4, 8);
    // Cannes, sucettes, bonshommes
    canne(d, 168, 850, 0.95, true); canne(d, 552, 850, 0.95); 
    sucette(d, 60, 720, 48, 130, 'Fraise', 'Framboise'); sucette(d, 664, 720, 48, 130, 'Citron', 'Orange'); sucette(d, 126, 800, 34, 90, 'Menthe', 'Sapin'); sucette(d, 598, 806, 34, 90, 'Lavande', 'Soir');
    const bonhomme = (x: number, y: number, k: number, r: string, noeud: boolean) => d.a(x, y, { echelle: k }, () => {
      const f = courbe([0, -164], [34, -148], [42, -114], [28, -84], [52, -82], [84, -90], [98, -70], [84, -50], [44, -46], [40, -16], [56, 24], [48, 48], [22, 48], [0, 6], [-22, 48], [-48, 48], [-56, 24], [-40, -16], [-44, -46], [-84, -50], [-98, -70], [-84, -90], [-52, -82], [-28, -84], [-42, -114], [-34, -148]);
      d.volume(f, 'Caramel', 'Épice', 6, 7); d.symetrie(0, () => { d.pose('Sucre', ruban([72, -92, 9], [78, -70, 11], [68, -46, 9]), ruban([22, 34, 10], [38, 26, 11], [56, 24, 10])); d.encre(ovale(-14, -124, 4.4)); d.pose('Fraise', ovale(-24, -108, 7.5)); d.trait([0, -98, 3.4], [-10, -101, 3], [-17, -108, 1.2]); });
      if (noeud) d.pose(r, courbe([0, -76, 1], [-28, -92], [-30, -62], [0, -76, 1], [30, -62], [28, -92])); else { d.pose(r, courbe([-36, -90, 1], [0, -78], [36, -90, 1], [36, -72], [0, -60], [-36, -72]), rect(12, -74, 18, 40)); } d.pose(r, ovale(0, -46, 7.5), ovale(0, -24, 7.5));
    });
    bonhomme(116, 966, 1.0, 'Cerise', true); bonhomme(610, 966, 1.0, 'Sapin', false);
    for (const [x, y, c] of [[220, 830, 'Cerise'], [196, 868, 'Citron'], [500, 834, 'Menthe'], [520, 872, 'Fraise'], [30, 900, 'Orange'], [694, 900, 'Cerise'], [214, 1000, 'Menthe'], [520, 1000, 'Citron']] as const) d.pose(c, ovale(x, y, 13, 11));
  },
} satisfies Modele;
