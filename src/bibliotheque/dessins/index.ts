/** Tous les dessins, chargés seulement quand on en a besoin. Le nom du fichier est l'identifiant du dessin. */
import type { Modele, ModelePlan } from '../types';

const fichiers = import.meta.glob<Modele | ModelePlan>('./*-*.ts', { eager: true, import: 'default' });
export const modeles: Record<string, Modele | ModelePlan> = Object.fromEntries(
  Object.entries(fichiers).map(([chemin, m]) => [chemin.slice(2, -3), m]),
);
