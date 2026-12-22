/** Chaîne complète : une image entre, un coloriage jouable sort. */
import { analyser, estDessin } from './analyse';
import { ecart2000, labVersRgb, versLab } from './couleur';
import { isoContours, tracerContours } from './contours';
import { equilibrerLumiere, extremum, flouBoite, lisser, redimensionner } from './image';
import { choisirPalette, plusProche, type Lab } from './palette';
import { couper, decouper } from './segmentation';
import { detecterTraits, type Traits } from './traits';
import type { Coloriage, Etape, ImageRGBA, Niveau, Options } from './types';
import { absorberPetites, arrondir, centres, composantes, reunirMemeCouleur, sauverDetails, type Decoupe } from './zones';
import { chercherVisages, type Visage } from './visages';

export interface ReglageNiveau {
  couleurs: number;
  zones: number;
  /** Rayon minimal d'une zone, pour une image de travail de 1024 pixels de long. */
  rayonMin: number;
  /** Écart CIEDE2000 minimal entre deux couleurs de la palette. */
  ecartMin: number;
}

export const NIVEAUX: Record<Niveau, ReglageNiveau> = {
  doux: { couleurs: 12, zones: 150, rayonMin: 5.5, ecartMin: 9 },
  normal: { couleurs: 20, zones: 350, rayonMin: 4.2, ecartMin: 7 },
  detaille: { couleurs: 32, zones: 700, rayonMin: 3.4, ecartMin: 5.5 },
};

/** Plus grand côté de l'image de travail. */
export const COTE = 1024;

export interface Suivi {
  /** Appelé à chaque étape, avec l'avancement de 0 à 1. */
  avancement?: (part: number, nom: string) => void;
  etapes?: Etape[];
}

