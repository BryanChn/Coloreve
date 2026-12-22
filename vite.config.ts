import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Adresses relatives : le jeu marche à la racine d'un site comme dans un sous-dossier.
  base: './',
  plugins: [react()],
  worker: { format: 'es' },
});
