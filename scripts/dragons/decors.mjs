/** Décors des cinq dragons : le fond, la couleur de chaque matière et la brume. */
const matiere = (roche) => `
vec3 matiere(Touche t, vec3 p, vec3 n) {
  float v = .72 + .56 * t.ton; int m = int(t.m + .5); vec3 c = C[min(m, 11)];
  if (m == 0) c = mix(C[0], C[1], .25 * step(.7, t.ton)) * v; else if (m == 1) c = C[1] * v; else if (m == 2) c *= .85 + .3 * t.ton;
  else if (m == 3) c = mix(c * .5, c * 1.25, t.ton) * (.8 + .2 * t.creux); else if (m == 4) c = mix(C[4], C[5], smoothstep(.15, 1., t.ton)) * (.8 + .35 * t.creux); else if (m == 5) c = mix(C[0], C[1], t.ton);
  else if (m == 6) c = t.creux < .1 ? vec3(.006) : t.creux < .5 ? C[6] * .12 : mix(C[10], C[6], smoothstep(.12, .62, t.ton));
  ${roche}
  return c;
}`;
const etoiles = (n, seuil) => `{ vec2 g = u * ${n}., i = floor(g); float h = h1(i); if (h > ${seuil}) c += vec3(1., .95, .8) * smoothstep(.1 + .22 * fract(h * 57.), .05, length(fract(g) - .5)); }`;

