/**
 * Sauvegarde de secours : tous les coloriages dans un seul fichier, à garder ou à ouvrir sur un autre
 * téléphone. C'est du JSON ; les données binaires y sont compressées puis écrites en base64.
 */
import { toutLire, toutRemettre, type Tout } from './stockage';

const FORMAT = 'coloreve-1';
const TABLEAUX = { Float32Array, Uint16Array } as const;
type Colis = { $: keyof typeof TABLEAUX | 'Blob'; type?: string; d: string };

const passer = async (b: Blob, t: CompressionStream | DecompressionStream) => new Uint8Array(await new Response(b.stream().pipeThrough(t)).arrayBuffer());

function versBase64(o: Uint8Array): string {
  let s = '';
  for (let i = 0; i < o.length; i += 32768) s += String.fromCharCode(...o.subarray(i, i + 32768));
  return btoa(s);
}
const deBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function emballer(v: unknown): Promise<unknown> {
  // Une image JPEG est déjà compressée.
  if (v instanceof Blob) return { $: 'Blob', type: v.type, d: versBase64(new Uint8Array(await v.arrayBuffer())) } satisfies Colis;
  if (v instanceof Float32Array || v instanceof Uint16Array) {
    const nom = v instanceof Float32Array ? 'Float32Array' : 'Uint16Array';
    return { $: nom, d: versBase64(await passer(new Blob([v as Uint16Array<ArrayBuffer>]), new CompressionStream('gzip'))) } satisfies Colis;
  }
  if (Array.isArray(v)) return Promise.all(v.map(emballer));
  if (v && typeof v === 'object') return Object.fromEntries(await Promise.all(Object.entries(v).map(async ([k, x]) => [k, await emballer(x)])));
  return v;
}

async function deballer(v: unknown): Promise<unknown> {
  if (Array.isArray(v)) return Promise.all(v.map(deballer));
  if (!v || typeof v !== 'object') return v;
  if ('$' in v) {
    const c = v as Colis, octets = deBase64(c.d);
    if (c.$ === 'Blob') return new Blob([octets], { type: c.type });
    return new TABLEAUX[c.$]((await passer(new Blob([octets]), new DecompressionStream('gzip'))).buffer);
  }
  return Object.fromEntries(await Promise.all(Object.entries(v).map(async ([k, x]) => [k, await deballer(x)])));
}

/** Les contours d'un dessin sont des milliers de petits tableaux : réunis, ils se compressent bien mieux. */
function reunir(listes: Float32Array[]) {
  const points = new Float32Array(listes.reduce((s, l) => s + l.length, 0));
  let i = 0;
  for (const l of listes) { points.set(l, i); i += l.length; }
  return { points, longueurs: listes.map((l) => l.length) };
}
function separer({ points, longueurs }: ReturnType<typeof reunir>) {
  let i = 0;
  return longueurs.map((n) => points.slice(i, (i += n)));
}

export async function exporter(): Promise<Blob> {
  const { fiches, dessins, avancees } = await toutLire();
  const legers = dessins.map(({ coloriage: c, ...d }) => ({
    ...d,
    coloriage: {
      ...c, frontieres: reunir(c.frontieres), traits: reunir(c.traits),
      zones: c.zones.map((z) => ({ ...z, boucles: z.boucles.length })), boucles: reunir(c.zones.flatMap((z) => z.boucles)),
    },
  }));
  return new Blob([JSON.stringify({ format: FORMAT, fiches: await emballer(fiches), dessins: await emballer(legers), avancees })], { type: 'application/json' });
}

/** Rend le nombre de coloriages ajoutés ou avancés. Ne remplace jamais un coloriage par une version moins avancée. */
export async function restaurer(fichier: Blob): Promise<number> {
  const lu = JSON.parse(await fichier.text());
  if (lu?.format !== FORMAT) throw new Error('Ce fichier ne vient pas de Colorêve');
  const dessins = ((await deballer(lu.dessins)) as any[]).map(({ coloriage: { boucles, ...c }, ...d }) => {
    const toutes = separer(boucles);
    let i = 0;
    return { ...d, coloriage: { ...c, frontieres: separer(c.frontieres), traits: separer(c.traits), zones: c.zones.map((z: any) => ({ ...z, boucles: toutes.slice(i, (i += z.boucles)) })) } };
  });
  return toutRemettre({ fiches: await deballer(lu.fiches), dessins, avancees: lu.avancees } as Tout);
}
