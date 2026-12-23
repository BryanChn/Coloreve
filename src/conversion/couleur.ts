/** Conversions sRGB <-> CIELAB (blanc D65) et écart de couleur perçu. */

const LINEAIRE = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  LINEAIRE[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
const fInverse = (t: number) => (t > 0.206893 ? t * t * t : (t - 16 / 116) / 7.787);

/** Les trois plans L, a, b sont rangés les uns après les autres. */
export function versLab(pixels: Uint8ClampedArray, n: number): Float32Array {
  const lab = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const [L, a, b] = rgbVersLab(pixels[i * 4], pixels[i * 4 + 1], pixels[i * 4 + 2]);
    lab[i] = L;
    lab[n + i] = a;
    lab[2 * n + i] = b;
  }
  return lab;
}

export function rgbVersLab(r: number, g: number, b: number): [number, number, number] {
  const R = LINEAIRE[r], G = LINEAIRE[g], B = LINEAIRE[b];
  const x = f((0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / 0.95047);
  const y = f(0.2126729 * R + 0.7151522 * G + 0.072175 * B);
  const z = f((0.0193339 * R + 0.119192 * G + 0.9503041 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

export function labVersRgb(L: number, a: number, b: number): [number, number, number] {
  const y = (L + 16) / 116;
  const X = 0.95047 * fInverse(y + a / 500);
  const Y = fInverse(y);
  const Z = 1.08883 * fInverse(y - b / 200);
  const gamma = (c: number) => {
    const v = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, v)) * 255);
  };
  return [
    gamma(3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z),
    gamma(-0.969266 * X + 1.8760108 * Y + 0.041556 * Z),
    gamma(0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z),
  ];
}

/**
 * CIEDE2000 : écart entre deux couleurs tel que l'œil le perçoit.
 * Environ 2 = à peine visible, 10 = différence évidente.
 */
export function ecart2000(p: ArrayLike<number>, q: ArrayLike<number>): number {
  const rad = Math.PI / 180;
  const cm7 = ((Math.hypot(p[1], p[2]) + Math.hypot(q[1], q[2])) / 2) ** 7;
  const g = 0.5 * (1 - Math.sqrt(cm7 / (cm7 + 25 ** 7)));
  const a1 = p[1] * (1 + g), a2 = q[1] * (1 + g);
  const c1 = Math.hypot(a1, p[2]), c2 = Math.hypot(a2, q[2]);
  const teinte = (a: number, b: number) => {
    if (a === 0 && b === 0) return 0;
    const h = Math.atan2(b, a) / rad;
    return h < 0 ? h + 360 : h;
  };
  const h1 = teinte(a1, p[2]), h2 = teinte(a2, q[2]);
  const dL = q[0] - p[0];
  const dC = c2 - c1;
  let dh = 0;
  let hm = h1 + h2;
  if (c1 * c2 !== 0) {
    dh = h2 - h1;
    if (dh > 180) dh -= 360;
    else if (dh < -180) dh += 360;
    if (Math.abs(h1 - h2) <= 180) hm = (h1 + h2) / 2;
    else hm = h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2;
  }
  const dH = 2 * Math.sqrt(c1 * c2) * Math.sin((dh / 2) * rad);
  const Lm = (p[0] + q[0]) / 2;
  const Cm = (c1 + c2) / 2;
  const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad)
    + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
  const l50 = (Lm - 50) ** 2;
  const sL = 1 + (0.015 * l50) / Math.sqrt(20 + l50);
  const sC = 1 + 0.045 * Cm;
  const sH = 1 + 0.015 * Cm * T;
  const Cm7 = Cm ** 7;
  const rT = -2 * Math.sqrt(Cm7 / (Cm7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad);
  return Math.sqrt((dL / sL) ** 2 + (dC / sC) ** 2 + (dH / sH) ** 2 + rT * (dC / sC) * (dH / sH));
}
