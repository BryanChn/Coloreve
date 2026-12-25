#version 300 es
// Un dragon en 3D, décrit par des distances (« ray marching »). La scène arrive par les uniformes ; le décor dépend de SCENE.
precision highp float;
precision highp int;
#define PI 3.14159265
uniform vec2 R;
uniform vec3 oeil, but, soleil, teinteSoleil, teinteCiel, teinteContre, contre;
uniform float focale, grain, pupille, croc;
uniform int passe;            // 0 : l'image ; 1 : à quelle écaille appartient chaque pixel
uniform int nTubes, nCones, nAiles, gueule;
uniform ivec4 tubes[16];      // début, nombre de points, matière, écailles autour
uniform vec4 bornes[16];
uniform vec4 P[180], D[180];  // point et rayon ; direction du dos et position le long du corps
uniform vec4 CA[72], CB[72];  // pointes : base et rayon, bout et matière
uniform mat3 teteM; uniform vec3 teteO; uniform float teteS, machoire;
uniform mat3 aileM[2]; uniform vec3 aileO[2]; uniform vec2 doigts[8]; uniform float aileCourbe;
uniform vec3 C[12];           // 0 écaille, 1 dos, 2 ventre, 3 corne, 4 voile, 5 bord du voile, 6 œil, 7 gueule, 8 roche, 9 roche claire, 10 lueur, 11 dents
out vec4 sortie;

