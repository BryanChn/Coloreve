/** Sauvegarde sur le téléphone (IndexedDB). Rien ne part ailleurs. */
import type { Coloriage, Niveau, Reglage } from './conversion/types';
import type { Progression } from './jeu/partie';

/** Ce qu'il faut pour afficher la liste, sans charger les dessins. */
export interface Fiche {
  id: string;
  titre: string;
  collection: string | null;
  creeLe: number;
  modifieLe: number;
  niveau: Niveau;
  reglage: Reglage;
  zones: number;
  faites: number;
  vignette: Blob;
  /** Pour un dessin de la bibliothèque : son identifiant dans le catalogue. */
  modele?: string;
}
export interface Dessin { id: string; coloriage: Coloriage; /** Absente pour un dessin de la bibliothèque. */ original?: Blob }
type Avancee = Progression & { id: string };

const TABLES = ['fiches', 'dessins', 'avancees'] as const;
type Table = (typeof TABLES)[number];

let base: Promise<IDBDatabase> | null = null;
function ouvrir(): Promise<IDBDatabase> {
  return (base ??= new Promise<IDBDatabase>((ok, ko) => {
    const r = indexedDB.open('coloreve', 1);
    r.onupgradeneeded = () => { for (const t of TABLES) r.result.createObjectStore(t, { keyPath: 'id' }); };
    r.onsuccess = () => {
      // Le système peut fermer la base en arrière-plan : on la rouvrira au prochain besoin.
      r.result.onclose = () => { base = null; };
      r.result.onversionchange = () => { r.result.close(); base = null; };
      ok(r.result);
    };
    r.onerror = () => ko(r.error);
  }).catch((e) => { base = null; throw e; }));
}

/** Tout passe ou rien ne passe : une fiche n'existe jamais sans son dessin. */
async function transaction<T>(tables: Table[], mode: IDBTransactionMode, f: (t: (nom: Table) => IDBObjectStore) => IDBRequest<T> | void): Promise<T> {
  const t = (await ouvrir()).transaction(tables, mode);
  return new Promise((ok, ko) => {
    const r = f((nom) => t.objectStore(nom));
    t.oncomplete = () => ok((r ? r.result : undefined) as T);
    t.onerror = t.onabort = () => ko(t.error);
  });
}

export async function creer(fiche: Omit<Fiche, 'id' | 'creeLe' | 'modifieLe' | 'faites' | 'zones' | 'collection'>, coloriage: Coloriage, original?: Blob): Promise<string> {
  const maintenant = Date.now();
  const id = maintenant.toString(36) + Math.random().toString(36).slice(2, 7);
  await transaction(['fiches', 'dessins'], 'readwrite', (t) => {
    t('fiches').put({ ...fiche, id, collection: null, creeLe: maintenant, modifieLe: maintenant, zones: coloriage.zones.length, faites: 0 } satisfies Fiche);
    t('dessins').put({ id, coloriage, original } satisfies Dessin);
  });
  // Demande au navigateur de ne pas faire le ménage dans nos données. Un refus n'empêche pas de jouer.
  void navigator.storage?.persist?.().catch(() => false);
  return id;
}

export interface Tout { fiches: Fiche[]; dessins: Dessin[]; avancees: Avancee[] }

export async function toutLire(): Promise<Tout> {
  let lu: IDBRequest[] = [];
  // Une seule transaction : les trois listes décrivent bien le même instant.
  await transaction([...TABLES], 'readonly', (t) => { lu = TABLES.map((n) => t(n).getAll()); });
  return { fiches: lu[0].result, dessins: lu[1].result, avancees: lu[2].result };
}

export async function toutRemettre(tout: Tout): Promise<number> {
  const ici = new Map((await lister()).map((f) => [f.id, f.faites]));
  const utiles = tout.fiches.filter((f) => f.faites > (ici.get(f.id) ?? -1));
  const dessins = new Map(tout.dessins.map((d) => [d.id, d])), avancees = new Map(tout.avancees.map((a) => [a.id, a]));
  if (utiles.some((f) => !dessins.has(f.id))) throw new Error('Sauvegarde incomplète');
  await transaction([...TABLES], 'readwrite', (t) => {
    for (const f of utiles) {
      t('fiches').put(f);
      t('dessins').put(dessins.get(f.id));
      const a = avancees.get(f.id);
      if (a) t('avancees').put(a);
    }
  });
  abonnes.forEach((f) => f());
  return utiles.length;
}

export async function lister(): Promise<Fiche[]> {
  const l = await transaction<Fiche[]>(['fiches'], 'readonly', (t) => t('fiches').getAll());
  return l.sort((a, b) => b.modifieLe - a.modifieLe);
}

export async function charger(id: string): Promise<{ fiche: Fiche; dessin: Dessin; avancee?: Progression } | null> {
  const [fiche, dessin, avancee] = await Promise.all([
    transaction<Fiche | undefined>(['fiches'], 'readonly', (t) => t('fiches').get(id)),
    transaction<Dessin | undefined>(['dessins'], 'readonly', (t) => t('dessins').get(id)),
    transaction<Avancee | undefined>(['avancees'], 'readonly', (t) => t('avancees').get(id)),
  ]);
  return fiche && dessin ? { fiche, dessin, avancee } : null;
}

/** Modifie une fiche sans la recréer si elle vient d'être supprimée. */
function modifier(id: string, table: IDBObjectStore, changement: Partial<Fiche>, siPresente?: () => void) {
  const r = table.get(id) as IDBRequest<Fiche | undefined>;
  r.onsuccess = () => {
    if (!r.result) return;
    table.put({ ...r.result, ...changement });
    siPresente?.();
  };
}

export function enregistrerAvancee(id: string, p: Progression): Promise<void> {
  return transaction(['fiches', 'avancees'], 'readwrite', (t) => {
    modifier(id, t('fiches'), { faites: p.ordre.length, modifieLe: Date.now() }, () => t('avancees').put({ ...p, id } satisfies Avancee));
  });
}

const abonnes = new Set<() => void>();
/** Prévient l'accueil quand une fiche change après coup : la vignette arrive un peu après l'écran. */
export const suivreFiches = (f: () => void) => { abonnes.add(f); return () => { abonnes.delete(f); }; };

export async function modifierFiche(id: string, changement: Partial<Pick<Fiche, 'titre' | 'collection' | 'vignette'>>): Promise<void> {
  await transaction(['fiches'], 'readwrite', (t) => modifier(id, t('fiches'), changement));
  abonnes.forEach((f) => f());
}

export function recommencer(id: string, vignette: Blob): Promise<void> {
  return transaction(['fiches', 'avancees'], 'readwrite', (t) => {
    t('avancees').delete(id);
    modifier(id, t('fiches'), { faites: 0, vignette, modifieLe: Date.now() });
  });
}

export function supprimer(id: string): Promise<void> {
  return transaction([...TABLES], 'readwrite', (t) => { for (const n of TABLES) t(n).delete(id); });
}

/**
 * Enregistre sans jamais empiler les écritures : pendant qu'une est en cours, seule la dernière demande
 * compte. `quoi` est appelé au moment d'écrire, donc c'est toujours l'état le plus récent qui part.
 */
export function sauveur(quoi: () => Promise<void>, signaler: (ok: boolean) => void) {
  let enCours: Promise<void> | null = null, encore = false;
  const boucle = async () => {
    do {
      encore = false;
      try { await quoi(); signaler(true); } catch { signaler(false); }
    } while (encore);
    enCours = null;
  };
  return () => {
    if (enCours) encore = true; else enCours = boucle();
    return enCours;
  };
}
