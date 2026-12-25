import { useRef, useState } from 'react';
import { tailleDe, THEMES, vignetteDe, type Entree } from '../bibliotheque/catalogue';
import { preparer } from '../bibliotheque/preparer';
import { enBlob, lireCouleurs, Peinture } from '../jeu/peinture';
import { aller } from '../route';
import { creer, type Fiche } from '../stockage';
import { COTE_VIGNETTE } from './Colorier';
import { Icone } from './communs';

/** Les dessins fournis avec le jeu. Un dessin déjà commencé reprend là où il en est. */
export function Bibliotheque({ fiches }: { fiches: Fiche[] }) {
  const [attente, setAttente] = useState<string | null>(null);
  const [rate, setRate] = useState(false);
  const occupe = useRef(false);
  // Les fiches vont de la plus récente à la plus ancienne : on garde la première trouvée.
  const deja = (id: string) => fiches.find((f) => f.modele === id);

  const ouvrir = async (e: Entree) => {
    const f = deja(e.id);
    if (f) return aller('c-' + f.id);
    if (occupe.current) return;
    occupe.current = true;
    setAttente(e.id);
    setRate(false);
    try {
      const c = await preparer(e.id);
      const vignette = await enBlob(new Peinture(c).image(COTE_VIGNETTE, lireCouleurs(), () => false), 0.85);
      aller('c-' + await creer({ titre: e.titre, modele: e.id, niveau: 'normal', reglage: 'dessin', vignette }, c));
    } catch { setRate(true); }
    occupe.current = false;
    setAttente(null);
  };

  return (
    <>
      {rate && <p className="mot" role="alert">Je n'arrive pas à préparer ce dessin. Réessaie dans un instant.</p>}
      {THEMES.map((t) => (
        <section key={t.nom} className="theme">
          <h2>{t.nom}</h2>
          <ul>{t.dessins.map((e) => <Dessin key={e.id} entree={e} fiche={deja(e.id)} attente={attente === e.id} ouvrir={() => ouvrir(e)} />)}</ul>
        </section>
      ))}
    </>
  );
}

function Dessin({ entree: e, fiche, attente, ouvrir }: { entree: Entree; fiche?: Fiche; attente: boolean; ouvrir: () => void }) {
  const faites = fiche?.faites ?? 0, reste = e.zones - faites, fini = !!fiche && faites >= fiche.zones;
  return (
    <li>
      <button className="ouvrir" onClick={ouvrir} aria-busy={attente}>
        <span className="image">
          <img src={vignetteDe(e.id)} alt="" width="450" height="640" loading="lazy" />
          {fini && <span className="fait"><Icone nom="coche" /></span>}
          {attente && <span className="voile" role="status">Je prépare…</span>}
        </span>
        {faites > 0 && !fini && <span className="avance" aria-hidden="true"><i style={{ width: `${(faites / e.zones) * 100}%` }} /></span>}
        <span className="titre">{e.titre}</span>
        <span className="doux">{fini ? 'terminé' : faites ? `encore ${reste} zone${reste > 1 ? 's' : ''}` : [`${e.zones.toLocaleString('fr-FR')} zones`, tailleDe(e.zones)].filter(Boolean).join(' · ')}</span>
      </button>
    </li>
  );
}
