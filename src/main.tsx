import '@fontsource/rosarivo/latin-400.css';
import '@fontsource-variable/figtree/wght.css';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { appliquerPiece } from './piece';
import { preparer } from './pwa/installer';
import './style.css';

appliquerPiece();
preparer();
createRoot(document.getElementById('racine')!).render(<App />);
