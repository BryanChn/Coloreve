/** L'écran affiché suit l'adresse (#importer, #c-xxxx) : le bouton retour d'Android marche comme prévu. */
import { useSyncExternalStore } from 'react';

const lire = () => location.hash.slice(1);
let pas = 0;

export const useRoute = () => useSyncExternalStore((f) => {
  addEventListener('hashchange', f);
  return () => removeEventListener('hashchange', f);
}, lire);

export function aller(route: string, remplacer = false) {
  if (remplacer) location.replace('#' + route);
  else { pas++; location.hash = route; }
}
export function retour() {
  if (pas > 0) { pas--; history.back(); } else location.replace('#');
}
