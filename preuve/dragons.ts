/** Découpe une image de dragon en zones et la plie en texte pour la bibliothèque. */
import { fabriquer } from '../src/bibliotheque/fabriquer';
import { plier, TEINTES } from '../src/bibliotheque/plan';
import { ecart2000, labVersRgb, rgbVersLab, versLab } from '../src/conversion/couleur';
import { lisser } from '../src/conversion/image';
import { choisirPalette, plusProche, type Lab } from '../src/conversion/palette';
import { couper, decouper, racine } from '../src/conversion/segmentation';
import { arrondir, composantes, voisinage } from '../src/conversion/zones';

/** Petits noms possibles ; chaque couleur prend le plus proche encore libre. */
const NOMS: Record<string, string> = {
  Neige: '#f7fafb', Nacre: '#f3ead8', Ivoire: '#e9d9b4', Glace: '#cfe6f0', Givre: '#a9cfe6', Azur: '#7fb2dc', Ciel: '#5f9fd0', Cobalt: '#3c6fb0', Saphir: '#2a4a8e', Minuit: '#16244e', Encre: '#12141f', Nuit: '#1d2136', Ardoise: '#454f66', Acier: '#6d8299', Brume: '#97a7b5', Perle: '#c0c9cf',
  Lavande: '#a9a5dd', Iris: '#7d7ccc', Indigo: '#4c4f9e', Violette: '#5c3f80', Prune: '#46264a', Aubergine: '#2c1830', Mauve: '#9a6f9c', Lilas: '#b98fc0', Rose: '#e3a0a0', Corail: '#ea7a5e', Rubis: '#c92e2c', Carmin: '#a1202a', Grenat: '#74172a', Bordeaux: '#4f1526', Brique: '#a8493a', Rouille: '#8a3d28', Terre: '#6a3b2f', Noyer: '#46292a', Chocolat: '#2f1c1f', Cannelle: '#9c6844', Cuivre: '#c17440', Ambre: '#dd8a35', Braise: '#ee6420', Flamme: '#f79a32', Or: '#f3b93f', Soleil: '#fbd95c', Citron: '#fdef9a', Miel: '#d9a55a', Sable: '#dcc391', Paille: '#efd08a', Bronze: '#8d6a3e', Olive: '#6b6b3c', Kaki: '#8f8a64', Taupe: '#7a6a66', Cendre: '#a49a94',
  Menthe: '#9fdcc4', Jade: '#3fa37f', Émeraude: '#1f8060', Sapin: '#165a4a', Bouteille: '#0f3d3a', Mousse: '#5f9a5a', Turquoise: '#54b8ae', Lagon: '#2a8f95', Pétrole: '#17606e', Abysse: '#0d3545', Écume: '#d5ece4', Algue: '#2f6e5e', Céladon: '#86b8a4', Orage: '#5a6478', Tempête: '#34405a', Fumée: '#5f4a55', Lie: '#6b3245', Pêche: '#f3bf8f', Abricot: '#efa766', Vermillon: '#dc4527', Tuile: '#c25a43', Bruyère: '#7f4f62', Raisin: '#5a2b4a', Suie: '#241a24', Basalte: '#383040',
};
const rvb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
const hex = (c: number[]) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');

const pixelsDe = async (url: string) => {
  const im = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none' }), g = new OffscreenCanvas(im.width, im.height).getContext('2d')!;
  g.drawImage(im, 0, 0);
  return g.getImageData(0, 0, im.width, im.height);
};

/** Matières faites de pièces : écaille, dos, ventre, dalle. */
const ENPIECES = new Set([0, 1, 2, 12]);

/**
 * Chaque écaille devient une zone, à sa teinte moyenne ; les plus grandes gardent leur ombre et leur reflet.
 * Le reste (ciel, voiles, cornes) est découpé d'après ses couleurs, en `libres` morceaux environ.
 */
