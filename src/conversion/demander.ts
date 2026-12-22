/** Demande une conversion au worker. Annuler arrête vraiment le calcul. */
import type { Cadre, Options, Resultat } from './types';

export function demander(fichier: Blob, options: Options, cadre: Cadre, avancement: (part: number) => void) {
  const ouvrier = new Worker(new URL('./ouvrier.ts', import.meta.url), { type: 'module' });
  const resultat = new Promise<Resultat>((ok, ko) => {
    ouvrier.onmessage = ({ data }) => {
      if (data.type === 'avancement') return avancement(data.part);
      ouvrier.terminate();
      if (data.type === 'fini') ok(data); else ko(new Error(data.message));
    };
    ouvrier.onerror = (e) => { ouvrier.terminate(); ko(new Error(e.message || 'Worker indisponible')); };
  });
  ouvrier.postMessage({ fichier, options, cadre });
  return { resultat, annuler: () => ouvrier.terminate() };
}