export function convertir(source: ImageRGBA, options: Options, suivi: Suivi = {}, modeleVisages?: ArrayBuffer): Coloriage {
  const niveau = NIVEAUX[options.niveau];
  let t0 = performance.now();
  const etape = (part: number, nom: string) => {
    const t = performance.now();
    suivi.etapes?.push({ nom, ms: t - t0 });
    t0 = t;
    suivi.avancement?.(part, nom);
  };

  // 1. Taille de travail et nature de l'image.
  const analyse = analyser(source);
  const pixelArt = options.reglage !== 'photo' && analyse.bloc > 0;
  const echelle = COTE / Math.max(source.largeur, source.hauteur);
  const w = Math.max(1, Math.round(source.largeur * echelle)), h = Math.max(1, Math.round(source.hauteur * echelle));
  const img = pixelArt ? agrandirNet(source, w, h) : redimensionner(source, w, h);
  const n = w * h;
  let lab = versLab(img.pixels, n);
  let visages: Visage[] = [];
  if (modeleVisages && !pixelArt) {
    const gris = new Uint8Array(n);
    for (let i = 0; i < n; i++) gris[i] = Math.round((2 * img.pixels[4 * i] + 7 * img.pixels[4 * i + 1] + img.pixels[4 * i + 2]) / 10);
    visages = chercherVisages(modeleVisages, gris, w, h);
  }
  let traits: Traits | null = null;
  let dessin = pixelArt || options.reglage === 'dessin';
  if (!pixelArt && options.reglage !== 'photo') {
    traits = detecterTraits(lab, w, h);
    if (options.reglage === 'auto') dessin = estDessin(analyse, traits);
  }
  if (!dessin || (traits && traits.part < 0.002)) traits = null;
  etape(0.1, 'préparation');

  // 2. Lissage : léger pour un dessin ; plus fort pour une photo, après réglage de la lumière.
  if (dessin) {
    if (!pixelArt) lab = lisser(lab, w, h, 2, 6);
  } else {
    equilibrerLumiere(lab, n);
    const surVisage = new Uint8Array(n);
    parcourir(visages, w, h, (i) => { surVisage[i] = 1; });
    const fin = visages.length ? lisser(lab, w, h, 2, 6, surVisage) : null;
    lab = lisser(lisser(lab, w, h, 4, 9), w, h, 4, 7);
    // Sur un visage, un lissage fort effacerait le regard et le sourire.
    if (fin) parcourir(visages, w, h, (i, k) => {
      for (let c = 0; c < 3; c++) lab[c * n + i] += (fin[c * n + i] - lab[c * n + i]) * k;
    });
  }
  etape(0.35, 'lissage');

  // 3. Découpage en régions.
  // On élargit les traits : leur bord flou, mi-encre mi-couleur, ne doit pas créer de zones parasites.
  const masque = traits ? epaissir(traits.masque, w, h, 2) : null;
  const poids = importance(lab, w, h, dessin ? 14 : 5);
  const rayonMin = new Float32Array(n).fill(niveau.rayonMin);
  /** Sur un tout petit visage, un œil agrandi deviendrait une tache : on n'y touche pas. */
  const sansAgrandir = new Uint8Array(n);
  parcourir(visages, w, h, (i, k, v) => {
    if (v.taille < 100) sansAgrandir[i] = 1;
    poids[i] += (5 - poids[i]) * k;
    rayonMin[i] = niveau.rayonMin * (1 - 0.35 * k);
  });
  const regions = decouper(lab, w, h, { seuil: dessin ? 2 : 2.5, importance: poids, traits: masque });
  etape(0.6, 'découpage');

  // 4. Couleurs et nettoyage. On ajuste la finesse jusqu'à approcher le nombre de zones voulu.
  let cible = Math.round(niveau.zones * 1.6);
  let meilleur: { d: Decoupe; palette: Lab[]; ecart: number } | null = null;
  for (let essai = 0; essai < 3; essai++) {
    const c = couper(regions, cible);
    const accent = pixelArt ? undefined : sauverDetails(c.carte, c.lab, c.aires, w, h, rayonMin, poids, sansAgrandir, Math.round(niveau.zones * 0.1));
    const palette = choisirPalette(c.lab, c.aires, niveau.couleurs, niveau.ecartMin, accent);
    let d: Decoupe = { carte: c.carte, couleur: c.lab.map((v) => plusProche(palette, v)) };
    d = reunirMemeCouleur(d, w, h, masque);
    if (!pixelArt) d.carte = arrondir(d.carte, w, h, dessin ? 2 : 3, dessin ? 1 : 3);
    d = absorberPetites(d, palette, w, h, rayonMin, masque);
    const nombre = d.couleur.length;
    const ecart = Math.abs(Math.log(nombre / niveau.zones));
    if (!meilleur || ecart < meilleur.ecart) meilleur = { d, palette, ecart };
    if (ecart < 0.15 || (nombre < niveau.zones && cible >= regions.nombre)) break;
    cible = Math.round(Math.min(regions.nombre, cible * Math.min(3, Math.max(0.3, niveau.zones / nombre)) ** 1.2));
  }
  etape(0.85, 'couleurs et nettoyage');

  // 5. Contours, chiffres, palette finale.
  const d = composantes(meilleur!.d, w, h);
  const { palette, couleur } = couleursFinales(d, meilleur!.palette, lab, n, masque, niveau.ecartMin);
  const nombre = couleur.length;
  const { boucles, frontieres } = tracerContours(d.carte, nombre, w, h, !pixelArt);
  const pos = centres(d.carte, nombre, w, h);
  const res: Coloriage = {
    largeur: w, hauteur: h, visages: visages.length,
    plusGrandVisage: Math.max(0, ...visages.map((v) => v.taille)), reglage: dessin ? 'dessin' : 'photo', pixelArt, palette,
    zones: couleur.map((c, i) => ({ couleur: c, aire: d.aire[i], x: pos[i].x, y: pos[i].y, rayon: pos[i].rayon, boucles: boucles[i] })),
    carte: Uint16Array.from(d.carte),
    frontieres,
    traits: traits ? isoContours(traits.encre, w, h) : [],
  };
  etape(1, 'contours');
  return res;
}

