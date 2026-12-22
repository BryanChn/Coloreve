/** Nuit ou jour : la même pièce, éclairée autrement. La nuit est le mode par défaut. */
import { useSyncExternalStore } from 'react';

export type Piece = 'nuit' | 'jour';
const CLE = 'coloreve.piece';
const abonnes = new Set<() => void>();
let piece: Piece = 'nuit';
try { if (localStorage.getItem(CLE) === 'jour') piece = 'jour'; } catch { /* stockage refusé : la nuit */ }

export function appliquerPiece() {
  document.documentElement.dataset.piece = piece;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', piece === 'nuit' ? '#2b1a29' : '#ecd6d8');
}
export function changerPiece() {
  piece = piece === 'nuit' ? 'jour' : 'nuit';
  try { localStorage.setItem(CLE, piece); } catch { /* le choix ne sera pas retenu */ }
  appliquerPiece();
  abonnes.forEach((f) => f());
}
export const usePiece = () => useSyncExternalStore((f) => { abonnes.add(f); return () => { abonnes.delete(f); }; }, () => piece);
