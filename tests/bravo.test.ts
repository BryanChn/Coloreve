import { expect, test } from 'vitest';
import { bravo } from '../src/bravo';

test('un dessin garde son bravo, et ils varient d’un dessin à l’autre', () => {
  const ids = Array.from({ length: 60 }, (_, i) => `mjx${i}ab`);
  for (const id of ids) {
    expect(bravo(id)).toBe(bravo(id));
    expect(bravo(id)).toMatch(/^\S.* Boulettes\u00a0!$/);
  }
  expect(new Set(ids.map(bravo)).size).toBe(6);
});
