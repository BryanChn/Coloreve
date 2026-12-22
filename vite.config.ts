import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Adresses relatives : le jeu marche à la racine d'un site comme dans un sous-dossier.
  base: './',
  // Permet d'inclure le modèle de détection des visages dans le worker (« ?inline »).
  assetsInclude: ['**/*.bin'],
  plugins: [react()],
  worker: { format: 'es' },
});