async function decouperDragon(image: string, pieces: string, libres: number, teintes: number) {
  const im = await pixelsDe(image), pc = (await pixelsDe(pieces)).data, w = im.width, h = im.height, n = w * h;
  const brut = versLab(im.data, n), lab = lisser(brut, w, h, 2, 6), moyenne = (d: { carte: Int32Array; aire: number[] }) => {
    const s = d.aire.map(() => [0, 0, 0] as Lab);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) s[d.carte[i]][k] += lab[k * n + i] / d.aire[d.carte[i]];
    return s;
  };
  const numeroter = (cle: (i: number) => number) => { const m = new Map<number, number>(), carte = new Int32Array(n); for (let i = 0; i < n; i++) { const c = cle(i); let v = m.get(c); if (v === undefined) m.set(c, (v = m.size)); carte[i] = v; } return composantes({ carte, couleur: Array.from({ length: m.size }, (_, k) => k) }, w, h); };
  // 1. Écailles d'un côté, matières lisses de l'autre
  const fin = couper(decouper(lab, w, h, { seuil: 2, importance: new Float32Array(n).fill(1), traits: null }), libres);
  const a = numeroter((i) => { const m = pc[4 * i] - 1, id = (m + 1) * 65536 + pc[4 * i + 1] * 256 + pc[4 * i + 2]; return ENPIECES.has(m) ? id : 1e8 + (m === 4 ? id : m + 1) * 1e4 + fin.carte[i]; });
  // 2. Ombre et reflet des grandes écailles
  const ma = moyenne(a), b = numeroter((i) => { const p = a.carte[i], m = pc[4 * i] - 1, e = lab[i] - ma[p][0]; return p * 3 + (ENPIECES.has(m) && a.aire[p] > 420 ? (e < -7 ? 1 : e > 9 ? 2 : 0) : 0); });
  const mb = moyenne(b), accent = Float32Array.from(b.aire, () => 1);
  for (let i = 0; i < n; i++) if (pc[4 * i] === 7) accent[b.carte[i]] = 9;
  // Deux écailles voisines n'ont jamais tout à fait la même teinte : on accentue un peu leurs écarts.
  const peau = new Uint8Array(b.aire.length), mere = new Int32Array(b.aire.length);
  for (let i = 0; i < n; i++) { const z = b.carte[i], m = pc[4 * i] - 1; mere[z] = a.carte[i]; if (ENPIECES.has(m) && !peau[z]) { peau[z] = 1; mb[z][0] += (pc[4 * i + 1] / 255 - 0.5) * 15; } }
  const palette = choisirPalette(mb, b.aire, teintes, 7.4, accent), couleur = mb.map((v) => plusProche(palette, v));
  const carte = arrondir(b.carte, w, h, 2, 1);
  // 3. Même teinte et même écaille, ou même teinte dans le décor : une seule zone
  const nb = couleur.length, chef = Int32Array.from({ length: nb }, (_, k) => k), autour = voisinage(carte, nb, w, h, null);
  autour.forEach((v, p) => { for (const q of v.keys()) if (couleur[p] === couleur[q] && (mere[p] === mere[q] || (!peau[p] && !peau[q]))) chef[racine(chef, p)] = racine(chef, q); });
  // 4. Deux zones voisines de même teinte portent un signe différent : elles resteront séparées au dépliage
  const amies = Array.from({ length: nb }, () => new Set<number>()), signe = new Int32Array(nb).fill(-1);
  autour.forEach((v, p) => { const P = racine(chef, p); for (const q of v.keys()) { const Q = racine(chef, q); if (P !== Q && couleur[P] === couleur[Q]) amies[P].add(Q); } });
  for (let k = 0; k < nb; k++) if (chef[k] === k) { const pris = new Set([...amies[k]].map((q) => signe[q])); let v = 0; while (pris.has(v)) v++; signe[k] = Math.min(7, v); }
  // 5. Teintes vraiment utilisées, de la plus claire à la plus sombre
  const ordre = [...new Set(Array.from(new Set(carte), (z) => couleur[z]))].sort((p, q) => palette[q][0] - palette[p][0]), rgb = ordre.map((k) => labVersRgb(...palette[k]));
  const paires = rgb.flatMap((p, k) => Object.entries(NOMS).map(([nom, x]) => ({ k, nom, e: ecart2000(rgbVersLab(...p), rgbVersLab(...rvb(x))) }))).sort((x, y) => x.e - y.e);
  const noms: string[] = [], pris = new Set<string>();
  for (const { k, nom } of paires) if (!noms[k] && !pris.has(nom)) { noms[k] = nom; pris.add(nom); }
  const couleurs = Object.fromEntries(noms.map((x, k) => [x, hex(rgb[k])]));
  const premier = plier(Array.from(carte, (z) => ordre.indexOf(couleur[z]) + TEINTES * signe[racine(chef, z)]), w);
  // 6. On garde le résultat final : miettes déjà absorbées, teintes disparues retirées de la palette
  const c = fabriquer({ largeur: w, hauteur: h, couleurs, plan: premier }), signes = new Int32Array(c.zones.length).fill(-1);
  voisinage(Int32Array.from(c.carte), c.zones.length, w, h, null).forEach((v, k) => { const pris = new Set([...v.keys()].filter((q) => c.zones[q].couleur === c.zones[k].couleur).map((q) => signes[q])); let x = 0; while (pris.has(x)) x++; signes[k] = Math.min(7, x); });
  return { largeur: w, hauteur: h, zones: c.zones.length, couleurs: Object.fromEntries(c.noms!.map((x) => [x, couleurs[x]])), plan: plier(Array.from(c.carte, (z) => c.zones[z].couleur + TEINTES * signes[z]), w) };
}
Object.assign(window, { decouper: decouperDragon });
