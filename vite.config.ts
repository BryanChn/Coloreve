import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Écrit dist/sw.js avec la liste de tous les fichiers du jeu. Un contenu qui change donne une nouvelle version. */
function horsLigne(): Plugin {
  let dossier = 'dist';
  return {
    name: 'hors-ligne',
    apply: 'build',
    configResolved(c) { if (!c.isWorker) dossier = join(c.root, c.build.outDir); },
    closeBundle() {
      // Le .woff n'est qu'un secours pour de très vieux navigateurs, robots.txt ne sert pas au jeu.
      const fichiers = readdirSync(dossier, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && !/\.woff$|^sw\.js$|^robots\.txt$/.test(f.name))
        .map((f) => relative(dossier, join(f.parentPath, f.name)).replaceAll('\\', '/')).sort();
      const source = readFileSync('src/pwa/sw.js', 'utf8');
      const empreinte = createHash('sha256').update(source);
      for (const f of fichiers) empreinte.update(f).update(readFileSync(join(dossier, f)));
      const liste = fichiers.map((f) => (f === 'index.html' ? './' : './' + f));
      writeFileSync(join(dossier, 'sw.js'), `const VERSION = '${empreinte.digest('hex').slice(0, 12)}';\nconst FICHIERS = ${JSON.stringify(liste)};\n${source}`);
    },
  };
}

export default defineConfig({
  // Adresses relatives : le jeu marche à la racine d'un site comme dans un sous-dossier.
  base: './',
  // Permet d'inclure le modèle de détection des visages dans le worker (« ?inline »).
  assetsInclude: ['**/*.bin'],
  plugins: [react(), horsLigne()],
  worker: { format: 'es' },
});
