import type { Coloriage } from '../conversion/types';

export function preparer(id: string): Promise<Coloriage> {
  const ouvrier = new Worker(new URL('./ouvrier.ts', import.meta.url), { type: 'module' });
  return new Promise<Coloriage>((ok, ko) => {
    ouvrier.onmessage = (e: MessageEvent<Coloriage>) => ok(e.data);
    ouvrier.onerror = (e) => ko(new Error(e.message || 'Worker indisponible'));
    ouvrier.postMessage(id);
  }).finally(() => ouvrier.terminate());
}
