import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { THEMES } from '../src/bibliotheque/catalogue';
import { modeles } from '../src/bibliotheque/dessins';
import { fabriquer, RAYON_MIN } from '../src/bibliotheque/fabriquer';
import { ecart2000, rgbVersLab } from '../src/conversion/couleur';

const dessins = THEMES.flatMap((t) => t.dessins);

it('a six thèmes de cinq dessins, et rien d’oublié', () => {
  expect(THEMES.map((t) => t.dessins.length)).toEqual([5, 5, 5, 5, 5, 5]);
  expect(Object.keys(modeles).sort()).toEqual(dessins.map((e) => e.id).sort());
});

describe.each(dessins)('$titre', ({ id, zones }) => {
  const c = fabriquer(modeles[id]);

  it('annonce le bon nombre de zones et a sa vignette', () => {
    expect(c.zones.length).toBe(zones);
    expect(existsSync(`public/bibliotheque/${id}.webp`)).toBe(true);
  });

  it.runIf(id.startsWith('defi-') || id.startsWith('pixel-'))('est nettement plus long que les autres', () => {
    expect(c.zones.length).toBeGreaterThanOrEqual(600);
    expect(c.palette.length).toBeGreaterThanOrEqual(18);
  });

  it('n’a que des zones touchables, chacune avec son chiffre dedans', () => {
    c.zones.forEach((z, i) => {
      expect(z.rayon).toBeGreaterThanOrEqual(RAYON_MIN);
      expect(c.carte[Math.floor(z.y) * c.largeur + Math.floor(z.x)]).toBe(i);
      expect(z.boucles.length).toBeGreaterThan(0);
    });
    expect(c.zones.reduce((s, z) => s + z.aire, 0)).toBe(c.largeur * c.hauteur);
  });

  it('a des couleurs nommées, toutes utiles et faciles à distinguer', () => {
    expect(c.noms).toEqual(Object.keys(modeles[id].couleurs));
    const lab = c.palette.map((p) => rgbVersLab(...p));
    lab.forEach((a, i) => lab.forEach((b, j) => { if (j > i) expect(ecart2000(a, b), `${c.noms![i]} et ${c.noms![j]}`).toBeGreaterThanOrEqual(7); }));
  });
});
