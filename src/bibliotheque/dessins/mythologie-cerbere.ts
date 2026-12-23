import { courbe, etoile, feuille, ovale, plaque, poly, rect, ruban, secteur, sous } from '../crayon';
import { bougie, fleur, plans, rameau } from '../motifs';
import type { Modele } from '../types';

export default {
  fond: 'Styx',
  couleurs: {
    Styx: '#2a2745', Ombre: '#463c68', Asphodèle: '#efe3f0', Lilas: '#b79fd0', Violet: '#7c62a3', Marbre: '#c2bccd',
    Ardoise: '#807c9b', Flamme: '#f4b24e', Lueur: '#fbe6ae', Braise: '#d9663f', Grenade: '#a92f4d', Vin: '#642443',
    Pelage: '#8d5a45', Feu: '#c98555', Museau: '#eec59a', Suie: '#4d333a', Rosée: '#e8a3a0', Mousse: '#6f9169', Cyprès: '#2f5a57',
  },
  dessiner(d) {
    // Porte des Enfers
    d.pose('Ombre', ovale(360, 380, 420, 420));
    d.pose('Marbre', courbe([112, 660, 1], [112, 330], [180, 160], [360, 84], [540, 160], [608, 330], [608, 660, 1]));
    for (let i = 0; i < 11; i++) if (i % 2) d.pose('Ardoise', secteur(360, 336, 170, 254, Math.PI + (i * Math.PI) / 11, Math.PI + ((i + 1) * Math.PI) / 11));
    for (const x of [106, 526]) for (let i = 0; i < 4; i++) d.pose(i % 2 ? 'Marbre' : 'Ardoise', rect(x, 340 + i * 78, 88, 78));
    const trou = courbe([194, 670, 1], [194, 340], [250, 218], [360, 172], [470, 218], [526, 340], [526, 670, 1]);
    d.pose('Styx', trou);
    d.dans(trou, () => {
      d.pose('Vin', ovale(360, 520, 210, 260)); d.pose('Grenade', ovale(360, 560, 170, 210)); d.pose('Braise', ovale(360, 600, 126, 160)); 
      d.pose('Ombre', courbe([190, 480, 1], [240, 430], [280, 520], [300, 680, 1], [190, 680, 1]), courbe([530, 460, 1], [480, 420], [440, 520], [420, 680, 1], [530, 680, 1]));
    });
    d.pose('Flamme', poly([334, 92], [386, 92], [376, 172], [344, 172])); d.pose('Vin', ovale(360, 128, 14, 17));
    d.symetrie(360, () => {
      // Colonnes et vasques de feu
      d.volume(rect(22, 300, 62, 440), 'Marbre', 'Ardoise', -20, 0); d.pose('Ardoise', rect(39, 318, 13, 420)); d.pose('Lilas', plaque(8, 282, 92, 24, 6), plaque(10, 706, 88, 24, 6));
      d.pose('Flamme', courbe([54, 124, 1], [88, 182], [82, 236], [54, 252], [26, 236], [20, 186])); d.pose('Lueur', courbe([56, 172, 1], [72, 208], [66, 238], [54, 244], [40, 236], [38, 208])); d.pose('Braise', courbe([22, 170, 1], [36, 200], [30, 246], [12, 232], [8, 204]), courbe([90, 164, 1], [102, 200], [98, 232], [78, 246], [76, 204]));
      d.volume(courbe([4, 240, 1], [104, 240, 1], [92, 270], [54, 286], [16, 270]), 'Flamme', 'Braise', 10, 0);
    });
    d.pose('Asphodèle', etoile(170, 70, 18, 4, 0.42), etoile(550, 70, 18, 4, 0.42), etoile(250, 36, 15, 4, 0.42), etoile(470, 36, 15, 4, 0.42), etoile(120, 130, 14, 4, 0.45), etoile(600, 130, 14, 4, 0.45));
    plans(d, ['Violet', [-20, 760], [160, 700], [360, 716], [560, 700], [740, 760]], ['Ombre', [-20, 900], [200, 850], [360, 860], [520, 850], [740, 900]]);

    // Corps couché
    const corps = courbe([80, 800], [90, 660], [190, 560], [360, 520], [530, 560], [630, 660], [644, 800], [560, 880], [160, 880]);
    d.volume(corps, 'Pelage', 'Suie', 0, -24);
    d.dans(corps, () => { for (const [x, y] of [[150, 640], [208, 586], [512, 586], [572, 640], [128, 720], [596, 720]]) d.pose('Suie', feuille(x, y, 40, 18, x < 360 ? 0.9 : 2.2)); });
    // Queue
    d.volume(ruban([600, 830, 56], [676, 800, 44], [690, 730, 32], [650, 690, 6]), 'Pelage', 'Suie', 7, 5);
    // Pattes
    d.symetrie(360, () => {
      for (const [x, y, l] of [[80, 880, 150], [246, 906, 128]]) {
        const p = plaque(x, y - 40, l, 78, 36); d.volume(p, 'Feu', 'Pelage', 0, 13);
        for (const k of [0.3, 0.55]) d.trait([x + l * k, y + 36, 3], [x + l * k - 2, y + 14, 1]);
      }
    });

    // Une tête endormie
    const tete = (x: number, y: number, k: number, angle: number, front: string) => d.a(x, y, { echelle: k, angle }, () => {
      d.symetrie(0, () => {
        const o = courbe([-52, -92, 1], [-104, -112], [-146, -70], [-160, 10], [-134, 62], [-104, 40], [-84, -20]);
        d.volume(o, 'Suie', 'Vin', -9, 6); d.pose('Rosée', courbe([-120, -50], [-138, -10], [-136, 34], [-118, 26], [-104, -20]));
      });
      const f = courbe([0, -112], [58, -104], [98, -58], [104, 4], [84, 56], [50, 86], [0, 98], [-50, 86], [-84, 56], [-104, 4], [-98, -58], [-58, -104]);
      d.volume(f, 'Pelage', 'Suie', 0, 11);
      d.dans(f, () => { d.pose(front, courbe([0, -116], [20, -80], [18, -20], [26, 20], [-26, 20], [-18, -20], [-20, -80])); d.symetrie(0, () => d.pose('Feu', ovale(-50, -44, 23, 17, 0.35))); });
      const m = courbe([0, 6], [34, 12], [62, 44], [52, 80], [22, 94], [0, 90], [-22, 94], [-52, 80], [-62, 44], [-34, 12]);
      d.pose('Museau', m); d.pose('Feu', courbe([0, 0], [16, 14], [12, 34], [-12, 34], [-16, 14]));
      d.pose('Rosée', courbe([-13, 74, 1], [13, 74, 1], [14, 98], [0, 112], [-14, 98]));
      d.pose('Styx', courbe([0, 58], [-24, 44], [-24, 28], [0, 22], [24, 28], [24, 44])); d.pose('Lilas', ovale(-6, 32, 8, 5.6));
      d.trait([0, 56, 3], [0, 74, 3]);
      d.symetrie(0, () => { d.trait([0, 74, 3], [-20, 82, 3.4], [-42, 70, 1]); d.trait([-72, -12, 1.4], [-56, 0, 5], [-40, 0, 5], [-26, -10, 1.4]); d.trait([-64, -4, 2.4], [-71, 5, 1]); d.trait([-52, 1, 2.4], [-55, 12, 1]); for (const [a, b] of [[-36, 52], [-46, 62], [-32, 66]]) d.encre(ovale(a, b, 2.2)); });
    });
    // Collier commun et médailles
    const collier = (x: number, y: number, l: number, a: number) => d.a(x, y, { angle: a }, () => { d.pose('Grenade', courbe([-l, -18, 1], [0, 6], [l, -18, 1], [l, 12, 1], [0, 38], [-l, 12, 1])); for (let i = -2; i <= 2; i++) if (i) d.pose('Flamme', ovale(i * l * 0.36, 17 - Math.abs(i) * 5, 9)); });
    collier(170, 752, 92, 0.12); collier(550, 752, 92, -0.12);
    tete(168, 660, 1.0, -0.16, 'Museau'); tete(552, 660, 1.0, 0.16, 'Museau');
    d.pose('Pelage', courbe([262, 700], [360, 660], [458, 700], [470, 850], [360, 880], [250, 850]));
    collier(360, 832, 112, 0); d.pose('Flamme', ovale(360, 884, 24)); d.pose('Styx', courbe([360, 868, 1], [370, 884], [360, 900, 1], [350, 884]));
    tete(360, 724, 1.12, 0, 'Museau');
    // Couronne d'asphodèles au milieu
    d.symetrie(360, () => { d.pose('Mousse', feuille(330, 602, 50, 24, 2.7), feuille(300, 620, 46, 22, 2.4)); d.pose('Cyprès', feuille(330, 604, 46, 23, -2.75)); fleur(d, 318, 606, 25, 5, 'Lilas', 'Flamme'); });
    fleur(d, 360, 594, 32, 6, 'Asphodèle', 'Flamme', 'Lilas');

    // Devant : grenades, bougies, asphodèles
    plans(d, ['Styx', [-20, 968], [160, 944], [360, 956], [560, 944], [740, 968]]);
    const grenade = (x: number, y: number, k: number, ouverte: boolean) => d.a(x, y, { echelle: k }, () => {
      d.pose('Braise', poly([-15, -34], [-20, -58], [-7, -48], [0, -62], [7, -48], [20, -58], [15, -34])); const g = ovale(0, 0, 42, 40); d.volume(g, 'Grenade', 'Vin', 9, 8);
      if (ouverte) { d.pose('Museau', courbe([-26, -16], [2, -26], [26, -8], [20, 20], [-10, 26], [-28, 8])); for (const [a, b] of [[-12, -8], [6, -11], [14, 6], [-3, 8], [-17, 9]]) d.pose('Braise', ovale(a, b, 8.4)); } else d.pose('Rosée', ovale(-17, -14, 8, 11, 0.5));
    });
    d.symetrie(360, (c) => {
      for (const [x, h, k] of [[40, 230, 1], [104, 150, 0.85]]) {
        d.pose('Mousse', ruban([x, 1040, 13], [x - 4, 1040 - h * 0.5, 12], [x, 1040 - h, 11])); d.pose('Cyprès', feuille(x, 1020, 120 * k, 32, -1.05)); d.pose('Mousse', feuille(x, 1024, 130 * k, 32, -2.0));
        for (const [dy, r] of [[0, 30], [52, 27]]) for (const s of dy ? [-1, 1] : [0]) fleur(d, x + s * 22, 1040 - h + dy, r * k + 3, 5, dy ? 'Lilas' : 'Asphodèle', 'Flamme');
      }
      if (c > 0) { grenade(202, 984, 1, false); grenade(268, 1000, 0.82, true); } else { grenade(210, 990, 0.95, true); bougie(d, 278, 1012, 46, 28, { cire: 'Asphodèle', ombre: 'Lilas', halo: 'Vin', flamme: 'Flamme', coeur: 'Lueur' }); }
    });
    rameau(d, [[330, 1016, 9], [370, 1000, 9], [404, 1006, 7]], 2, 40, 22, ['Mousse', 'Cyprès'], 'Pelage');
    d.pose('Lueur', ...[[246, 420], [470, 380], [300, 350], [420, 300], [360, 420]].map(([x, y]) => sous([[x - 7, y], [x, y - 8], [x + 7, y]], y + 7)));
  },
} satisfies Modele;
