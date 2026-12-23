import { courbe, etoile, feuille, ligne, ovale, plaque, poly, rect, ruban, sous, type Crayon, type Point } from '../crayon';
import { ecailles, feuille2, rayons } from '../motifs';
import type { Modele } from '../types';

const T = Math.PI * 2;
/** Tentacule : un ruban, un ventre clair et des ventouses de plus en plus petites. */
function tentacule(d: Crayon, pts: Point[], cote: number) {
  const l = ligne(pts), large = (i: number) => { const s = i / 10, k = Math.min(pts.length - 2, Math.floor(s)), t = s - k; return pts[k][2]! * (1 - t) + pts[k + 1][2]! * t; };
  const bord = (i: number, u: number): [number, number] => { const p = l[Math.max(0, i - 1)], q = l[Math.min(l.length - 1, i + 1)], n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [l[i][0] - ((q[1] - p[1]) / n) * u * cote, l[i][1] + ((q[0] - p[0]) / n) * u * cote]; };
  d.pose('Grenat', ruban(...pts));
  const ventre: Point[] = []; for (let i = 0; i < l.length; i += 5) ventre.push([...bord(i, large(i) * 0.24), Math.max(1, large(i) * 0.52)]); d.pose('Dragée', ruban(...ventre));
  let suivant = 0; for (let i = 4; i < l.length - 1; i++) { if (i) suivant -= Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); const r = large(i) * 0.19; if (r < 6.6) break; if (suivant > 0) continue; const [x, y] = bord(i, large(i) * 0.25); d.pose('Coquille', ovale(x, y, r)); suivant = r * 2 + 5; }
  suivant = 20; for (let i = 6; i < l.length - 1; i++) { suivant -= Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); const r = large(i) * 0.15; if (r < 6.6) break; if (suivant > 0) continue; const [x, y] = bord(i, -large(i) * 0.26); d.pose('Vermillon', ovale(x, y, r * 1.1)); suivant = r * 2 + 16; }
}
function poisson(d: Crayon, x: number, y: number, k: number, miroir: boolean, c: [string, string, string, string], angle = 0) {
  d.a(x, y, { echelle: k, miroir, angle }, () => {
    d.pose(c[2], courbe([44, 0, 1], [92, -40, 1], [80, 0], [92, 40, 1])); 
    d.pose(c[2], courbe([-24, -30, 1], [4, -58], [36, -22, 1])); d.pose(c[2], courbe([-10, 28, 1], [8, 52], [28, 22, 1]));
    const f = courbe([-66, 2], [-40, -32], [4, -38], [44, -10], [52, 0], [44, 10], [4, 36], [-40, 30]); d.pose(c[0], f); d.dans(f, () => { ecailles(d, rect(-22, -44, 80, 90), [-22, -44, 58, 46], 22, [c[0], c[1]]); d.pose(c[3], ruban([-22, -46, 13], [-14, 0, 14], [-22, 46, 13])); });
    d.pose('Coquille', ovale(-42, -8, 10)); d.encre(ovale(-43, -8, 5)); d.trait([-64, 8, 2.6], [-52, 11, 2.8], [-44, 8, 1]);
  });
}

