/** Installation sur l'écran d'accueil et fonctionnement hors ligne. */
import { useSyncExternalStore } from 'react';

interface Invitation extends Event { prompt(): Promise<unknown> }

let invitation: Invitation | null = null;
const abonnes = new Set<() => void>();
const prevenir = () => abonnes.forEach((f) => f());
const CLE = 'coloreve.plus-tard';
let plusTard = false;
try { plusTard = localStorage.getItem(CLE) === '1'; } catch { /* on proposera de nouveau */ }

const installee = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
const dansUnCadre = self !== top;
const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** 'bouton' : le navigateur sait installer. 'iphone' : il faut passer par le menu de partage. */
const etat = () => (installee || dansUnCadre || plusTard ? null : invitation ? 'bouton' : iphone ? 'iphone' : null);
export const useInstallation = () => useSyncExternalStore((f) => { abonnes.add(f); return () => { abonnes.delete(f); }; }, etat);

export function installer() {
  const i = invitation;
  invitation = null;
  void i?.prompt().catch(() => {});
  prevenir();
}
export function remettreAPlusTard() {
  plusTard = true;
  try { localStorage.setItem(CLE, '1'); } catch { /* tant pis */ }
  prevenir();
}

export function preparer() {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invitation = e as Invitation; prevenir(); });
  addEventListener('appinstalled', () => { invitation = null; prevenir(); });
  if (!import.meta.env.PROD || dansUnCadre || !('serviceWorker' in navigator)) return;
  void navigator.serviceWorker.register('./sw.js').then(suivre).catch(() => { /* le jeu marche, mais seulement en ligne */ });
}

// --- Mises à jour ---

let attente: ServiceWorker | null = null;
/** Une nouvelle version est téléchargée et n'attend plus qu'un accord. */
export const useNouveaute = () => useSyncExternalStore((f) => { abonnes.add(f); return () => { abonnes.delete(f); }; }, () => !!attente);

export function mettreAJour() {
  if (!attente) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  attente.postMessage('prendre-la-suite');
}

/**
 * Un téléphone garde souvent le jeu ouvert des jours entiers, sans jamais le relancer. On cherche donc aussi une
 * nouvelle version à chaque retour dans le jeu, et on la propose sur l'accueil au lieu d'attendre un vrai redémarrage.
 */
function suivre(r: ServiceWorkerRegistration) {
  let touche = false;
  addEventListener('pointerdown', () => { touche = true; }, { once: true, capture: true });
  const prete = () => {
    // Sans version précédente, c'est la première installation : rien à annoncer.
    if (!r.waiting || !navigator.serviceWorker.controller) return;
    attente = r.waiting;
    // Personne n'a encore rien touché : on la prend sans rien demander.
    if (!touche) mettreAJour(); else prevenir();
  };
  const guetter = (sw: ServiceWorker | null) => sw?.addEventListener('statechange', () => { if (sw.state === 'installed') prete(); });
  prete();
  guetter(r.installing);
  r.addEventListener('updatefound', () => guetter(r.installing));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void r.update().catch(() => { /* pas d'internet : une prochaine fois */ });
  });
}
