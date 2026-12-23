/** Repères : allumer ou non les zones de la couleur en main. Éteints par défaut, chercher fait partie du jeu. */
import { useSyncExternalStore } from 'react';

const CLE = 'coloreve.reperes';
const abonnes = new Set<() => void>();
let reperes = false;
try { reperes = localStorage.getItem(CLE) === 'oui'; } catch { /* stockage refusé : éteints */ }

export function changerReperes() {
  reperes = !reperes;
  try { localStorage.setItem(CLE, reperes ? 'oui' : 'non'); } catch { /* le choix ne sera pas retenu */ }
  abonnes.forEach((f) => f());
}
export const useReperes = () => useSyncExternalStore((f) => { abonnes.add(f); return () => { abonnes.delete(f); }; }, () => reperes);
