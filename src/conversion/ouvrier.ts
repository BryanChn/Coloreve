/** Web Worker : la conversion tourne à côté, l'écran reste fluide. */
import { convertir } from './convertir';
import type { Cadre, Etape, Options } from './types';
import visages from './visages.bin?inline';

// Le modèle est rangé dans le fichier du worker : certains hébergeurs refusent de servir un « .bin ».
const modele = Uint8Array.from(atob(visages.slice(visages.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer;

self.onmessage = async (e: MessageEvent<{ fichier: Blob; options: Options; cadre?: Cadre }>) => {
  try {
    const debut = performance.now();
    // Le navigateur applique ici l'orientation enregistrée par l'appareil photo.
    const bitmap = await createImageBitmap(e.data.fichier, { imageOrientation: 'from-image' });
    const { x, y, l, h } = e.data.cadre ?? { x: 0, y: 0, l: 1, h: 1 };
    const sx = Math.round(x * bitmap.width), sy = Math.round(y * bitmap.height);
    const sl = Math.max(1, Math.min(bitmap.width - sx, Math.round(l * bitmap.width)));
    const sh = Math.max(1, Math.min(bitmap.height - sy, Math.round(h * bitmap.height)));
    // Une photo de 12 mégapixels est d'abord réduite par le navigateur, bien plus rapide.
    const k = Math.min(1, 2048 / Math.max(sl, sh));
    const toile = new OffscreenCanvas(Math.max(1, Math.round(sl * k)), Math.max(1, Math.round(sh * k)));
    const ctx = toile.getContext('2d', { willReadFrequently: true })!;
    ctx.imageSmoothingQuality = 'high';
    ctx.imageSmoothingEnabled = k < 1;
    ctx.drawImage(bitmap, sx, sy, sl, sh, 0, 0, toile.width, toile.height);
    bitmap.close();
    const { data } = ctx.getImageData(0, 0, toile.width, toile.height);
    const etapes: Etape[] = [{ nom: 'ouverture', ms: performance.now() - debut }];
    const coloriage = convertir({ largeur: toile.width, hauteur: toile.height, pixels: data }, e.data.options, {
      etapes, avancement: (part, nom) => self.postMessage({ type: 'avancement', part, nom }),
    }, modele);
    // L'image recadrée est gardée avec le coloriage, pour la comparaison de la fin.
    // Le JPEG n'a pas de transparence : on met le même fond blanc que pendant la conversion.
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, toile.width, toile.height);
    const original = await toile.convertToBlob(coloriage.pixelArt ? { type: 'image/png' } : { type: 'image/jpeg', quality: 0.9 });
    self.postMessage({ type: 'fini', coloriage, original, etapes, ms: performance.now() - debut });
  } catch (erreur) {
    self.postMessage({ type: 'erreur', message: String(erreur) });
  }
};