function agrandirNet(src: ImageRGBA, w: number, h: number): ImageRGBA {
  const pixels = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const j = (Math.floor(((y + 0.5) * src.hauteur) / h) * src.largeur + Math.floor(((x + 0.5) * src.largeur) / w)) * 4;
    const i = (y * w + x) * 4, a = src.pixels[j + 3] / 255;
    for (let k = 0; k < 3; k++) pixels[i + k] = src.pixels[j + k] * a + 255 * (1 - a);
    pixels[i + 3] = 255;
  }
  return { largeur: w, hauteur: h, pixels };
}

/**
 * Une texture qui se répète (feuillage, gravier, grillage) est pleine de petits contrastes sans
 * intérêt. Plus un endroit est agité sur une large étendue, moins ses détails comptent.
 */
function importance(lab: Float32Array, w: number, h: number, tolerance: number): Float32Array {
  const n = w * h;
  const g = new Float32Array(n);
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const i = y * w + x;
    let s = 0;
    for (let c = 0; c < 3; c++) {
      const o = c * n + i;
      s += Math.abs(lab[o] - lab[o + 1]) + Math.abs(lab[o] - lab[o + w]);
    }
    g[i] = Math.min(s, 30);
  }
  const r = Math.round(Math.max(w, h) / 32);
  const agitation = flouBoite(flouBoite(g, w, h, r), w, h, r);
  for (let i = 0; i < n; i++) {
    // Le sujet est souvent vers le milieu : les coins pèsent un peu moins.
    const dx = (i % w) / w - 0.5, dy = ((i / w) | 0) / h - 0.5;
    agitation[i] = (1.25 - 1.4 * (dx * dx + dy * dy)) / (1 + (agitation[i] / tolerance) ** 2);
  }
  return agitation;
}

function epaissir(masque: Uint8Array, w: number, h: number, r: number): Uint8Array {
  const large = extremum(Float32Array.from(masque), w, h, r, 1);
  return Uint8Array.from(large);
}

/** Visite les pixels des visages, avec une force de 1 au centre qui s'éteint vers les cheveux. */
function parcourir(visages: Visage[], w: number, h: number, f: (i: number, force: number, v: Visage) => void) {
  const force = new Map<number, [number, Visage]>();
  for (const v of visages) {
    const R = v.taille * 0.75;
    for (let y = Math.max(0, Math.floor(v.y - R)); y < Math.min(h, v.y + R); y++) {
      for (let x = Math.max(0, Math.floor(v.x - R)); x < Math.min(w, v.x + R); x++) {
        const k = v.confiance * Math.min(1, 3 * (1 - Math.hypot(x - v.x, y - v.y) / R));
        const i = y * w + x;
        if (k > (force.get(i)?.[0] ?? 0)) force.set(i, [k, v]);
      }
    }
  }
  force.forEach(([k, v], i) => f(i, k, v));
}

/** Recale chaque couleur sur les pixels qu'elle couvre vraiment, retire les inutilisées, trie. */
function couleursFinales(d: Decoupe, palette: Lab[], lab: Float32Array, n: number, traits: Uint8Array | null, ecartMin: number) {
  const s = palette.map(() => [0, 0, 0, 0]);
  const utilisee = new Set(d.couleur);
  for (let i = 0; i < n; i++) {
    if (traits && traits[i]) continue;
    const c = s[d.couleur[d.carte[i]]];
    c[0] += lab[i]; c[1] += lab[n + i]; c[2] += lab[2 * n + i]; c[3]++;
  }
  const fin = palette.map((p) => p);
  for (const k of utilisee) {
    if (!s[k][3]) continue;
    const juste: Lab = [s[k][0] / s[k][3], s[k][1] / s[k][3], s[k][2] / s[k][3]];
    // Le recalage ne doit pas rapprocher deux couleurs au point de les confondre.
    if (fin.every((q, j) => j === k || !utilisee.has(j) || ecart2000(q, juste) >= ecartMin)) fin[k] = juste;
  }
  const ordre = [...utilisee].sort((p, q) => fin[q][0] - fin[p][0]);
  const rang = new Map(ordre.map((k, i) => [k, i]));
  return { palette: ordre.map((k) => labVersRgb(...fin[k])), couleur: d.couleur.map((k) => rang.get(k)!) };
}
