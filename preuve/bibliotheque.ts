/** Atelier : fabrique un dessin de la bibliothèque et le rend tel que le jeu l'affiche. */
import '@fontsource-variable/figtree';
import { fabriquer } from '../src/bibliotheque/fabriquer';
import { modeles } from '../src/bibliotheque/dessins';
import { ecart2000, rgbVersLab } from '../src/conversion/couleur';
import { lireCouleurs, Peinture } from '../src/jeu/peinture';

const atelier = {
  noms: Object.keys(modeles),
  rendre(id: string, cote: number, etat: 'colorie' | 'vierge', type = 'image/png', qualite = 0.8) {
    const c = fabriquer(modeles[id]), p = new Peinture(c), t = lireCouleurs();
    const toile = p.image(cote, t, () => etat === 'colorie');
    if (etat === 'vierge') p.chiffres(toile.getContext('2d')!, t, cote / c.hauteur);
    return toile.toDataURL(type, qualite);
  },
  bilan(id: string) {
    const debut = performance.now(), c = fabriquer(modeles[id]), ms = Math.round(performance.now() - debut);
    const lab = c.palette.map((p) => rgbVersLab(...p));
    const proches: string[] = [];
    lab.forEach((a, i) => lab.forEach((b, j) => { const e = ecart2000(a, b); if (j > i && e < 7) proches.push(`${c.noms![i]}/${c.noms![j]} ${e.toFixed(1)}`); }));
    const parCouleur = c.noms!.map((n, i) => `${n} ${c.zones.filter((z) => z.couleur === i).length}`);
    const absentes = Object.keys(modeles[id].couleurs).filter((n) => !c.noms!.includes(n));
    return { zones: c.zones.length, couleurs: c.palette.length, ms, petites: c.zones.filter((z) => z.rayon < 7).length, proches, absentes, parCouleur: parCouleur.join(', ') };
  },
};
export type Atelier = typeof atelier;
(window as any).atelier = atelier;
