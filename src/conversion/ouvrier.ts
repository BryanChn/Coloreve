/** Web Worker : la conversion tourne à côté, l'écran reste fluide. */
import { convertir } from './convertir';
import type { Etape, Options } from './types';

// Chargé une fois. S'il manque, la conversion marche quand même, sans soin particulier des visages.
const modele = fetch(`${import.meta.env.BASE_URL}visages.bin`).then((r) => (r.ok ? r.arrayBuffer() : undefined)).catch(() => undefined);

self.onmessage = async (e: MessageEvent<{ fichier: Blob; options: Options }>) => {
  try {
    const debut = performance.now();
    // Le navigateur applique ici l'orientation enregistrée par l'appareil photo.
    const bitmap = await createImageBitmap(e.data.fichier, { imageOrientation: 'from-image' });
    // Une photo de 12 mégapixels est d'abord réduite par le navigateur, bien plus rapide.
    const k = Math.min(1, 2048 / Math.max(bitmap.width, bitmap.height));
    const toile = new OffscreenCanvas(Math.round(bitmap.width * k), Math.round(bitmap.height * k));
    const ctx = toile.getContext('2d', { willReadFrequently: true })!;
    ctx.imageSmoothingQuality = 'high';
    ctx.imageSmoothingEnabled = k < 1;
    ctx.drawImage(bitmap, 0, 0, toile.width, toile.height);
    bitmap.close();
    const { data } = ctx.getImageData(0, 0, toile.width, toile.height);
    const etapes: Etape[] = [{ nom: 'ouverture', ms: performance.now() - debut }];
    const coloriage = convertir({ largeur: toile.width, hauteur: toile.height, pixels: data }, e.data.options, {
      etapes, avancement: (part, nom) => self.postMessage({ type: 'avancement', part, nom }),
    }, await modele);
    self.postMessage({ type: 'fini', coloriage, etapes, ms: performance.now() - debut });
  } catch (erreur) {
    self.postMessage({ type: 'erreur', message: String(erreur) });
  }
};
