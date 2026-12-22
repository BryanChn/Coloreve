/** Comment une zone se dessine : papier, contour, aquarelle sèche. Sert au jeu, aux vignettes et à l'export. */
import type { Coloriage } from '../conversion/types';

export interface Couleurs {
  papier: string; active: string; contour: string; contourActif: string;
  chiffre: string; chiffreActif: string; indice: string; encre: string;
}

/** Lit la palette de la charte dans la feuille de style : une seule source pour l'interface et le dessin. */
export function lireCouleurs(): Couleurs {
  const s = getComputedStyle(document.documentElement), v = (n: string) => s.getPropertyValue(n).trim();
  return {
    papier: v('--papier'), active: v('--active'), contour: v('--contour'), contourActif: v('--contour-actif'),
    chiffre: v('--chiffre'), chiffreActif: v('--chiffre-actif'), indice: v('--indice'), encre: v('--encre'),
  };
}

export type RVB = [number, number, number];
export const css = (c: RVB) => `rgb(${c.join(',')})`;
/** Vers le noir si k < 0, vers le blanc si k > 0. */
export const nuancer = (c: RVB, k: number): RVB => c.map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)) as RVB;
export const luminance = (c: RVB) => (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;

export interface Boite { x0: number; y0: number; x1: number; y1: number }

/** Largeur du dépôt de pigment au bord d'une zone sèche, en pixels du dessin. */
const BORD = 4;

export class Peinture {
  readonly chemins: Path2D[];
  readonly boites: Boite[];
  readonly voisines: number[][];
  private traits: Path2D | null;

  constructor(readonly c: Coloriage) {
    this.chemins = c.zones.map((z) => tracer(z.boucles));
    this.boites = c.zones.map((z) => {
      const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      for (const p of z.boucles) for (let i = 0; i < p.length; i += 2) {
        b.x0 = Math.min(b.x0, p[i]); b.x1 = Math.max(b.x1, p[i]);
        b.y0 = Math.min(b.y0, p[i + 1]); b.y1 = Math.max(b.y1, p[i + 1]);
      }
      return b;
    });
    this.voisines = trouverVoisines(c);
    this.traits = c.traits.length ? tracer(c.traits) : null;
  }

  get aDesTraits() { return !!this.traits; }

  /** Zone remplie et sèche : bord un peu plus foncé, centre un peu plus clair. */
  couleur(g: CanvasRenderingContext2D, i: number, echelle: number) {
    const z = this.c.zones[i], teinte = this.c.palette[z.couleur], chemin = this.chemins[i];
    g.fillStyle = g.strokeStyle = css(teinte);
    g.fill(chemin, 'evenodd');
    // Un liseré de la même couleur cache la fine ligne claire entre deux voisines.
    g.lineWidth = 0.8;
    g.stroke(chemin);
    // Sur une zone minuscule l'effet ne se verrait pas : autant ne pas le payer.
    if (z.rayon * echelle < 7) return;
    g.save();
    g.clip(chemin, 'evenodd');
    const lueur = g.createRadialGradient(z.x, z.y, 0, z.x, z.y, z.rayon * 1.8);
    lueur.addColorStop(0, 'rgba(255,250,235,.12)');
    lueur.addColorStop(1, 'rgba(255,250,235,0)');
    g.fillStyle = lueur;
    g.fillRect(z.x - z.rayon * 2, z.y - z.rayon * 2, z.rayon * 4, z.rayon * 4);
    g.strokeStyle = css(nuancer(teinte, -0.4));
    g.globalAlpha = 0.08;
    // Quatre passages de plus en plus fins : le pigment se densifie vers le bord sans marche visible.
    const large = Math.min(BORD, z.rayon * 0.5) * 2;
    for (const k of [1, 0.7, 0.45, 0.2]) { g.lineWidth = large * k; g.stroke(chemin); }
    g.restore();
  }

  /** Zone encore vide, posée sur le papier. `echelle` = pixels d'écran par pixel de dessin. */
  vide(g: CanvasRenderingContext2D, i: number, active: boolean, t: Couleurs, echelle: number) {
    if (active) { g.fillStyle = t.active; g.fill(this.chemins[i], 'evenodd'); }
    g.strokeStyle = active ? t.contourActif : t.contour;
    g.lineWidth = (active ? 1.5 : 0.9) / echelle;
    g.stroke(this.chemins[i]);
  }

  /** Tout le dessin, sans les chiffres ni les traits. `visible` évite de peindre hors de l'écran. */
  scene(g: CanvasRenderingContext2D, t: Couleurs, echelle: number, pleine: (i: number) => boolean, active = -1, visible?: Boite) {
    g.fillStyle = t.papier;
    g.fillRect(0, 0, this.c.largeur, this.c.hauteur);
    g.lineJoin = 'round';
    const vues: number[] = [];
    this.boites.forEach((b, i) => {
      if (!visible || (b.x0 <= visible.x1 && b.x1 >= visible.x0 && b.y0 <= visible.y1 && b.y1 >= visible.y0)) vues.push(i);
    });
    // Les contours passent après la couleur, et la couleur active en dernier : rien ne les recouvre.
    for (const i of vues) if (pleine(i)) this.couleur(g, i, echelle);
    const estActive = (i: number) => this.c.zones[i].couleur === active;
    for (const i of vues) if (!pleine(i) && !estActive(i)) this.vide(g, i, false, t, echelle);
    for (const i of vues) if (!pleine(i) && estActive(i)) this.vide(g, i, true, t, echelle);
  }

  encre(g: CanvasRenderingContext2D, t: Couleurs) {
    if (this.traits) { g.fillStyle = t.encre; g.fill(this.traits, 'nonzero'); }
  }

  /** Image entière dans un nouveau canvas, `cote` pixels sur son plus grand côté. `echelleTraits` : taille à laquelle on la verra. */
  image(cote: number, t: Couleurs, pleine: (i: number) => boolean, echelleTraits?: number): HTMLCanvasElement {
    const { largeur: w, hauteur: h } = this.c, e = cote / Math.max(w, h);
    const toile = document.createElement('canvas');
    toile.width = Math.max(1, Math.round(w * e)); toile.height = Math.max(1, Math.round(h * e));
    const g = toile.getContext('2d')!;
    g.scale(toile.width / w, toile.height / h);
    this.scene(g, t, echelleTraits ?? e, pleine);
    this.encre(g, t);
    return toile;
  }

  /** Chiffres d'un dessin vierge, pour l'aperçu. */
  chiffres(g: CanvasRenderingContext2D, t: Couleurs, echelle: number) {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = t.chiffre;
    for (const z of this.c.zones) {
      const px = Math.min(15, z.rayon * echelle * (z.couleur > 8 ? 0.95 : 1.2));
      if (px < 6) continue;
      g.font = `500 ${px / echelle}px ${POLICE}`;
      g.fillText(String(z.couleur + 1), z.x, z.y);
    }
  }
}

export const POLICE = '"Figtree Variable", system-ui, sans-serif';

export const enBlob = (toile: HTMLCanvasElement, qualite = 0.92) => new Promise<Blob>((ok, ko) =>
  toile.toBlob((b) => (b ? ok(b) : ko(new Error('image vide'))), 'image/jpeg', qualite));

function tracer(boucles: Float32Array[]): Path2D {
  const p = new Path2D();
  for (const b of boucles) {
    p.moveTo(b[0], b[1]);
    for (let i = 2; i < b.length; i += 2) p.lineTo(b[i], b[i + 1]);
    p.closePath();
  }
  return p;
}

export function trouverVoisines(c: Coloriage): number[][] {
  const { largeur: w, hauteur: h, carte } = c;
  const s = c.zones.map(() => new Set<number>());
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, a = carte[i];
    if (x + 1 < w && carte[i + 1] !== a) { s[a].add(carte[i + 1]); s[carte[i + 1]].add(a); }
    if (y + 1 < h && carte[i + w] !== a) { s[a].add(carte[i + w]); s[carte[i + w]].add(a); }
  }
  return s.map((v) => [...v]);
}
