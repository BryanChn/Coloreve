import { courbe, etoile, feuille, ovale, poly, rect, ruban, secteur, sous, suite, type Crayon } from '../crayon';
import { etoiles } from '../motifs';
import type { Modele } from '../types';

function flocon(d: Crayon, x: number, y: number, r: number, a: string, b: string) {
  for (let i = 0; i < 6; i++) { const t = (i * Math.PI) / 3 + 0.26; d.pose(i % 2 ? b : a, feuille(x, y, r, r * 0.4, t)); d.pose(i % 2 ? a : b, ovale(x + Math.cos(t + 0.52) * r * 0.72, y + Math.sin(t + 0.52) * r * 0.72, Math.max(7, r * 0.13))); } d.pose(b, ovale(x, y, r * 0.22));
}

export default {
  fond: 'Nuit',
  couleurs: {
    Nuit: '#22315f', Bleu: '#3f5fa0', Azur: '#79a5d6', Glace: '#bcdcee', Neige: '#f9f6f2', Lavande: '#a99cd8', Violette: '#69539f', Dragée: '#f7c1cd', Rose: '#e88aa6', Framboise: '#b8456f', Peau: '#f3c9a8',
    Châtain: '#6b4038', Or: '#f3c052', Sapin: '#245b5c', Menthe: '#6aa79a',
  },
  dessiner(d) {
    const h = suite(8), PI = Math.PI;
    d.pose('Bleu', ovale(360, 420, 400, 460)); d.pose('Azur', ovale(360, 370, 300, 330)); d.pose('Glace', ovale(360, 340, 220, 240));
    for (const [x, y, r] of [[96, 110, 62], [620, 130, 70], [74, 420, 48], [660, 420, 52], [230, 60, 40], [486, 50, 40], [650, 640, 40], [66, 640, 42]]) flocon(d, x, y, r, 'Neige', r > 45 ? 'Azur' : 'Lavande');
    // Sapins enneigés et scène de glace
    d.pose('Menthe', sous([[-20, 760], [180, 720], [360, 750], [560, 716], [740, 760]]));
    for (const [x, y, k] of [[60, 830, 1], [180, 810, 0.75], [550, 810, 0.78], [664, 830, 1.05]]) d.a(x, y, { echelle: k }, () => { for (let j = 0; j < 3; j++) { const v = -j * 56, l = 74 - j * 17; d.pose('Sapin', poly([-l, v], [0, v - 96], [l, v])); d.pose('Neige', courbe([-l * 0.56, v - 40, 1], [0, v - 100, 1], [l * 0.56, v - 40, 1], [l * 0.2, v - 52], [0, v - 34], [-l * 0.24, v - 54])); } });
    d.pose('Lavande', sous([[-20, 850], [360, 800], [740, 850]])); d.pose('Glace', ovale(360, 916, 300, 72)); d.pose('Neige', ovale(360, 910, 220, 46)); for (let i = 0; i < 6; i++) d.pose('Azur', courbe([90 + i * 100, 966 + (i % 2) * 26, 1], [130 + i * 100, 958 + (i % 2) * 26], [172 + i * 100, 966 + (i % 2) * 26, 1], [130 + i * 100, 976 + (i % 2) * 26]));
    // Jambes : une pointe, une jambe en attitude
    d.pose('Dragée', ruban([392, 590, 50], [470, 640, 42], [520, 720, 30], [470, 756, 22])); d.pose('Rose', ruban([512, 724, 30], [488, 752, 25], [440, 756, 9])); d.pose('Dragée', ruban([352, 600, 52], [356, 720, 42], [360, 830, 27])); d.pose('Rose', courbe([346, 822], [374, 822], [374, 868], [362, 906, 1], [350, 868])); d.pose('Framboise', ruban([344, 804, 11], [376, 824, 12]), ruban([376, 798, 11], [344, 828, 12]));
    // Tutu : trois rangs de pétales
    for (const [n, r, y, a, b] of [[15, 232, 560, 'Lavande', 'Violette'], [13, 196, 550, 'Dragée', 'Rose'], [11, 150, 540, 'Neige', 'Dragée']] as const) for (let i = 0; i < n; i++) { const t = -0.32 + (i / (n - 1)) * (PI + 0.64); d.pose(i % 2 ? b : a, secteur(360, y, 0, r, PI - t - 0.13, PI - t + 0.13 + 0.04, 0.42)); const x = 360 + Math.cos(t) * r * 0.86, v = y + Math.sin(t) * r * 0.36; if (i % 2) d.pose('Or', ovale(x, v, 8.5)); }
    // Buste, bras en couronne
    d.pose('Peau', ruban([318, 402, 28], [236, 330, 25], [250, 220, 22], [330, 168, 17])); d.pose('Peau', ruban([402, 402, 28], [484, 330, 25], [470, 220, 22], [390, 168, 17])); d.pose('Peau', rect(344, 340, 32, 50)); d.pose('Peau', courbe([360, 376], [410, 394], [402, 430], [318, 430], [310, 394]));
    const corsage = courbe([308, 414, 1], [334, 430], [360, 420, 1], [386, 430], [412, 414, 1], [396, 490], [404, 550, 1], [360, 564], [316, 550, 1], [324, 490]); d.volume(corsage, 'Framboise', 'Violette', -12, 0); for (const y of [452, 480, 508]) d.pose('Or', poly([360, y - 12], [373, y], [360, y + 12], [347, y])); d.pose('Rose', ruban([314, 544, 16], [360, 556, 18], [406, 544, 16]));
    // Tête
    d.pose('Châtain', ovale(360, 224, 32, 28)); d.pose('Châtain', courbe([360, 236], [412, 262], [412, 316], [360, 330], [308, 316], [308, 262])); d.pose('Peau', courbe([360, 262], [398, 280], [396, 326], [360, 362], [324, 326], [322, 280])); d.pose('Châtain', courbe([360, 244], [404, 276], [398, 300], [360, 272], [322, 300], [316, 276]));
    d.symetrie(360, () => { d.trait([334, 310, 2], [343, 316, 4], [352, 311, 2]); d.pose('Rose', ovale(337, 328, 8.5, 7)); }); d.trait([354, 338, 2], [360, 342, 4], [366, 338, 2]);
    for (let i = 0; i < 5; i++) { const t = -PI + 0.5 + (i * (PI - 1)) / 4; d.pose(i % 2 ? 'Glace' : 'Or', ovale(360 + Math.cos(t) * 46, 278 + Math.sin(t) * 42, i === 2 ? 13 : 10)); } d.pose('Or', etoile(360, 212, 22, 5, 0.5));
    // Petite étoile au bout des doigts, neige qui tombe
    d.pose('Or', etoile(360, 146, 30, 6, 0.5)); etoiles(d, 'Or', [250, 150, 15], [470, 150, 15]); for (let k = 0; k < 26; k++) { const x = 20 + h() * 680, y = 180 + h() * 560; if (Math.hypot((x - 360) / 250, (y - 440) / 330) > 1) d.pose('Neige', ovale(x, y, 7 + h() * 4)); }
    for (const [x, y] of [[230, 900], [500, 908], [300, 940], [430, 936]]) d.pose('Lavande', etoile(x, y, 16, 4, 0.42));
  },
} satisfies Modele;
