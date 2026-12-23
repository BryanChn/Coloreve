import { useEffect, useState } from 'react';
import { enregistrerFichier } from '../enregistrer';
import { exporter, restaurer } from '../secours';
import { Feuille } from './communs';

export function Secours({ vide, fermer }: { vide: boolean; fermer: () => void }) {
  const [fichier, setFichier] = useState<Blob | null>(null);
  const [mot, setMot] = useState('');
  const [occupe, setOccupe] = useState(false);
  // Préparé d'avance : le téléphone n'accepte d'enregistrer que juste après un appui.
  useEffect(() => {
    let parti = false;
    if (!vide) exporter().then((b) => { if (!parti) setFichier(b); }, () => { if (!parti) setMot("Je n'arrive pas à préparer la sauvegarde."); });
    return () => { parti = true; };
  }, [vide]);

  const garder = async () => {
    if (!fichier) return;
    const issue = await enregistrerFichier(fichier, `coloreve-${new Date().toLocaleDateString('sv')}.json`);
    setMot(issue === 'fait' ? "C'est fait. Garde ce fichier en lieu sûr." : issue === 'annule' ? '' : "Je n'arrive pas à enregistrer le fichier ici.");
  };
  const remettre = async (f: File) => {
    setOccupe(true);
    setMot('Je range tes coloriages…');
    try {
      const n = await restaurer(f);
      setMot(n ? `${n} coloriage${n > 1 ? 's' : ''} retrouvé${n > 1 ? 's' : ''}.` : 'Tout était déjà là.');
    } catch { setMot("Je n'arrive pas à lire cette sauvegarde. Choisis un fichier enregistré depuis Colorêve."); }
    setOccupe(false);
  };

  return (
    <Feuille titre="Tes coloriages en lieu sûr" fermer={fermer}>
      <p className="doux">Tout est gardé sur ce téléphone. Un fichier de sauvegarde te permet de les retrouver si tu en changes. Il contient aussi tes images d'origine.</p>
      {!vide && <button className="bouton plein" disabled={!fichier || occupe} onClick={garder}>{fichier || mot ? 'Enregistrer une sauvegarde' : 'Je prépare…'}</button>}
      <label className="bouton">Ouvrir une sauvegarde
        <input id="sauvegarde" type="file" accept=".json,application/json" disabled={occupe} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void remettre(f); }} />
      </label>
      {mot && <p role="status">{mot}</p>}
      <button className="lien" onClick={fermer}>Fermer</button>
    </Feuille>
  );
}
