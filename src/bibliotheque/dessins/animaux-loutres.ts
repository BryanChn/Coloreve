import { courbe, etoile, feuille, ovale, ruban, secteur, suite, type Point } from '../crayon';
import { fleur } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Profond',
  couleurs: {
    Profond: '#20506b', Lagon: '#36809a', Turquoise: '#63aeb5', Écume: '#b5dcd6', Lune: '#fbf0d3', Pelage: '#8f5f45', Écorce: '#573a34',
    Noisette: '#bd8b63', Sable: '#e9cba0', Rose: '#e89c98', Corail: '#dc6a55', Miel: '#ebb04f', Algue: '#8fa653', Varech: '#4f7d58',
    Lavande: '#a694c6', Violet: '#6a5a98',
  },
  dessiner(d) {
    // Eau vue de dessus : remous autour des deux loutres
    d.pose('Lagon', courbe([-20, 90], [160, 20], [360, 60], [560, 14], [740, 80], [740, 960], [560, 1010], [340, 980], [140, 1016], [-20, 940]));
    d.pose('Turquoise', courbe([60, 210], [200, 90], [360, 116], [520, 90], [664, 220], [690, 480], [660, 740], [540, 900], [360, 880], [180, 906], [60, 750], [30, 480]));
    d.pose('Écume', courbe([92, 250], [210, 136], [360, 164], [510, 136], [630, 250], [650, 480], [620, 700], [520, 850], [360, 830], [200, 850], [100, 700], [70, 480]));
    d.pose('Lagon', courbe([116, 270], [216, 170], [360, 200], [504, 170], [604, 274], [622, 480], [594, 690], [506, 812], [360, 792], [214, 812], [126, 690], [98, 480]));
    const al = suite(5);
    for (let i = 0; i < 26; i++) { const x = 20 + al() * 680, y = 20 + al() * 990; if (x > 120 && x < 600 && y > 180 && y < 820) continue; const a = (al() - 0.5) * 0.4, l = 26 + al() * 24; d.pose(['Écume', 'Turquoise', 'Profond'][i % 3], courbe([x - l, y + l * a], [x, y - 8], [x + l, y - l * a], [x, y + 9])); }
    // Reflets de lune
    for (const [x, y, r] of [[360, 250, 17], [360, 740, 16], [340, 300, 15], [386, 690, 15]]) d.pose('Lune', etoile(x, y, r, 4, 0.42));

    const loutre = (cote: number, c: { dos: string; ombre: string; ventre: string; clair: string }) => {
      // Dans ce repère, la loutre flotte sur le dos, tête en haut, et tend la patte vers la droite.
      d.volume(courbe([-34, 250], [-26, 350], [0, 440, 1], [34, 350], [38, 250]), c.dos, c.ombre, 10, 0);
      // Pattes arrière
      d.symetrie(0, () => d.a(-66, 270, { angle: 0.3 }, () => {
        d.volume(courbe([-24, -30], [-34, 24], [-22, 62], [0, 70], [22, 60], [30, 20], [24, -30]), c.ombre, c.dos, -6, 0); d.pose('Rose', ovale(0, 24, 15, 17), ovale(-15, 49, 7, 8), ovale(1, 55, 7, 8), ovale(16, 47, 7, 8));
      }));
      const corps = courbe([0, -120], [70, -90], [104, 0], [110, 130], [84, 240], [0, 276], [-84, 240], [-110, 130], [-104, 0], [-70, -90]);
      d.volume(corps, c.dos, c.ombre, 0, 14);
      const v = courbe([0, -96], [48, -70], [72, 10], [78, 130], [56, 214], [0, 240], [-56, 214], [-78, 130], [-72, 10], [-48, -70]);
      d.pose(c.ventre, v); d.dans(v, () => { for (const y of [40, 86, 132, 178]) d.symetrie(0, () => d.pose(c.clair, feuille(-8, y, 58, 22, Math.PI - 0.35))); });
      // Bras libre, posé sur le ventre
      d.volume(courbe([-98, -40], [-70, -56], [-36, -10], [6, 22], [18, 44], [-2, 58], [-40, 40], [-86, 10]), c.dos, c.ombre, 0, 11); for (const k of [0, 1, 2]) d.trait([12 - k * 10, 48 + k * 2, 2.6], [4 - k * 10, 34 + k * 2, 1]);
      // Tête
      d.a(0, -170, { angle: cote * 0.12 }, () => {
        d.symetrie(0, () => { d.pose(c.ombre, ovale(-80, -48, 24, 23)); d.pose('Rose', ovale(-80, -46, 12)); });
        const t = courbe([0, -96], [58, -86], [96, -36], [100, 22], [70, 74], [0, 92], [-70, 74], [-100, 22], [-96, -36], [-58, -86]);
        d.volume(t, c.dos, c.ombre, 0, 10);
        d.pose(c.ventre, courbe([0, -14], [32, -24], [68, -6], [80, 28], [58, 66], [0, 82], [-58, 66], [-80, 28], [-68, -6], [-32, -24])); d.pose(c.clair, courbe([0, 22], [26, 14], [46, 32], [34, 58], [0, 66], [-34, 58], [-46, 32], [-26, 14]));
        d.pose(c.clair, ovale(-34, -52, 13, 8.5, -0.4), ovale(34, -52, 13, 8.5, 0.4)); d.pose('Écorce', courbe([0, 38], [-20, 24], [-23, 8], [0, 0], [23, 8], [20, 24])); d.pose('Rose', ovale(-62, 26, 15, 11), ovale(62, 26, 15, 11));
        d.symetrie(0, () => { d.trait([-70, -14, 1.4], [-56, -3, 5], [-40, -3, 5], [-26, -14, 1.4]); d.trait([-62, -6, 2.4], [-69, 3, 1]); d.trait([0, 48, 3], [-12, 58, 3], [-26, 50, 1]); d.trait([-50, 42, 2.4], [-108, 30, 0.8]); d.trait([-50, 50, 2.4], [-108, 56, 0.8]); }); d.trait([0, 38, 3], [0, 49, 3]);
      });
    };
    const brune = { dos: 'Pelage', ombre: 'Écorce', ventre: 'Sable', clair: 'Lune' }, claire = { dos: 'Noisette', ombre: 'Pelage', ventre: 'Lune', clair: 'Sable' };
    d.a(216, 480, { angle: 0.1 }, () => loutre(1, brune)); d.a(504, 480, { angle: -0.1, miroir: true }, () => loutre(1, claire));
    // Pattes qui se tiennent
    d.volume(ruban([286, 416, 48], [322, 464, 42], [360, 486, 38], [376, 488, 32]), 'Pelage', 'Écorce', 0, 11); d.volume(ruban([434, 416, 48], [404, 462, 42], [368, 478, 40], [346, 474, 32]), 'Noisette', 'Pelage', 0, 11); for (const x of [340, 351, 362]) d.trait([x, 490, 2.6], [x + 5, 476, 1]);
    // Coquillage sur un ventre, étoile de mer sur l'autre
    d.a(196, 610, { angle: 0.15 }, () => { for (let i = 0; i < 5; i++) d.pose(i % 2 ? 'Rose' : 'Corail', secteur(0, 24, 0, 56, -2.75 + i * 0.47, -2.28 + i * 0.47)); d.pose('Miel', ovale(0, 26, 13, 10)); });
    d.a(522, 612, {}, () => { d.volume(courbe(...Array.from({ length: 10 }, (_, i): Point => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 21 : 46; return [Math.cos(a) * r, Math.sin(a) * r]; })), 'Miel', 'Corail', 5, 7); d.pose('Lune', ovale(0, 0, 8)); });
    // Couronnes de fleurs
    for (const [x, y, a, c, o] of [[162, 236, -2.7, 'Lavande', 'Violet'], [232, 206, -1.5, 'Lune', 'Écume'], [298, 238, -0.4, 'Lavande', 'Violet'], [424, 238, -2.7, 'Corail', 'Rose'], [490, 206, -1.6, 'Lune', 'Écume'], [560, 236, -0.4, 'Corail', 'Rose']] as const) { d.pose('Algue', feuille(x, y, 54, 24, a - 0.6)); d.pose('Varech', feuille(x, y, 54, 24, a + 0.6)); fleur(d, x, y, 31, 6, c, 'Miel', o); }

    // Varech en couronne tout autour
    const lame = (pts: Point[], c: string, o: string, cotes: number) => {
      d.pose(c, ruban(...pts)); const n = pts.length - 1;
      for (let i = 0; i < cotes; i++) { const t = ((i + 0.5) / cotes) * n, k = Math.min(n - 1, Math.floor(t)), u = t - k, x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u, a = Math.atan2(pts[k + 1][1] - pts[k][1], pts[k + 1][0] - pts[k][0]); d.pose(i % 2 ? c : o, feuille(x, y, 84, 32, a + (i % 2 ? -0.8 : 0.8), i % 2 ? -8 : 8)); d.pose('Miel', ovale(x, y, 8.5)); }
    };
    d.symetrie(360, (c) => {
      lame([[-10, 1000, 18], [60, 880, 16], [30, 760, 16], [70, 640, 14], [36, 540, 12]], 'Algue', 'Varech', 7); lame([[-10, 60, 18], [60, 150, 16], [30, 260, 14], [60, 370, 12]], 'Varech', 'Algue', 5);
      lame([[100, 1040, 18], [180, 960, 16], [280, 966, 14], [340, 920, 12]], 'Varech', 'Algue', 4); 
      fleur(d, 76, 936, 46, 8, c > 0 ? 'Rose' : 'Lune', 'Miel', c > 0 ? 'Corail' : 'Rose'); fleur(d, 40, 90, 42, 8, c > 0 ? 'Lune' : 'Lavande', 'Miel', c > 0 ? 'Rose' : 'Violet'); 
    });
    // Nénuphars en haut et en bas
    const nenuphar = (x: number, y: number, r: number, a: number, c: string, o: string) => { for (let i = 0; i < 6; i++) d.pose(i % 2 ? c : o, secteur(x, y, 0, r, a + i * 0.95, a + (i + 1) * 0.95)); };
    nenuphar(196, 46, 66, 0.5, 'Varech', 'Algue'); nenuphar(520, 40, 62, 2.4, 'Algue', 'Varech'); nenuphar(360, 990, 70, -1.2, 'Varech', 'Algue');
    fleur(d, 206, 50, 38, 8, 'Rose', 'Miel', 'Corail'); fleur(d, 356, 994, 44, 8, 'Lune', 'Miel', 'Rose');
    // Petits poissons
    for (const [x, y, a, c, o] of [[360, 70, 0.3, 'Corail', 'Miel'], [318, 128, -0.2, 'Miel', 'Corail'], [420, 116, 0.4, 'Miel', 'Corail']] as const) d.a(x, y, { angle: a }, () => { d.pose(o, courbe([-20, 0, 1], [-44, -17, 1], [-38, 0], [-44, 17, 1])); d.pose(c, courbe([-26, 0], [0, -15], [30, 0], [0, 15])); d.encre(ovale(16, -3, 2.8)); });
  },
} satisfies Modele;
