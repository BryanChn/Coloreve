/** Difficulté : ce que le jeu montre pendant le coloriage. On en change quand on veut, l'avancée ne bouge pas. */
import { useSyncExternalStore } from 'react';

export type Difficulte = 'facile' | 'moyen' | 'difficile';
export const MODES: Record<Difficulte, { nom: string; niveau: number; reperes: boolean; indices: boolean; texte: string }> = {
  facile: { nom: 'Facile', niveau: 1, reperes: true, indices: true, texte: "Les zones de ta couleur s'allument. Un indice t'aide si tu bloques." },
  moyen: { nom: 'Moyen', niveau: 2, reperes: false, indices: true, texte: "Rien ne s'allume, tu cherches les chiffres. Un indice t'aide si tu bloques." },
  difficile: { nom: 'Difficile', niveau: 3, reperes: false, indices: false, texte: "Rien ne s'allume et il n'y a pas d'indice. À toi de tout trouver." },
};

const CLE = 'coloreve.difficulte';
const abonnes = new Set<() => void>();
let difficulte: Difficulte = 'moyen';
try {
  const garde = localStorage.getItem(CLE);
  if (garde && Object.hasOwn(MODES, garde)) difficulte = garde as Difficulte;
  // Réglage d'avant les trois modes : zones allumées ou non.
  else if (localStorage.getItem('coloreve.reperes') === 'oui') difficulte = 'facile';
} catch { /* stockage refusé : moyen */ }

export function choisirDifficulte(d: Difficulte) {
  difficulte = d;
  try { localStorage.setItem(CLE, d); } catch { /* le choix ne sera pas retenu */ }
  abonnes.forEach((f) => f());
}
export const useDifficulte = () => useSyncExternalStore((f) => { abonnes.add(f); return () => { abonnes.delete(f); }; }, () => difficulte);
