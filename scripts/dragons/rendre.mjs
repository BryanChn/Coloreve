// Modélise les dragons en 3D dans Chromium. Deux images par dragon : le rendu, et le numéro d'écaille de chaque pixel.
// node scripts/dragons/rendre.mjs <dossier sortie> [filtre] [échelle]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { DECORS } from './decors.mjs';
import { SCENES } from './scenes.mjs';

const [sortie, filtre = '', ech = '1'] = process.argv.slice(2);
mkdirSync(sortie, { recursive: true });
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), norme = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function preparer(s) {
  const P = [], D = [], tubes = [], bornes = [], CA = [], CB = [];
  for (const [ax, ay, az, r, bx, by, bz, m] of s.pointes) { CA.push(ax, ay, az, r); CB.push(bx, by, bz, m); }
  for (const t of s.tubes) {
    const debut = P.length / 4, pts = [], n = t.pts.length, en = (i) => t.pts[Math.max(0, Math.min(n - 1, i))], pas = t.pts.length > 5 ? 5 : 4;
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < pas; k++) { const u = k / pas, [a, b, c, d] = [en(i - 1), en(i), en(i + 1), en(i + 2)]; pts.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3))); }
    pts.push(en(n - 1));
    // Le « dos » suit la courbe sans tourner sur lui-même.
    let dos = norme(t.dos), long = 0; const reel = [];
    pts.forEach((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], ax = norme(add(q.slice(0, 3), o.slice(0, 3), -1)); dos = norme(add(dos, ax, -dot(dos, ax))); if (i) { const l = Math.hypot(...add(p.slice(0, 3), o.slice(0, 3), -1)); long += l / ((p[3] + o[3]) / 2); reel.push(l); } P.push(...p); D.push(...dos, long); p.dos = dos; p.ax = ax; });
    if (t.epines) { const [nb, h, r] = t.epines, total = reel.reduce((a, b) => a + b, 0); let k = 0, fait = 0; for (let i = 0; i < nb; i++) { const v = ((i + 0.7) / (nb + 0.6)) * total; while (k < reel.length - 1 && fait + reel[k] < v) fait += reel[k++]; const u = Math.min(1, (v - fait) / reel[k]), a = pts[k], b = pts[k + 1], p = a.map((x, j) => x + (b[j] - x) * u), g = p[3] / Math.max(...t.pts.map((q) => q[3])), l = h * (0.35 + 0.65 * g), base = add(p.slice(0, 3), a.dos, p[3] * 0.9), bout = add(add(base, a.dos, l), a.ax, l * 0.55); CA.push(...base, r * (0.4 + 0.8 * g)); CB.push(...bout, 3); } }
    const c = [0, 1, 2].map((j) => pts.reduce((a, p) => a + p[j], 0) / pts.length); bornes.push(...c, Math.max(...pts.map((p) => Math.hypot(...add(p.slice(0, 3), c, -1)) + p[3] * 1.15))); tubes.push(debut, pts.length, 0, t.n);
  }
  const base = (x, y) => { const X = norme(x), Y = norme(add(y, X, -dot(y, X))), Z = croix(X, Y); return [...X, ...Y, ...Z]; };
  return { ...s, P, D, tubes, bornes, CA, CB, nT: s.tubes.length, nC: CA.length / 4, teteM: base(s.tete.avant, s.tete.haut), aileM: s.ailes.flatMap((a) => base(a.u, a.v)), aileO: s.ailes.flatMap((a) => a.o), soleil: norme(s.soleil), contre: norme(s.contre), couleurs: s.C.flat(), doigtsP: (s.doigts ?? []).flat() };
}

const source = readFileSync(new URL('./dragon.glsl', import.meta.url), 'utf8');
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await nav.newPage();
page.on('pageerror', (e) => console.error(e.message)); page.on('console', (m) => { if (!m.text().includes('GL Driver')) console.log(m.text()); });
for (const [i, s] of SCENES.entries()) {
  if (!new RegExp(filtre).test(s.nom)) continue;
  const debut = Date.now(), w = Math.round(s.taille[0] * ech), h = Math.round(s.taille[1] * ech);
  const urls = await page.evaluate(async ({ src, s, w, h }) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('webgl2', { preserveDrawingBuffer: true });
    const prog = g.createProgram(); for (const [t, code] of [[g.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0,1);}'], [g.FRAGMENT_SHADER, src]]) { const o = g.createShader(t); g.shaderSource(o, code); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(prog, o); }
    g.linkProgram(prog); if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(prog)); g.useProgram(prog); const u = (n) => g.getUniformLocation(prog, n), v = (n, f, d) => { if (d.length) g[f](u(n), d); };
    g.uniform2f(u('R'), w, h); for (const n of ['oeil', 'but', 'soleil', 'teinteSoleil', 'teinteCiel', 'teinteContre', 'contre']) g.uniform3fv(u(n), s[n]); g.uniform1f(u('focale'), s.focale); g.uniform1i(u('nTubes'), s.nT); g.uniform1i(u('nCones'), s.nC); g.uniform1i(u('nAiles'), s.ailes.length); g.uniform1i(u('gueule'), s.gueule ?? 0);
    v('tubes', 'uniform4iv', s.tubes); v('bornes', 'uniform4fv', s.bornes); v('P', 'uniform4fv', s.P); v('D', 'uniform4fv', s.D); v('CA', 'uniform4fv', s.CA); v('CB', 'uniform4fv', s.CB); v('C', 'uniform3fv', s.couleurs); v('aileO', 'uniform3fv', s.aileO); v('doigts', 'uniform2fv', s.doigtsP); g.uniform1f(u('aileCourbe'), s.courbe ?? 0);
    g.uniformMatrix3fv(u('teteM'), false, s.teteM); if (s.aileM.length) g.uniformMatrix3fv(u('aileM'), false, s.aileM); g.uniform3fv(u('teteO'), s.tete.o); g.uniform1f(u('teteS'), s.tete.s); g.uniform1f(u('machoire'), s.machoire);
    g.uniform1f(u('grain'), s.grain ?? 1); g.uniform1f(u('pupille'), s.pupille ?? 5.2); g.uniform1f(u('croc'), s.croc ?? 1); const urls = [];
    for (const passe of [0, 1]) { g.uniform1i(u('passe'), passe);
    g.viewport(0, 0, w, h); g.enable(g.SCISSOR_TEST); const px = new Uint8Array(4); for (let y = 0; y < h; y += 64) { g.scissor(0, y, w, 64); g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, y, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); await new Promise((r) => setTimeout(r)); }
    urls.push(c.toDataURL('image/png')); }
    return urls;
  }, { src: source.replace('#define PI', `#define SCENE ${i}\n#define PI`).replace('#include DECOR', DECORS[i]), s: preparer(s), w, h });
  urls.forEach((u, k) => writeFileSync(join(sortie, s.nom + ['.image', '.pieces'][k] + '.png'), Buffer.from(u.split(',')[1], 'base64')));
  console.log(`${s.nom} : ${w} x ${h}, ${((Date.now() - debut) / 1000).toFixed(1)} s`);
}
await nav.close();
