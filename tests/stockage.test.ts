import 'fake-indexeddb/auto';
import { expect, it, vi } from 'vitest';
import { Partie } from '../src/jeu/partie';
import { charger, creer, enregistrerAvancee, lister, modifierFiche, recommencer, sauveur, supprimer } from '../src/stockage';
import { bandes } from './aide';

const image = new Blob(['x']);
const nouveau = () => creer({ titre: 'Essai', niveau: 'normal', reglage: 'photo', vignette: image }, bandes([20, 20, 20], [0, 1, 0]), image);

it('crée, avance, reprend, range, recommence et supprime', async () => {
  const id = await nouveau();
  let r = (await charger(id))!;
  expect(r.avancee).toBeUndefined();
  expect(r.dessin.coloriage.carte).toBeInstanceOf(Uint16Array);
  const p = new Partie(r.dessin.coloriage);
  p.remplir(2);
  await enregistrerAvancee(id, p.progression());
  await modifierFiche(id, { collection: 'Voyages' });
  r = (await charger(id))!;
  expect(r.fiche).toMatchObject({ faites: 1, zones: 3, collection: 'Voyages' });
  expect(new Partie(r.dessin.coloriage, r.avancee).ordre).toEqual([2]);
  await recommencer(id, image);
  r = (await charger(id))!;
  expect(r.fiche.faites).toBe(0);
  expect(r.avancee).toBeUndefined();
  await supprimer(id);
  expect(await charger(id)).toBeNull();
  // Une écriture en retard ne fait pas revenir un coloriage supprimé.
  await enregistrerAvancee(id, p.progression());
  await modifierFiche(id, { titre: 'Fantôme' });
  expect(await lister()).toEqual([]);
});

it('range du plus récent au plus ancien', async () => {
  const a = await nouveau(), b = await nouveau();
  await new Promise((r) => setTimeout(r, 5));
  await enregistrerAvancee(a, { ordre: [0], active: 0, cadrage: null });
  expect((await lister()).map((f) => f.id)).toEqual([a, b]);
});

it('regroupe les écritures et finit toujours par la dernière', async () => {
  let valeur = 0;
  const ecrits: number[] = [];
  const sauver = sauveur(async () => { const v = valeur; await new Promise((r) => setTimeout(r, 5)); ecrits.push(v); }, () => {});
  for (valeur = 1; valeur < 50; valeur++) void sauver();
  await sauver();
  expect(ecrits.at(-1)).toBe(50);
  expect(ecrits.length).toBeLessThanOrEqual(3);
});

it('signale un échec puis un retour à la normale', async () => {
  const signaler = vi.fn();
  let casse = true;
  const sauver = sauveur(async () => { if (casse) throw new Error('plein'); }, signaler);
  await sauver();
  casse = false;
  await sauver();
  expect(signaler.mock.calls).toEqual([[false], [true]]);
});
