import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { THEMES } from '../src/bibliotheque/catalogue';
import { modeles } from '../src/bibliotheque/dessins';
import { fabriquer, RAYON_MIN } from '../src/bibliotheque/fabriquer';
import { suite } from '../src/bibliotheque/crayon';
import { deplier, plier } from '../src/bibliotheque/plan';
import { ecart2000, rgbVersLab } from '../src/conversion/couleur';

const dessins = THEMES.flatMap((t) => t.dessins);

it('a onze thèmes de cinq dessins, et rien d’oublié', () => {
  expect(THEMES.map((t) => t.dessins.length)).toEqual(Array(11).fill(5));
  expect(Object.keys(modeles).sort()).toEqual(dessins.map((e) => e.id).sort());
});

it('va du petit dessin simple au très grand dans chaque nouveau thème', () => {
  for (const nom of ['Quête en pixels', 'Dragons', 'École de magie', 'Pâtisserie', 'Casse-noisette']) {
    const zones = THEMES.find((t) => t.nom === nom)!.dessins.map((e) => e.zones);
    expect(zones, nom).toEqual([...zones].sort((a, b) => a - b));
    expect(zones[4] / zones[0], nom).toBeGreaterThan(5);
  }
});

it('déplie un plan exactement comme il a été plié', () => {
  const r = suite(4), l = 37, c = Array.from({ length: l * 50 }, (_, i) => (r() < 0.8 && i >= l ? 3 : Math.floor(r() * 256)));
  expect([...deplier(plier(c, l), c.length, l)]).toEqual(c);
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
