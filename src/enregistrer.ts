/** Donne un fichier (image, sauvegarde) à l'utilisatrice, selon ce que permet l'endroit où le jeu est ouvert. */

interface Claude { use(nom: 'downloads'): Promise<{ save(r: { filename: string; data: Blob }): Promise<unknown> } | null> }

export type Issue = 'fait' | 'annule' | 'impossible';

export async function enregistrerFichier(image: Blob, nom: string): Promise<Issue> {
  const claude = (window as { claude?: Claude }).claude;
  if (claude?.use) {
    // Lien de test hébergé sur claude.ai : la page n'a pas le droit de télécharger elle-même.
    try {
      const d = await claude.use('downloads');
      if (!d) return 'impossible';
      await d.save({ filename: nom, data: image });
      return 'fait';
    } catch (e) {
      return (e as { code?: string }).code === 'declined' ? 'annule' : 'impossible';
    }
  }
  const fichier = new File([image], nom, { type: image.type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [fichier] })) {
    try { await navigator.share({ files: [fichier] }); return 'fait'; } catch (e) {
      if ((e as Error).name === 'AbortError') return 'annule';
    }
  }
  const url = URL.createObjectURL(image);
  const lien = Object.assign(document.createElement('a'), { href: url, download: nom });
  lien.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
  return 'fait';
}

export const nomDeFichier = (titre: string) =>
  (titre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'coloriage') + '.jpg';
