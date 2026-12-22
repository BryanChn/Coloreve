import { describe, expect, it } from 'vitest';
import { convertir, NIVEAUX } from '../src/conversion/convertir';
import { ecart2000, labVersRgb, rgbVersLab } from '../src/conversion/couleur';
import type { Coloriage, ImageRGBA } from '../src/conversion/types';

/** Image de synthèse : `couleurDe` donne la couleur de chaque pixel. */
function image(largeur: number, hauteur: number, couleurDe: (x: number, y: number) => [number, number, number]): ImageRGBA {
  const pixels = new Uint8ClampedArray(largeur * hauteur * 4);
  for (let y = 0; y < hauteur; y++) for (let x = 0; x < largeur; x++) {
    pixels.set([...couleurDe(x, y), 255], (y * largeur + x) * 4);
  }
  return { largeur, hauteur, pixels };
}

let graine = 7;
const hasard = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
/** Fausse photo : collines, soleil, bruit, et une texture fine qui voudrait faire des miettes. */
const paysage = () => image(400, 300, (x, y) => {
  const b = (hasard() - 0.5) * 24;
  if (Math.hypot(x - 300, y - 60) < 30) return [250 + b, 210 + b, 80 + b];
  if (y > 180 + 30 * Math.sin(x / 50)) return (x * 7 + y * 13) % 11 < 4 ? [40 + b, 90 + b, 40 + b] : [70 + b, 140 + b, 60 + b];
  return [110 + y / 3 + b, 160 + y / 4 + b, 220 + b];
});

function aireBoucles(c: Coloriage, i: number) {
  let s = 0;
  for (const b of c.zones[i].boucles) for (let k = 0; k < b.length; k += 2) {
    const m = (k + 2) % b.length;
    s += b[k] * b[m + 1] - b[m] * b[k + 1];
  }
  return Math.abs(s / 2);
}

describe('couleurs', () => {
  it('fait un aller-retour Lab sans perte visible', () => {
    for (const c of [[0, 0, 0], [255, 255, 255], [200, 30, 90], [12, 140, 77]] as [number, number, number][]) {
      labVersRgb(...rgbVersLab(...c)).forEach((v, i) => expect(Math.abs(v - c[i])).toBeLessThanOrEqual(1));
    }
  });
  it('suit les valeurs de référence CIEDE2000 (Sharma et al.)', () => {
    expect(ecart2000([50, 2.6772, -79.7751], [50, 0, -82.7485])).toBeCloseTo(2.0425, 3);
    expect(ecart2000([50, 2.5, 0], [73, 25, -18])).toBeCloseTo(27.1492, 3);
    expect(ecart2000([50, 2.49, -0.001], [50, -2.49, 0.0009])).toBeCloseTo(7.1792, 3);
  });
});

describe('conversion', () => {
  for (const niveau of ['doux', 'normal', 'detaille'] as const) {
    it(`niveau ${niveau} : zones touchables, couleurs distinctes, carte cohérente`, () => {
      const c = convertir(paysage(), { niveau, reglage: 'photo' });
      const n = NIVEAUX[niveau];
      expect(c.zones.length).toBeGreaterThan(1);
      expect(c.palette.length).toBeLessThanOrEqual(n.couleurs);
      const aires = new Array(c.zones.length).fill(0);
      for (const z of c.carte) aires[z]++;
      c.zones.forEach((z, i) => {
        expect(z.rayon).toBeGreaterThanOrEqual(n.rayonMin);
        expect(z.aire).toBe(aires[i]);
        // Le chiffre est posé dans sa propre zone.
        expect(c.carte[Math.floor(z.y) * c.largeur + Math.floor(z.x)]).toBe(i);
      });
      c.palette.forEach((p, i) => c.palette.slice(i + 1).forEach((q) => {
        expect(ecart2000(rgbVersLab(...p), rgbVersLab(...q))).toBeGreaterThan(n.ecartMin - 0.7);
      }));
    }, 30_000);
  }

  it('deux zones voisines ne sont jamais de la même couleur sur une photo', () => {
    const c = convertir(paysage(), { niveau: 'normal', reglage: 'photo' });
    for (let i = 0; i < c.carte.length - 1; i++) {
      const p = c.carte[i], q = c.carte[i + 1];
      if (p !== q && (i + 1) % c.largeur) expect(c.zones[p].couleur).not.toBe(c.zones[q].couleur);
    }
  }, 30_000);

  it('les contours pavent toute l’image, sans trou', () => {
    const c = convertir(paysage(), { niveau: 'normal', reglage: 'photo' });
    // Les trous d'une zone s'enlèvent grâce au sens de parcours : la somme vaut l'image entière.
    const total = c.zones.reduce((s, _, i) => s + aireBoucles(c, i), 0);
    expect(total / (c.largeur * c.hauteur)).toBeCloseTo(1, 3);
  }, 30_000);

  it('garde un trait noir comme trait, et sépare les zones de part et d’autre', () => {
    const c = convertir(image(600, 600, (x, y) => {
      const r = Math.hypot(x - 300, y - 300);
      return Math.abs(r - 150) < 3 ? [10, 10, 10] : [240, 200, 120];
    }), { niveau: 'normal', reglage: 'auto' });
    expect(c.reglage).toBe('dessin');
    expect(c.traits.length).toBeGreaterThan(0);
    expect(c.zones.length).toBe(2);
    expect(c.palette.length).toBe(1);
  }, 30_000);

  it('garde des angles droits en pixel art', () => {
    const c = convertir(image(320, 320, (x, y) => ((Math.floor(x / 20) + Math.floor(y / 20)) % 3 ? [30, 90, 200] : [240, 220, 60])),
      { niveau: 'normal', reglage: 'auto' });
    expect(c.pixelArt).toBe(true);
    for (const f of c.frontieres) for (let k = 2; k < f.length; k += 2) {
      expect(f[k] === f[k - 2] || f[k + 1] === f[k - 1]).toBe(true);
    }
  }, 30_000);

  it('supporte une image unie et une image minuscule', () => {
    expect(convertir(image(200, 100, () => [90, 90, 90]), { niveau: 'doux', reglage: 'auto' }).zones.length).toBe(1);
    expect(convertir(image(3, 2, (x) => (x ? [255, 0, 0] : [0, 0, 255])), { niveau: 'doux', reglage: 'auto' }).zones.length).toBeGreaterThan(0);
  }, 30_000);
});