float h1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 h3(vec3 p) { p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * bruit(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
float smin(float a, float b, float k) { float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
float ell(vec3 p, vec3 r) { float a = length(p / r), b = length(p / (r * r)); return a * (a - 1.) / b; }
float cone(vec3 p, vec3 a, vec3 b, float r0, float r1) { vec3 q = p - a, v = b - a; float t = clamp(dot(q, v) / dot(v, v), 0., 1.); return length(q - v * t) - mix(r0, r1, t); }
/** Distance à une courbe de Bézier, et position le long d'elle. */
vec2 bez(vec3 p, vec3 A, vec3 B, vec3 K) { float m = 1e9, s = 0.; vec3 a = A; for (int i = 1; i <= 7; i++) { float t = float(i) / 7.; vec3 b = mix(mix(A, B, t), mix(B, K, t), t), v = b - a; float h = clamp(dot(p - a, v) / dot(v, v), 0., 1.), d = length(p - a - v * h); if (d < m) { m = d; s = (float(i) - 1. + h) / 7.; } a = b; } return vec2(m, s); }
/** Peau de reptile : distance au bord de la cellule la plus proche, et un numéro. */
vec2 galets(vec3 p) { vec3 i = floor(p), f = fract(p); float a = 9., b = 9., id = 0.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z), o = h3(i + g); float d = length(g + o * .8 - f); if (d < a) { b = a; a = d; id = o.x; } else b = min(b, d); } return vec2(b - a, id); }

struct Touche { float d; float m; float ton; float creux; };
Touche T; float piece;
void poser(float d, float m, float ton, float creux) { if (d < T.d) T = Touche(d, m, ton, creux); }

/** Écailles qui se recouvrent, de la tête vers la queue. */
vec3 ecaille(vec2 g) {
  for (int k = 1; k >= 0; k--) { float l = floor(g.y) - float(k), o = .5 * mod(l, 2.), c = floor(g.x + o); vec2 q = vec2(fract(g.x + o) - .5, g.y - l); float w = .5 * sqrt(max(0., 1. - pow(q.y / 1.75, 3.))); if (abs(q.x) < w) { float e = abs(q.x) / w; return vec3((1. - e * e) * .55 + q.y * .3, h1(vec2(c, l) + .5), smoothstep(1., .72, e)); } }
  return vec3(0, .5, 0);
}
void tube(int i, vec3 p) {
  ivec4 t = tubes[i]; if (length(p - bornes[i].xyz) - bornes[i].w > T.d + .15) return;
  float m = 1e9, h = 0.; int k = t.x;
  for (int j = t.x; j < t.x + t.y - 1; j++) { vec3 q = p - P[j].xyz, v = P[j + 1].xyz - P[j].xyz; float s = clamp(dot(q, v) / dot(v, v), 0., 1.), d = length(q - v * s) - mix(P[j].w, P[j + 1].w, s); if (d < m) { m = d; h = s; k = j; } }
  float mat = float(t.z), ton = .5, creux = 1.;
  float r = mix(P[k].w, P[k + 1].w, h);
  if (m < .12 && t.w > 0) {
    vec4 e = mix(D[k], D[k + 1], h); vec3 ax = normalize(P[k + 1].xyz - P[k].xyz), v = p - mix(P[k].xyz, P[k + 1].xyz, h), dos = normalize(e.xyz - ax * dot(e.xyz, ax)), cote = cross(ax, dos);
    float phi = atan(dot(v, cote), dot(v, dos)), n = float(t.w);
    if (abs(phi) > 2.25) { float y = e.w * n / 2. / PI * .8, f = fract(y); m -= r * .07 * f * (1. - pow(f, 8.)); mat = 2.; ton = h1(vec2(floor(y), 3.)); creux = smoothstep(0., .22, f); }
    else { vec3 s = ecaille(vec2(phi / 2. / PI * n, e.w * n / 2. / PI * 1.15)); m -= r * .11 * s.x; ton = s.y; creux = s.z; if (abs(phi) < .75) mat = 1.; }
  }
  float K = t.w > 0 ? .12 : .02, H = clamp(.5 + .5 * (T.d - m) / K, 0., 1.);
  if (m < T.d) { T.m = mat; T.ton = ton; T.creux = creux; }
  T.d = mix(T.d, m, H) - K * H * (1. - H);
}
void tete(vec3 w) {
  vec3 p = transpose(teteM) * (w - teteO) / teteS; float loin = length(p - vec3(.2, .1, 0)) - 2.1; if (loin * teteS > T.d + .1) return; if (loin > .4) { poser(loin * teteS, 0., .5, 1.); return; }
  float cote = sign(p.z); p.z = abs(p.z);
  // Crâne et museau
  float d = ell(p - vec3(-.05, .02, 0), vec3(.56, .4, .4));
  d = smin(d, cone(p * vec3(1, 1.12, 1), vec3(.25, .02, .0), vec3(1.24, -.13, 0), .33, .2), .16);
  d = smin(d, ell(p - vec3(1.27, -.03, .1), vec3(.17, .12, .11)), .08);
  d = smin(d, ell(p - vec3(-.1, -.2, .3), vec3(.32, .24, .15)), .1);
  d = smin(d, cone(p, vec3(.62, .23, .24), vec3(-.05, .4, .36), .055, .12), .07);
  d = smin(d, cone(p, vec3(.55, .02, .31), vec3(-.1, -.02, .42), .05, .07), .06);
  d = smin(d, cone(p, vec3(.5, .25, 0), vec3(1.2, .06, 0), .07, .05), .1);
  d = max(d, -(length((p - vec3(.36, .165, .4)) * vec3(.85, 1.15, 1)) - .15));
  d = max(d, -(length((p - vec3(1.36, .02, .17)) * vec3(.7, 1.3, 1)) - .055));
  // Mâchoire, qui tourne autour de sa charnière
  vec3 j = p - vec3(-.05, -.26, 0); float c = cos(machoire), s = sin(machoire); j.xy = mat2(c, s, -s, c) * j.xy;
  float b = cone(j * vec3(1, 1.25, 1), vec3(0, -.04, 0), vec3(1.16, -.05, 0), .25, .12); b = max(b, j.y - .03); b = smin(b, cone(j, vec3(0, .02, .3), vec3(.3, -.02, .25), .13, .07), .08);
  float g = cone(j, vec3(.15, .03, 0), vec3(1.1, .02, 0), .19, .07);
  float peau = smin(d, b, .05);
  vec2 v = galets(p * vec3(7., 9., 9.) * grain * (1. + .5 * smoothstep(.2, 1.2, p.x))); if (peau < .1) peau -= .022 * smoothstep(0., .35, v.x);
  float palais = max(cone(p, vec3(.2, -.14, 0), vec3(1.2, -.26, 0), .22, .1), -p.y - .3);
  if (peau * teteS < T.d) { float H = clamp(.5 - .5 * (T.d - peau * teteS) / .1, 0., 1.); poser(peau * teteS, p.y > .2 + .1 * sin(p.x * 9.) && p.z < .3 ? 1. : j.y < -.13 ? 2. : 0., v.y, smoothstep(0., .22, v.x)); }
  poser(g * teteS, 7., .5, 1.);
  // Langue
  if (machoire > .12) { vec2 l = bez(j, vec3(.2, .06, 0), vec3(.8, .12, 0), vec3(1.2, .1, 0)); poser((l.x - .075 * (1. - .6 * l.y)) * teteS, 7., .9, 1.); }
  // Dents
  for (int i = 0; i < 7; i++) { float f = float(i), x = .42 + f * .125, z = mix(.27, .12, f / 6.), l = i == 5 ? .2 : i == 2 ? .15 : .095; float y = -.19 - f * .012; poser((cone(p, vec3(x, y + .03, z), vec3(x + .01, y - l * croc, z - .01), .034 * croc, .004)) * teteS, 11., .5, 1.);
    float zz = mix(.22, .09, f / 6.), L = i == 6 ? .19 : .09; poser(cone(j, vec3(x + .06, .0, zz), vec3(x + .05, .04 + L * croc, zz), .03 * croc, .004) * teteS, 11., .5, 1.); }
  // Cornes, joues, menton
  vec2 k = bez(p, vec3(-.12, .3, .24), vec3(-.75, .62, .42), vec3(-1.35, 1.0, .3)); poser((k.x - .125 * (1. - k.y * .94) - .008 * sin(k.y * 75.)) * teteS * .9, 3., k.y, .5 + .5 * sin(k.y * 75.));
  k = bez(p, vec3(-.25, .05, .36), vec3(-.7, .12, .62), vec3(-1.05, .36, .66)); poser((k.x - .075 * (1. - k.y * .94)) * teteS, 3., k.y, 1.);
  k = bez(p, vec3(-.2, -.22, .38), vec3(-.55, -.25, .6), vec3(-.82, -.12, .68)); poser((k.x - .06 * (1. - k.y * .94)) * teteS, 3., k.y, 1.);
  k = bez(p, vec3(1.08, .02, .1), vec3(1.12, .2, .12), vec3(1.0, .3, .13)); poser((k.x - .05 * (1. - k.y * .9)) * teteS, 3., k.y, 1.);
  for (int i = 0; i < 4; i++) { float f = float(i); poser(cone(p, vec3(.45 - f * .22, .3 + f * .035, 0), vec3(.3 - f * .26, .47 + f * .06, 0), .055, .005) * teteS, 3., .4, 1.); poser(cone(j, vec3(.95 - f * .26, -.14 - f * .012, .06), vec3(.86 - f * .28, -.3 - f * .02, .08), .045, .005) * teteS, 3., .4, 1.); }
  // Œil
  vec3 o = p - vec3(.36, .165, .305); float e = length(o) - .128; if (e * teteS < T.d) { vec3 n = normalize(o); vec2 q = vec2(n.x - .12, n.y - .02); float a = length(q); T = Touche(e * teteS, 6., a, length(q * vec2(pupille, 1.05)) < .52 ? 0. : a > .74 ? .35 : 1.); }
  float pau = max(length(o) - .16, -(abs(o.y + .012 + o.x * o.x * 1.2) - .083 + o.x * o.x * 2.6)); poser(pau * teteS * .8, 1., .3, .8);
}
float segm(vec2 p, vec2 a, vec2 b, out float t) { vec2 q = p - a, v = b - a; t = clamp(dot(q, v) / dot(v, v), 0., 1.); return length(q - v * t); }
/** Aile : un voile tendu entre les doigts, creusé entre deux os. doigts : 0 épaule, 1 coude, 2 poignet, 3 à 7 bouts. */
void aile(int i, vec3 w) {
  vec3 p = transpose(aileM[i]) * (w - aileO[i]); if (length(p - vec3(2., .6, 0)) - 6.2 > T.d) return;
  vec2 W = doigts[2], q = p.xy; float z = p.z - aileCourbe * dot(q, q) * .06;
  vec2 S[8]; for (int k = 0; k < 8; k++) S[k] = doigts[k];
  // Contour : polygone des bouts, échancré entre deux doigts
  float s = 1., m = dot(q - S[0], q - S[0]); int j = 7; for (int k = 0; k < 8; k++) { vec2 e = S[j] - S[k], v = q - S[k], b = v - e * clamp(dot(v, e) / dot(e, e), 0., 1.); m = min(m, dot(b, b)); bvec3 cc = bvec3(q.y >= S[k].y, q.y < S[j].y, e.x * v.y > e.y * v.x); if (all(cc) || all(not(cc))) s = -s; j = k; }
  float f = s * sqrt(m), creux = 0., rang = 0., panneau = 0.;
  for (int k = 3; k < 7; k++) { vec2 a = S[k], b = S[k + 1], c = (a + b) * .5, n = normalize(c - W); float l = length(a - b); f = max(f, -(length(q - c - n * l * .42) - l * .64)); vec2 u = normalize(a - W), v = normalize(b - W), d = normalize(q - W); float A = acos(clamp(dot(u, v), -1., 1.)), B = acos(clamp(dot(u, d), -1., 1.)), G = acos(clamp(dot(d, v), -1., 1.)); if (B + G < A + .01) { creux = sin(PI * B / A); rang = B / A + float(k); if (length(q - W) > 0.) panneau = float(k); } }
  float r = length(q - W); z += .13 * creux * min(1., r * .6); float d = max(f, abs(z) - .012);
  if (d < T.d) piece = panneau + 8. * float(i);
  if (d < T.d) T = Touche(d * .8, 4., clamp(r / 4., 0., 1.), .5 + .5 * sin(rang * 22.) * (1. - creux * .4));
  float t; for (int k = 3; k < 8; k++) { float a = segm(q, W, S[k], t); float o = length(vec2(a, z)) - mix(.075, .012, t); poser(o * .85, 5., t, 1.); }
  float a = segm(q, S[0], S[1], t); poser((length(vec2(a, z)) - mix(.2, .12, t)) * .85, 0., .5, 1.); a = segm(q, S[1], S[2], t); poser((length(vec2(a, z)) - mix(.12, .09, t)) * .85, 0., .4, 1.);
  vec2 g = normalize(W - S[1]); poser((length(vec2(segm(q, W, W + g * .42 + vec2(.05, .08), t), z)) - .07 * (1. - t * .95)) * .85, 3., t, 1.);
}
float sol(vec3 p) {
#if SCENE == 2
  // Pic de glace
  float r = length(p.xz - vec2(0, -.1)); float a = atan(p.z, p.x); return (p.y + 1.55 + r * 1.15 - .5 * abs(fract(a * 1.6 + .2 * p.y) - .5) - .35 * bruit(vec2(a * 3., p.y * 2.))) * .55;
#elif SCENE == 3
  return p.y + 1.6 - .16 * sin(p.x * 1.7 + p.z * .9) - .1 * sin(p.z * 2.9 - p.x * 1.1) - .22 * fbm(p.xz * 1.3);
#elif SCENE == 4
  float r = length(p.xz - vec2(0, .2)); vec2 g = p.xz * .9; return (p.y + 1.7 + smoothstep(1.1, 3.4, r) * 2.2 - .5 * fbm(g * 1.5) - .25 * abs(fract(g.x * 1.3 + fbm(g) * 2.) - .5)) * .6;
#else
  return 1e3;
#endif
}
float carte(vec3 p) {
  T = Touche(1e3, 0., .5, 1.);
  for (int i = 0; i < nTubes; i++) tube(i, p);
  for (int i = 0; i < nCones; i++) { vec3 a = CA[i].xyz; if (length(p - a) - 1. < T.d) poser(cone(p, a, CB[i].xyz, CA[i].w, .006), CB[i].w, .4, 1.); }
  if (teteS > 0.) tete(p);
  for (int i = 0; i < nAiles; i++) aile(i, p);
  float s = sol(p);
#if SCENE == 4
  // Dalles de basalte séparées par la lave
  if (s < .06) { vec2 v = galets(vec3(p.xz * 1.75, p.y * .9)); poser(s + .05 * smoothstep(.16, .05, v.x), v.x < .1 ? 10. : 12., v.y, smoothstep(.08, .3, v.x)); } else poser(s, 8., .5, 1.);
#else
  poser(s, SCENE == 3 ? 9. : 8., .5, 1.);
#endif
  return T.d;
}
vec3 fond(vec2 u, vec3 rd);
vec3 matiere(Touche t, vec3 p, vec3 n);
#include DECOR

vec3 normale(vec3 p, float e) { vec2 k = vec2(1, -1); return normalize(k.xyy * carte(p + k.xyy * e) + k.yyx * carte(p + k.yyx * e) + k.yxy * carte(p + k.yxy * e) + k.xxx * carte(p + k.xxx * e)); }
void main() {
  vec2 u = (gl_FragCoord.xy * 2. - R) / R.y; vec3 f = normalize(but - oeil), d = normalize(cross(f, vec3(0, 1, 0))), h = cross(d, f), rd = normalize(f * focale + u.x * d + u.y * h);
  vec3 col = fond(u, rd); float t = .3; bool vu = false;
  for (int i = 0; i < 170; i++) { float s = carte(oeil + rd * t); if (s < .0012 * t * .5) { vu = true; break; } t += s * .8; if (t > 26.) break; }
  if (vu) {
    vec3 p = oeil + rd * t; carte(p); Touche k = T; if (passe == 1) { float e = floor((k.m == 4. ? piece / 20. : k.m < 3. || k.m == 12. ? k.ton : 0.) * 65535. + .5); sortie = vec4((k.m + 1.) / 255., floor(e / 256.) / 255., mod(e, 256.) / 255., 1); return; }
    vec3 n = normale(p, .0022 * t * .5), b = matiere(k, p, n);
    float o = 1., s = .03; for (int i = 0; i < 26; i++) { float a = carte(p + n * .01 + soleil * s); o = min(o, 9. * a / s); if (o < .01 || s > 6.) break; s += clamp(a, .025, .35); } o = clamp(o, 0., 1.);
    float ao = 0., w = 1.; for (int i = 1; i <= 5; i++) { float e = .055 * float(i); ao += (e - carte(p + n * e)) * w; w *= .72; } ao = clamp(1. - 2.4 * ao, .12, 1.) * mix(.55, 1., k.creux);
    float dif = max(dot(n, soleil), 0.) * o, c = max(dot(n, contre), 0.), fr = pow(1. - max(dot(n, -rd), 0.), 3.), sp = pow(max(dot(n, normalize(soleil - rd)), 0.), k.m == 6. ? 160. : 26.) * o;
    vec3 l = b * (teinteSoleil * dif + teinteCiel * (.5 + .5 * n.y) * ao + teinteContre * c * ao * .7);
    if (k.m == 4.) l += b * teinteSoleil * max(dot(-n, soleil), 0.) * .55 + b * teinteContre * max(dot(-n, contre), 0.) * .5;
    l += teinteContre * fr * ao * .35 + teinteSoleil * sp * (k.m == 6. ? 1.3 : k.m == 3. || k.m == 11. ? .35 : .22);
    if (k.m == 6.) l += b * .55; if (k.m == 10.) l = C[10] * 1.5; if (k.m == 7. && gueule == 1) l += C[10] * (.35 + .5 * k.ton);
    col = brume(l, t, p, u);
  }
  if (passe == 1) { sortie = vec4(0, 0, 0, 1); return; }
  col = col / (1. + .22 * dot(col, vec3(.3, .59, .11))); sortie = vec4(pow(clamp(col, 0., 1.), vec3(.4545)), 1);
}
