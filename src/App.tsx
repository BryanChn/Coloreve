import { useCallback, useState } from 'react';
import { Accueil } from './ecrans/Accueil';
import { Colorier } from './ecrans/Colorier';
import { Importer } from './ecrans/Importer';
import { aller, useRoute } from './route';

export function App() {
  const route = useRoute();
  const [image, setImage] = useState<Blob | null>(null);
  const importer = useCallback((fichier: Blob) => { setImage(fichier); aller('importer'); }, []);

  if (route.startsWith('c-')) return <Colorier key={route} id={route.slice(2)} />;
  if (route === 'importer' && image) return <Importer image={image} changer={setImage} />;
  return <Accueil importer={importer} />;
}
