/** Banc d'essai : convertit un fichier et affiche le coloriage vierge puis colorié. */
import { ecart2000, rgbVersLab } from '../src/conversion/couleur';
import type { Coloriage, Etape, Options } from '../src/conversion/types';
import { dessiner } from '../src/rendu';

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

async function essayer(fichier: Blob, options: Options) {
  const ouvrier = new Worker(new URL('../src/conversion/ouvrier.ts', import.meta.url), { type: 'module' });
  // Plus longue pause de l'écran pendant le calcul : doit rester imperceptible.
  let derniere = performance.now(), pause = 0, actif = true;
  const battre = () => { const t = performance.now(); pause = Math.max(pause, t - derniere); derniere = t; if (actif) setTimeout(battre, 0); };
  battre();
  const r = await new Promise<{ coloriage: Coloriage; etapes: Etape[]; ms: number }>((ok, ko) => {
    ouvrier.onmessage = (e) => (e.data.type === 'fini' ? ok(e.data) : e.data.type === 'erreur' ? ko(new Error(e.data.message)) : 0);
    ouvrier.onerror = (e) => ko(new Error(e.message));
    ouvrier.postMessage({ fichier, options });
  });
  actif = false;
  ouvrier.terminate();
  const c = r.coloriage;
  const e = 2;
  for (const [id, remplies] of [['vierge', new Set<number>()], ['colorie', 'toutes']] as const) {
    const toile = el<HTMLCanvasElement>(id);
    toile.width = c.largeur * e; toile.height = c.hauteur * e;
    dessiner(toile.getContext('2d')!, c, e, remplies as Set<number> | 'toutes');
  }
  const labs = c.palette.map((p) => rgbVersLab(...p));
  let ecartMin = Infinity;
  labs.forEach((p, i) => labs.slice(i + 1).forEach((q) => { ecartMin = Math.min(ecartMin, ecart2000(p, q)); }));
  const bilan = {
    largeur: c.largeur, hauteur: c.hauteur, reglage: c.reglage, pixelArt: c.pixelArt, visages: c.visages,
    zones: c.zones.length, couleurs: c.palette.length, rayonMin: Math.min(...c.zones.map((z) => z.rayon)),
    ecartMin, traits: c.traits.length, ms: Math.round(r.ms), pause: Math.round(pause), palette: c.palette,
    etapes: r.etapes.map((s) => `${s.nom} ${Math.round(s.ms)}`).join(', '),
  };
  el('info').textContent = `${bilan.zones} zones, ${bilan.couleurs} couleurs, ${bilan.ms} ms, réglage ${bilan.reglage}`;
  return bilan;
}
Object.assign(window, { essayer });

const lancer = () => {
  const f = el<HTMLInputElement>('f').files?.[0];
  if (f) void essayer(f, { niveau: el<HTMLSelectElement>('niveau').value, reglage: el<HTMLSelectElement>('reglage').value } as Options);
};
for (const id of ['f', 'niveau', 'reglage']) el(id).addEventListener('change', lancer);