export default {
  fond: 'Abysse',
  couleurs: {
    Abysse: '#16274d', Marine: '#24477f', Lagon: '#2d7fae', Écume: '#7fc4d8', Brume: '#c7e6e6', Jade: '#1f7f72', Algue: '#4da36b', Tilleul: '#a6c861', Olive: '#5e6b30',
    Grenat: '#9b2743', Vermillon: '#dc4a3a', Dragée: '#f0a3a0', Coquille: '#fdeedd', Sable: '#e6cb98', Ocre: '#c08a45', Terre: '#7e4a33', Encre: '#2b1f33', Mandarine: '#f08c3a',
    Citron: '#f7d454', Violine: '#6a3b84', Lilas: '#b194d2', Fuchsia: '#c93f86',
  },
  dessiner(d) {
    // L'eau s'assombrit en descendant
    ecailles(d, rect(0, 80, 720, 800), [0, 90, 720, 850], 66, ['Écume', 'Brume', 'Lagon', 'Écume', 'Marine', 'Lagon', 'Abysse', 'Marine'], (r, i) => Math.min(6, Math.floor(r / 5) * 2) + ((r + i) % 2));
    // Vagues en écailles, tout en haut
    ecailles(d, rect(0, 0, 720, 84), [0, -30, 720, 84], 48, ['Écume', 'Lagon', 'Brume']);
    // Ruines au fond
    for (const [x, h] of [[64, 330], [634, 300]]) { d.pose('Ocre', rect(x - 34, 800 - h, 68, h)); for (let i = 0; i < 4; i++) d.pose(i % 2 ? 'Sable' : 'Terre', rect(x - 28 + i * 14, 830 - h, 14, h)); d.pose('Sable', plaque(x - 46, 794 - h, 92, 18, 5)); d.pose('Ocre', plaque(x - 40, 812 - h, 80, 16, 4)); d.symetrie(x, () => { d.pose('Sable', ovale(x - 34, 790 - h, 20)); d.pose('Terre', ovale(x - 34, 790 - h, 9)); }); d.pose('Sable', rect(x - 54, 758 - h, 108, 20)); for (let i = 0; i < 5; i++) d.pose('Terre', poly([x - 45 + i * 20, 775 - h], [x - 28 + i * 20, 775 - h], [x - 36 + i * 20, 759 - h])); }
    // Tentacules de derrière
    d.symetrie(360, () => { tentacule(d, [[330, 480, 56], [210, 440, 52], [130, 330, 46], [160, 220, 38], [250, 210, 30], [262, 280, 20], [214, 296, 2]], 1); tentacule(d, [[320, 540, 58], [200, 580, 54], [96, 530, 46], [40, 430, 36], [80, 366, 26], [124, 400, 2]], 1); });
    // Fond marin
    d.pose('Violine', sous([[-20, 830], [120, 790], [260, 850], [460, 850], [600, 790], [740, 830]])); d.pose('Sable', sous([[-20, 920], [160, 890], [360, 930], [560, 890], [740, 920]]));
    // Tentacules de devant
    d.symetrie(360, () => { tentacule(d, [[330, 580, 62], [250, 680, 58], [140, 690, 50], [60, 640, 40], [36, 720, 32], [90, 760, 22], [120, 730, 2]], 1); tentacule(d, [[340, 600, 62], [300, 740, 58], [220, 830, 50], [130, 850, 42], [80, 910, 34], [130, 960, 26], [184, 930, 2]], 1); });
    // Corps du poulpe
    const tete = courbe([360, 176], [460, 206], [512, 310], [492, 410], [452, 480], [470, 560], [420, 630], [360, 644], [300, 630], [250, 560], [268, 480], [228, 410], [208, 310], [260, 206]); d.pose('Grenat', tete);
    d.dans(tete, () => { ecailles(d, courbe([360, 170], [460, 200], [520, 310], [490, 400], [360, 440], [230, 400], [200, 310], [260, 200]), [200, 170, 520, 440], 40, ['Vermillon', 'Grenat', 'Mandarine', 'Vermillon', 'Fuchsia'], (r, i) => r * 2 + i); d.pose('Dragée', courbe([360, 420], [440, 420], [464, 500], [430, 590], [360, 640], [290, 590], [256, 500], [280, 420])); for (let i = 0; i < 9; i++) d.pose(i % 2 ? 'Mandarine' : 'Citron', ovale(284 + i * 19, 566 + Math.sin((i / 8) * Math.PI) * 34, 8.5)); });
    d.symetrie(360, () => { d.pose('Vermillon', ovale(300, 474, 50, 46)); d.pose('Citron', ovale(302, 478, 37, 34)); rayons(d, 302, 478, 17, 34, 10, ['Citron', 'Mandarine']); d.pose('Encre', plaque(280, 468, 44, 20, 9)); d.pose('Coquille', ovale(290, 474, 6.6)); d.pose('Grenat', courbe([246, 460, 1], [270, 424], [318, 428], [352, 470, 1], [318, 446], [274, 446])); }); d.trait([330, 540, 2], [346, 552, 5], [360, 554, 5], [374, 552, 5], [390, 540, 2]);
    // Couronne de coquillages
    d.pose('Ocre', courbe([262, 226], [360, 172], [458, 226], [452, 250], [360, 200], [268, 250])); for (let i = 0; i < 7; i++) { const a = -2.36 + i * 0.262; const x = 360 + Math.cos(a) * 132, y = 306 + Math.sin(a) * 118; d.pose(i % 2 ? 'Lilas' : 'Citron', etoile(x, y, i % 2 ? 21 : 27, 5, 0.52)); if (!(i % 2)) d.pose('Fuchsia', ovale(x, y, 7)); }
    // Coraux
    d.symetrie(360, (c) => {
      const [a, b] = c > 0 ? ['Fuchsia', 'Dragée'] : ['Mandarine', 'Citron'];
      for (const [x, y, an, l] of [[34, 1000, -1.9, 120], [44, 1000, -1.5, 170], [58, 1000, -1.1, 140], [84, 1004, -0.75, 110]]) d.a(x, y, { angle: an }, () => { d.pose(a, ruban([0, 0, 24], [l * 0.6, 6, 20], [l, 0, 18])); for (const s of [-1, 1]) d.pose(a, ruban([l * 0.5, 0, 17], [l * 0.7, s * 20, 16], [l * 0.95, s * 28, 15])); for (const [u, v] of [[l, 0], [l * 0.95, 28], [l * 0.95, -28]]) d.pose(b, ovale(u, v, 12)); for (let i = 1; i < 4; i++) d.pose(b, ovale(l * 0.2 * i, 2, 6.6)); });
      for (let i = 0; i < 4; i++) { const x = 190 + i * 26; for (let k = 0; k < 5; k++) feuille2(d, x + Math.sin(k + i) * 8, 1010 - k * 26, 50 - k * 4, 22, k % 2 ? -0.7 : -2.4, i % 2 ? 'Tilleul' : 'Algue', i % 2 ? 'Olive' : 'Jade'); }
    });
    // Amphore
    const amphore = courbe([326, 878, 1], [324, 902], [284, 936], [292, 990], [330, 1030, 1], [390, 1030, 1], [428, 990], [436, 936], [396, 902], [394, 878, 1]); d.symetrie(360, () => { d.pose('Terre', ruban([330, 888, 14], [292, 884, 14], [286, 916, 14], [298, 938, 13])); }); d.pose('Ocre', amphore); d.pose('Terre', plaque(316, 866, 88, 18, 5));
    d.dans(amphore, () => { d.pose('Encre', rect(270, 926, 180, 13)); d.pose('Coquille', rect(270, 939, 180, 40)); for (let i = 0; i < 6; i++) { const x = 278 + i * 29; d.pose(i % 2 ? 'Vermillon' : 'Encre', poly([x, 978], [x + 14, 941], [x + 28, 978])); } d.pose('Encre', rect(270, 979, 180, 13)); for (let i = 0; i < 6; i++) d.pose(i % 2 ? 'Sable' : 'Terre', rect(276 + i * 28, 992, 28, 40)); });
    // Poissons et bulles
    poisson(d, 112, 150, 0.95, true, ['Citron', 'Mandarine', 'Vermillon', 'Coquille']); poisson(d, 600, 156, 1, false, ['Lilas', 'Violine', 'Fuchsia', 'Citron'], 0.1); poisson(d, 360, 124, 0.9, false, ['Écume', 'Jade', 'Tilleul', 'Coquille'], -0.05); poisson(d, 72, 560, 0.82, true, ['Tilleul', 'Algue', 'Jade', 'Citron'], 0.1); poisson(d, 648, 566, 0.82, false, ['Mandarine', 'Vermillon', 'Citron', 'Coquille'], -0.1);
    for (const [x, y, r] of [[212, 128, 14], [236, 100, 10], [490, 120, 14], [512, 92, 10], [40, 300, 13], [684, 300, 13], [66, 262, 9], [660, 260, 9], [30, 480, 10], [692, 486, 10], [440, 696, 14], [286, 700, 12], [360, 700, 16], [330, 734, 10], [390, 744, 10], [360, 790, 12]]) { d.pose('Brume', ovale(x, y, r)); if (r > 12) d.pose('Écume', ovale(x + 3, y + 3, r * 0.52)); }
    // Étoiles de mer et coquillages
    for (const [x, y, c, o] of [[236, 906, 'Mandarine', 'Citron'], [500, 912, 'Fuchsia', 'Dragée']] as const) { d.pose(c, etoile(x, y, 32, 5, 0.5)); d.pose(o, ovale(x, y, 9)); }
    for (let i = 0; i < 12; i++) { const a = (i * T) / 12; if (i % 3) d.pose('Ocre', feuille(360 + Math.cos(a) * 160, 1000 + Math.sin(a) * 20, 26, 15, a)); }
  },
} satisfies Modele;
