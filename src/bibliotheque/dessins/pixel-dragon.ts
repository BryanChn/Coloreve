import { courbe, ovale, poly, ruban, suite, type Forme } from '../crayon';
import { bloc, CARRE, image, trame } from '../pixels';
import type { Modele } from '../types';

export default {
  fond: 'Nuit', carre: CARRE,
  couleurs: {
    Nuit: '#1d1b3a', Caverne: '#3a3566', Roche: '#635c94', Brume: '#a7a0cc', Émeraude: '#1f6f62', Jade: '#37a47a', Menthe: '#93dba0', Ventre: '#f6e2a4', Aile: '#c5385a', Braise: '#ee7446',
    Bordeaux: '#6e1f45', Or: '#f7bf3a', Miel: '#c9822f', Éclat: '#fff5d6', Ciel: '#5fb4e6', Cobalt: '#3458b3', Lilas: '#c48be0', Corne: '#d8c4a8',
  },
  dessiner(d) {
    const h = suite(44);
    // Grotte
    trame(d, ['Caverne', 'Nuit', 'Caverne', 'Roche'], 0, 0, 45, 46);
    for (const [x, y, l] of [[0, 0, 5], [6, 0, 3], [10, 0, 6], [18, 0, 3], [23, 0, 5], [30, 0, 3], [34, 0, 6], [41, 0, 4]]) for (let j = 0; j < l * 2 + y; j++) { const m = Math.max(1, l - Math.floor(j / 2)); const u = x + Math.floor((l - m) / 2); bloc(d, 'Roche', u, j, m); if (m > 1) bloc(d, 'Brume', u, j); if (m > 2 && (j + x) % 3 === 0) bloc(d, 'Caverne', u + 1, j); }
    // Trou de ciel étoilé
    d.pose('Cobalt', ovale(360, 200, 140, 116)); d.pose('Ciel', ovale(400, 180, 60)); d.pose('Éclat', ovale(400, 176, 42)); for (const [x, y] of [[16, 9], [18, 14], [20, 7], [15, 13], [29, 15], [21, 11]]) bloc(d, 'Éclat', x, y);
    // Ailes
    const membrane = (f: Forme) => d.dans(f, () => { for (let j = 8; j < 44; j++) for (let i = 0; i < 22; i++) { if ((i + j) % 9 === 0) bloc(d, 'Bordeaux', i, j); else if ((i * 2 + j * 3) % 7 === 0) bloc(d, 'Braise', i, j); } });
    d.symetrie(360, () => { d.pose('Aile', courbe([300, 460, 1], [220, 250], [60, 140, 1], [30, 300], [20, 420, 1], [84, 400], [110, 500, 1], [170, 470], [210, 560, 1])); d.pose('Émeraude', ruban([300, 470, 44], [220, 270, 34], [64, 148, 26])); d.pose('Corne', ovale(56, 136, 18)); });
    const aile = courbe([276, 470, 1], [206, 290], [70, 180, 1], [40, 310], [34, 400, 1], [90, 390], [116, 480, 1], [170, 460], [210, 540, 1]); d.symetrie(360, () => { membrane(aile); d.pose('Émeraude', ruban([290, 460, 34], [214, 280, 32], [70, 160, 26]), ruban([230, 330, 18], [130, 400, 17], [112, 490, 16]), ruban([200, 280, 18], [90, 320, 17], [26, 410, 16])); });
    // Queue
    d.pose('Émeraude', ruban([440, 760, 120], [600, 760, 96], [660, 640, 70], [600, 560, 46], [540, 590, 34])); d.pose('Jade', ruban([440, 740, 74], [590, 740, 60], [636, 640, 40], [596, 576, 26])); d.pose('Aile', poly([556, 610], [490, 560], [500, 640]));
    // Corps
    const corps = courbe([360, 420], [460, 470], [510, 620], [500, 760], [420, 850], [300, 850], [220, 760], [210, 620], [260, 470]); d.pose('Émeraude', corps); d.pose('Jade', courbe([350, 430], [430, 480], [470, 620], [460, 740], [380, 830], [290, 830], [226, 740], [224, 620], [266, 480]));
    d.dans(corps, () => { for (let j = 26; j < 54; j++) for (let i = 12; i < 33; i++) if ((i * 2 + j * 3) % 8 === 0) bloc(d, (i + j) % 2 ? 'Menthe' : 'Émeraude', i, j); }); d.pose('Ventre', courbe([360, 520], [416, 580], [430, 700], [400, 820], [320, 820], [290, 700], [304, 580])); for (let j = 34; j < 51; j += 3) bloc(d, 'Miel', 20, j, 5); for (let j = 35; j < 51; j += 3) { bloc(d, 'Éclat', 21, j); bloc(d, 'Corne', 25, j, 1); }
    // Pattes
    d.symetrie(360, () => { d.pose('Émeraude', courbe([170, 800], [190, 690], [270, 690], [300, 790], [280, 850], [190, 850])); d.pose('Jade', courbe([184, 780], [204, 710], [260, 712], [276, 790], [240, 820])); }); for (const x of [11, 14, 17, 26, 29, 32]) { bloc(d, 'Menthe', x, 51, 2, 2); bloc(d, 'Éclat', x, 53, 2, 1); }
    // Tête
    d.symetrie(360, () => { d.pose('Corne', courbe([290, 300, 1], [230, 250], [190, 160, 1], [270, 200], [334, 280, 1])); d.pose('Miel', courbe([250, 250], [214, 200], [190, 160, 1], [230, 180])); d.pose('Aile', courbe([256, 360, 1], [184, 320, 1], [196, 380], [262, 420, 1])); });
    d.pose('Émeraude', courbe([360, 250], [440, 270], [482, 350], [470, 430], [430, 520], [360, 540], [290, 520], [250, 430], [238, 350], [280, 270])); d.pose('Jade', courbe([360, 262], [420, 280], [458, 350], [450, 420], [414, 500], [360, 520], [306, 500], [270, 420], [262, 350], [300, 280]));
    for (const [x, y] of [[22, 17], [21, 19], [23, 19], [22, 21], [19, 20], [25, 20], [20, 23], [24, 23]]) bloc(d, 'Menthe', x, y);
    image(d, 17, 22, ['nnn.....nnn', 'eeon...noee', 'enon...none', '.oon...noo.'], { n: 'Nuit', e: 'Éclat', o: 'Or' }); d.pose('Menthe', ovale(360, 460, 70, 46)); bloc(d, 'Nuit', 20, 27); bloc(d, 'Nuit', 24, 27); bloc(d, 'Émeraude', 19, 30, 7); bloc(d, 'Éclat', 19, 31); bloc(d, 'Éclat', 25, 31); bloc(d, 'Braise', 22, 31, 1, 2);
    // Trésor
    d.pose('Miel', courbe([-40, 1040, 1], [-20, 880], [120, 850], [240, 880], [360, 860], [500, 880], [620, 846], [760, 890], [760, 1040, 1]));
    for (let j = 53; j < 64; j++) for (let i = 0; i < 45; i++) { const r = h(); if (j < 55 && r < 0.4) continue; if (r < 0.32) bloc(d, 'Or', i, j, r < 0.12 ? 2 : 1); else if (r < 0.4) bloc(d, 'Éclat', i, j); else if (r > 0.95) bloc(d, 'Braise', i, j); }
    const gemme = ['.cl.', 'cllf', 'clff', '.ff.']; for (const [x, y, c, l, f] of [[4, 55, 'Ciel', 'Éclat', 'Cobalt'], [36, 57, 'Lilas', 'Éclat', 'Bordeaux'], [26, 59, 'Menthe', 'Éclat', 'Émeraude'], [13, 59, 'Braise', 'Éclat', 'Aile'], [41, 53, 'Ciel', 'Éclat', 'Cobalt']] as const) image(d, x, y, gemme, { c, l, f });
    image(d, 18, 56, ['o..o..o', 'oo.o.oo', 'ooooooo', 'ocorolo', 'ooooooo'], { o: 'Or', c: 'Ciel', r: 'Aile', l: 'Lilas' }); image(d, 30, 54, ['o...o', 'ovvvo', 'ovevo', '.ovo.', '..o..', '.ooo.'], { o: 'Éclat', v: 'Bordeaux', e: 'Braise' }); image(d, 0, 58, ['cccccc', 'cOccOc', 'oooooo', 'ccjjcc', 'cOccOc'], { c: 'Bordeaux', O: 'Aile', o: 'Éclat', j: 'Or' });
    // Cristaux de la grotte
    for (const [x, y, c, l] of [[1, 40, 'Lilas', 'Éclat'], [4, 43, 'Ciel', 'Éclat'], [41, 38, 'Lilas', 'Éclat'], [38, 34, 'Ciel', 'Éclat']] as const) image(d, x, y, ['.c.', 'clc', 'clf', 'clf', 'ccf', 'ccf', 'cff'], { c, l, f: c === 'Ciel' ? 'Cobalt' : 'Roche' });
  },
} satisfies Modele;
