import '@fontsource/rosarivo/latin-400.css';
import '@fontsource/rosarivo/latin-ext-400.css';
import '@fontsource-variable/figtree/wght.css';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { appliquerPiece } from './piece';
import './style.css';

appliquerPiece();
createRoot(document.getElementById('racine')!).render(<App />);