export const DECORS = [
  // 0. L'œil : rien derrière, la tête remplit tout
  `vec3 brume(vec3 l, float t, vec3 p, vec2 u) { return l; }
   vec3 fond(vec2 u, vec3 rd) { return mix(vec3(.02, .05, .06), vec3(.05, .16, .15), fbm(u * 2.)); }${matiere('')}`,
  // 1. Portrait : braises et fumée
  `vec3 brume(vec3 l, float t, vec3 p, vec2 u) { return l; }
   vec3 fond(vec2 u, vec3 rd) { float f = fbm(u * 1.5 + vec2(0, 3.)), g0 = fbm(u * vec2(2.6, 1.3) + 2.4 * vec2(f, fbm(u * 1.3 + 7.)) - vec2(0., .6)), L = length((u - vec2(.3, -.15)) * vec2(1.1, .8)) + 1.15 * g0 - .45; vec3 c = L < .12 ? vec3(1., .56, .12) : L < .3 ? vec3(.80, .24, .04) : L < .5 ? vec3(.42, .08, .04) : L < .72 ? vec3(.17, .035, .06) : L < .95 ? vec3(.07, .025, .07) : vec3(.03, .02, .06); { vec2 g = u * 7. + vec2(f, 0), i = floor(g); float h = h1(i); if (h > .8) c += vec3(1., .42, .08) * smoothstep(.12 + .2 * fract(h * 57.), .06, length(fract(g) - .5)); } return c; }${matiere('')}`,
  // 2. Glace : aurore, lune, montagnes
  `vec3 brume(vec3 l, float t, vec3 p, vec2 u) { return mix(l, vec3(.10, .22, .38), smoothstep(-1.6, -4.2, p.y) * .85); }
   vec3 fond(vec2 u, vec3 rd) {
     float s = u.y + .28 * fbm(u * vec2(1.6, 2.4)); vec3 c = s > 1. ? vec3(.012, .014, .075) : s > .66 ? vec3(.022, .028, .125) : s > .32 ? vec3(.045, .045, .19) : s > .02 ? vec3(.085, .065, .26) : vec3(.15, .10, .33); ${etoiles(9, .74)}
     for (int i = 0; i < 2; i++) { float k = float(i), a = u.y - (.28 + .42 * k) - .2 * sin(u.x * 2.7 + 1.2 + 2.4 * k) - .05 * sin(u.x * 9.), n = .20 + .11 * h1(vec2(floor(u.x * 13. + 1.4 * u.y), k)); if (a > 0. && a < n) c = a < n * .36 ? mix(vec3(.10, .80, .46), vec3(.72, .16, .62), k) : a < n * .7 ? mix(vec3(.03, .44, .34), vec3(.42, .09, .50), k) : mix(vec3(.02, .20, .25), vec3(.20, .055, .34), k); }
     float l = length(u - vec2(-.40, .70)); if (l < .26) c = vec3(.26, .22, .52); if (l < .2) c = fbm(u * 8.) > .53 ? vec3(.62, .68, .74) : vec3(.93, .92, .82);
     for (int i = 0; i < 3; i++) { float k = float(i), x = u.x * (1.15 + .35 * k) + k * .37 + .13, t = fract(x), h = .40 - .06 * k + .16 * h1(vec2(floor(x), k)), y = -.40 - .19 * k + h * (1. - abs(t * 2. - 1.)) + .035 * fbm(u * 9. + k * 7.); if (u.y < y) { bool jour = t + .16 * (fbm(vec2(u.y * 9., k)) - .5) - .22 * (y - u.y) < .5; float neige = y - u.y - .13 - .07 * abs(fract(u.x * 9.) - .5); vec3 r = jour ? vec3(.22, .24, .52) : vec3(.095, .10, .31); if (neige < 0. && abs(t - .5) < .3) r = jour ? vec3(.78, .84, .93) : vec3(.36, .42, .70); c = r * (1. - .26 * k); } }
     return c; }${matiere('if (m == 8) c = mix(C[8], C[9], smoothstep(.15, .7, n.y + .4 * bruit(p.xz * 4.)));')}`,
  // 3. Mer : orage, vagues, navire au loin
  `vec3 brume(vec3 l, float t, vec3 p, vec2 u) { return mix(l, vec3(.23, .33, .36), smoothstep(7., 24., t) * .9); }
   vec3 fond(vec2 u, vec3 rd) {
     float f = fbm(u * vec2(1.3, 2.4) + 2.), g = fbm(u * vec2(1.6, 3.4) + 2.2 * f - 4.), r = length((u - vec2(.40, .02)) * vec2(.8, 1.15)) + .75 * (g - .5);
     vec3 c = r < .16 ? vec3(1., .80, .36) : r < .30 ? vec3(.96, .52, .20) : r < .46 ? vec3(.72, .27, .20) : r < .64 ? vec3(.38, .15, .25) : r < .84 ? vec3(.17, .11, .26) : r < 1.06 ? vec3(.075, .085, .22) : r < 1.3 ? vec3(.035, .05, .15) : vec3(.016, .025, .085);
     if (length(u - vec2(.40, .04)) < .13) c = vec3(1., .95, .70);
     float x = -.46 + .13 * abs(fract(u.y * 3.1) - .5) + .05 * abs(fract(u.y * 8.3 + .2) - .5), d = abs(u.x - x), b = abs(u.x - x - .55 * (.62 - u.y) - .06 * abs(fract(u.y * 9.) - .5)); if (u.y > .28) { if (d < .055) c = vec3(.30, .30, .62); if (d < .022) c = vec3(.95, .95, 1.); } if (u.y > .36 && u.y < .62 && b < .015) c = vec3(.95, .95, 1.); return c; }${matiere('if (m == 9) { float e = fbm(p.xz * vec2(1.3, 2.2)), b = floor(6. * fract(p.y * 1.9 + e * 1.5)) / 6.; c = mix(C[8], C[9], b * 1.25); if (b > .8) c = vec3(.30, .62, .58); if (fbm(p.xz * vec2(1.6, 2.6) + 3.) + .5 * (p.y + 1.45) > .63) c = vec3(.80, .90, .86); }')}`,
  // 4. Volcan : ciel de feu, coulées de lave
  `vec3 brume(vec3 l, float t, vec3 p, vec2 u) { return mix(l, vec3(.35, .10, .05), smoothstep(-1.8, -3.6, p.y) * .7); }
   vec3 fond(vec2 u, vec3 rd) {
     float f = fbm(u * vec2(1.4, 2.2) + 5.), g = fbm(u * vec2(1.5, 3.) + 2.4 * f + 1.), r = length((u - vec2(-.1, -.5)) * vec2(.62, .9)) + .62 * (g - .5);
     vec3 c = r < .26 ? vec3(1., .66, .18) : r < .40 ? vec3(.95, .36, .06) : r < .54 ? vec3(.66, .15, .06) : r < .70 ? vec3(.38, .06, .08) : r < .88 ? vec3(.19, .035, .10) : r < 1.08 ? vec3(.09, .025, .10) : vec3(.035, .018, .065);
     if (length(u - vec2(.40, .74)) < .13) c = vec3(.98, .50, .22); if (length(u - vec2(.35, .77)) < .10) c = r < .88 ? vec3(.19, .035, .10) : vec3(.09, .025, .10);
     { vec2 q = u * 8., i = floor(q); float h = h1(i + 3.); if (h > .84) c += vec3(1., .5, .12) * smoothstep(.1 + .2 * fract(h * 57.), .06, length(fract(q) - .5)); }
     for (int i = 0; i < 2; i++) { float k = float(i), y = -.42 - .25 * k + .5 * max(0., .5 - abs(u.x - (k < .5 ? -.5 : .55))) * (1.2 - .3 * k) + .08 * fbm(u * 7. + k); if (u.y < y) { c = mix(vec3(.17, .05, .07), vec3(.07, .025, .045), k); float r = abs(u.x - (k < .5 ? -.5 : .55) - .05 * sin(u.y * 22.)); if (r < .02 + .05 * (y - u.y)) c = vec3(1., .45, .06); } } return c; }${matiere('if (m == 12) c = mix(C[8], C[9], t.ton * .9 + .2 * n.y) * (.6 + .4 * t.creux);')}`,
];
