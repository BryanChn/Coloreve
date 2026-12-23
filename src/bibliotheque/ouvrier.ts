/** Web Worker : prépare un dessin de la bibliothèque sans figer l'écran. */
import { modeles } from './dessins';
import { fabriquer } from './fabriquer';

self.onmessage = (e: MessageEvent<string>) => { self.postMessage(fabriquer(modeles[e.data])); };
