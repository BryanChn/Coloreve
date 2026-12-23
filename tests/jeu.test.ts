import { describe, expect, it } from 'vitest';
import { Partie } from '../src/jeu/partie';
import { trouverVoisines } from '../src/jeu/peinture';
import { zoneVisee } from '../src/jeu/toucher';
import { borner, centrerSur, echelleEntiere, echelleMax, versCadrage, zoomer } from '../src/jeu/vue';
import { bandes } from './aide';

describe('partie', () => {
  it('ne remplit que la couleur en main, une seule fois', () => {
    const p = new Partie(bandes([20, 20, 20], [0, 1, 0]));
    expect(p.remplir(1)).toBe('rien');
    expect(p.remplir(0)).toBe('rempli');
    expect(p.remplir(0)).toBe('rien');
    expect(p.ordre).toEqual([0]);
  });
  it('passe à la couleur suivante, en sautant celles qui sont finies, puis termine', () => {
    const p = new Partie(bandes([20, 20, 20], [0, 1, 2]));
    p.choisir(1);
    expect(p.remplir(1)).toBe('couleurFinie');
    expect(p.active).toBe(2);
    expect(p.remplir(2)).toBe('couleurFinie');
    expect(p.active).toBe(0);
    p.choisir(1);
    expect(p.active).toBe(0);
    expect(p.remplir(0)).toBe('fini');
    expect(p.finie).toBe(true);
  });
  it('reprend exactement où on en était', () => {
    const c = bandes([20, 20, 20, 20], [0, 1, 0, 1]);
    const p = new Partie(c);
    p.remplir(2); p.choisir(1); p.remplir(3);
    p.cadrage = { cx: 12, cy: 30, zoom: 4 };
    const q = new Partie(c, structuredClone(p.progression()));
    expect(q.progression()).toEqual(p.progression());
    expect(q.reste(0)).toBe(1);
  });
  it('supporte une avancée abîmée', () => {
    const p = new Partie(bandes([20, 20], [0, 1]), { ordre: [0, 0, 99], active: 42, cadrage: null });
    expect(p.ordre).toEqual([0]);
    expect(p.active).toBe(1);
  });
  it('donne l’indice le plus proche, puis un autre', () => {
    const p = new Partie(bandes([20, 20, 20, 20, 20], [0, 1, 0, 1, 0]));
    expect(p.indice(5, 50)).toBe(0);
    expect(p.indice(5, 50, 0)).toBe(2);
    p.remplir(2); p.remplir(4);
    expect(p.indice(5, 50, 0)).toBe(0);
  });
});

describe('toucher', () => {
  const p = new Partie(bandes([40, 4, 40, 40], [1, 0, 1, 0]));
  it('aide à viser une petite zone de la bonne couleur', () => {
    expect(zoneVisee(p, 34, 50, 1).zone).toBe(1);
    expect(zoneVisee(p, 34, 50, 1).x).toBeGreaterThanOrEqual(40);
    expect(zoneVisee(p, 10, 50, 1).zone).toBe(0);
  });
  it('ne va pas chercher loin une grande zone', () => {
    expect(zoneVisee(p, 80, 50, 1).zone).toBe(3);
    expect(zoneVisee(p, 70, 50, 1).zone).toBe(2);
  });
  it('un appui hors du dessin ne vise rien', () => expect(zoneVisee(p, -40, 50, 1).zone).toBe(-1));
});

describe('vue', () => {
  const ecran = { largeur: 400, hauteur: 600 }, dessin = { largeur: 1024, hauteur: 768 };
  it('montre tout le dessin, centré, au plus petit zoom', () => {
    const v = borner({ e: 0, x: 999, y: -999 }, ecran, dessin, 5);
    expect(v.e).toBeCloseTo(400 / 1024);
    expect(v.x).toBeCloseTo(0);
    expect(v.y).toBeCloseTo(150);
  });
  it('rend la plus petite zone touchable au zoom maximal', () => {
    expect(echelleMax(ecran, dessin, 2.2) * 2.2).toBeGreaterThanOrEqual(11);
  });
  it('garde le point sous le doigt pendant un zoom', () => {
    const v = { e: 1, x: -50, y: -20 }, w = zoomer(v, 120, 200, 1.7, 5, 0.3);
    expect((120 - w.x) / w.e).toBeCloseTo(170);
    expect((200 - w.y) / w.e).toBeCloseTo(220);
  });
  it('retrouve le même cadrage', () => {
    const c = versCadrage(centrerSur(300, 400, 2, ecran), ecran, dessin);
    expect(c.cx).toBeCloseTo(300);
    expect(c.cy).toBeCloseTo(400);
    expect(c.zoom * echelleEntiere(ecran, dessin)).toBeCloseTo(2);
  });
});

it('trouve les zones voisines', () => expect(trouverVoisines(bandes([9, 9, 9], [0, 1, 0]))).toEqual([[1], [0, 2], [1]]));
