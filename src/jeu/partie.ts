/** Une partie : ce qui est rempli, dans quel ordre, et la couleur en main. Aucun affichage ici. */
import type { Coloriage } from '../conversion/types';

/** Cadrage gardé d'une fois sur l'autre : centre dans le dessin, et zoom (1 = dessin entier). */
export interface Cadrage { cx: number; cy: number; zoom: number }

export interface Progression {
  /** Zones remplies, dans l'ordre : l'ordre servira à rejouer le coloriage en vidéo. */
  ordre: number[];
  active: number;
  cadrage: Cadrage | null;
}

export type Effet = 'rempli' | 'couleurFinie' | 'fini' | 'rien';

export class Partie {
  readonly remplies: Uint8Array;
  readonly ordre: number[] = [];
  readonly total: number[];
  readonly faites: number[];
  active = 0;
  cadrage: Cadrage | null = null;
  /** Change à chaque modification : l'affichage s'y abonne. */
  version = 0;
  private abonnes = new Set<() => void>();

  constructor(readonly coloriage: Coloriage, depart?: Progression) {
    this.remplies = new Uint8Array(coloriage.zones.length);
    this.total = coloriage.palette.map(() => 0);
    this.faites = coloriage.palette.map(() => 0);
    for (const z of coloriage.zones) this.total[z.couleur]++;
    for (const i of depart?.ordre ?? []) if (i in this.remplies && !this.remplies[i]) this.marquer(i);
    this.active = depart && depart.active in this.total ? depart.active : 0;
    this.cadrage = depart?.cadrage ?? null;
    if (!this.finie && !this.reste(this.active)) this.active = this.suivante(this.active);
  }

  get finie() { return this.ordre.length === this.remplies.length; }
  reste(couleur: number) { return this.total[couleur] - this.faites[couleur]; }
  estCible(zone: number) { return !this.remplies[zone] && this.coloriage.zones[zone].couleur === this.active; }

  choisir(couleur: number) {
    if (couleur === this.active || !this.reste(couleur)) return;
    this.active = couleur;
    this.prevenir();
  }

  /** L'état change ici, tout de suite, sans attendre l'animation : deux appuis rapides comptent tous les deux. */
  remplir(zone: number): Effet {
    if (!this.estCible(zone)) return 'rien';
    this.marquer(zone);
    let effet: Effet = 'rempli';
    if (this.finie) effet = 'fini';
    else if (!this.reste(this.active)) { effet = 'couleurFinie'; this.active = this.suivante(this.active); }
    this.prevenir();
    return effet;
  }

  /** Zone de la couleur active la plus proche d'un point ; `sauf` évite de redonner le même indice. */
  indice(x: number, y: number, sauf = -1): number {
    let mieux = -1, distance = Infinity;
    this.coloriage.zones.forEach((z, i) => {
      if (!this.estCible(i) || (i === sauf && this.reste(this.active) > 1)) return;
      const d = Math.hypot(z.x - x, z.y - y);
      if (d < distance) { distance = d; mieux = i; }
    });
    return mieux;
  }

  progression(): Progression {
    return { ordre: [...this.ordre], active: this.active, cadrage: this.cadrage };
  }

  abonner = (f: () => void) => { this.abonnes.add(f); return () => { this.abonnes.delete(f); }; };

  private marquer(zone: number) {
    this.remplies[zone] = 1;
    this.ordre.push(zone);
    this.faites[this.coloriage.zones[zone].couleur]++;
  }
  private suivante(couleur: number) {
    const n = this.total.length;
    for (let k = 1; k <= n; k++) if (this.reste((couleur + k) % n)) return (couleur + k) % n;
    return couleur;
  }
  private prevenir() { this.version++; this.abonnes.forEach((f) => f()); }
}
