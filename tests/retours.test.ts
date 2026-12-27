import { expect, test } from 'vitest';
import { degre, hauteur } from '../src/jeu/retours';

test('le son monte à mesure que les couleurs se terminent, sans devenir strident', () => {
  for (const couleurs of [1, 6, 12, 20, 32]) {
    const f = Array.from({ length: couleurs + 1 }, (_, i) => degre(hauteur(i, couleurs)));
    f.slice(1).forEach((v, i) => expect(v).toBeGreaterThanOrEqual(f[i]));
    expect(f.at(-1)!).toBeGreaterThan(f[0]);
    expect(f.at(-1)!).toBeLessThanOrEqual(294 * 4);
  }
});
