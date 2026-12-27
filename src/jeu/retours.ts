/** Ce que la main et l'oreille reçoivent : petites vibrations et petits sons. Tout est fabriqué ici, aucun fichier audio. */
import { useSyncExternalStore } from 'react';

const CLE = 'coloreve.son';
const abonnes = new Set<() => void>();
let son = true;
try { son = localStorage.getItem(CLE) !== 'non'; } catch { /* stockage refusé : avec le son */ }

export const useSon = () => useSyncExternalStore((f) => { abonnes.add(f); return () => { abonnes.delete(f); }; }, () => son);
export function changerSon(oui: boolean) {
  son = oui;
  try { localStorage.setItem(CLE, oui ? 'oui' : 'non'); } catch { /* le choix ne sera pas retenu */ }
  abonnes.forEach((f) => f());
  if (oui) retours.choix();
}

const vibrer = (motif: number | number[]) => { try { navigator.vibrate?.(motif); } catch { /* le téléphone ne sait pas */ } };

let audio: AudioContext | null = null;
/** Les navigateurs n'autorisent le son qu'à partir d'un geste : à appeler dès que le doigt touche l'écran. */
export function reveiller() {
  if (!son) return;
  try {
    audio ??= new AudioContext();
    if (audio.state !== 'running') void audio.resume().catch(() => {});
  } catch { /* pas de son ici : on joue en silence */ }
}

/** Une note ronde. `glisse` > 1 : elle part plus haut et retombe, comme une goutte. */
function note(f: number, o: { duree?: number; volume?: number; dans?: number; glisse?: number; forme?: OscillatorType } = {}) {
  if (!son || audio?.state !== 'running') return;
  const { duree = 0.09, volume = 0.1, dans = 0, glisse = 1, forme = 'sine' } = o;
  const t = audio.currentTime + dans, source = audio.createOscillator(), gain = audio.createGain();
  source.type = forme;
  source.frequency.setValueAtTime(f * glisse, t);
  source.frequency.exponentialRampToValueAtTime(f, t + duree * 0.5);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  source.connect(gain).connect(audio.destination);
  source.start(t);
  source.stop(t + duree + 0.02);
}

/** Gamme pentatonique : quel que soit l'enchaînement, rien ne sonne faux. */
const GAMME = [0, 2, 4, 7, 9];
/** Fréquence du degré `n` de la gamme, à partir de `base`. */
export const degre = (n: number, base = 294) => base * 2 ** (Math.floor(n / 5) + GAMME[((n % 5) + 5) % 5] / 12);
/** Plus le dessin avance, plus le son monte : deux octaves au plus, quel que soit le nombre de couleurs. */
export const hauteur = (finies: number, couleurs: number) => Math.round(finies * Math.min(1, 10 / Math.max(1, couleurs)));

export const retours = {
  zone(finies: number, couleurs: number) {
    vibrer(12);
    note(degre(hauteur(finies, couleurs)) * (1 + Math.random() * 0.03), { glisse: 1.7, volume: 0.13 });
  },
  couleur(finies: number, couleurs: number) {
    vibrer([14, 45, 20, 45, 30]);
    const n = hauteur(finies, couleurs);
    [0, 2, 3, 5].forEach((k, i) => note(degre(n + k), { dans: i * 0.075, duree: 0.28, volume: 0.09, forme: 'triangle' }));
  },
  fin() {
    vibrer([20, 50, 20, 50, 30, 70, 70]);
    [0, 2, 3, 5, 7, 8, 10].forEach((k, i) => note(degre(k), { dans: i * 0.09, duree: 0.5, volume: 0.09, forme: 'triangle' }));
  },
  choix() { vibrer(8); note(degre(3), { duree: 0.06, volume: 0.06, glisse: 1.25 }); },
  /** Pas une punition : deux tapes légères, un son sourd. */
  refus() { vibrer([6, 45, 6]); note(170, { duree: 0.09, volume: 0.07 }); },
  indice() { vibrer(10); note(degre(5), { duree: 0.16, volume: 0.05 }); note(degre(7), { dans: 0.08, duree: 0.2, volume: 0.05 }); },
};
