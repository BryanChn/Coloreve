import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { changerPiece, usePiece } from '../piece';
import { aller } from '../route';
import { lireCouleurs, Peinture, enBlob } from '../jeu/peinture';
import { installer, mettreAJour, remettreAPlusTard, useInstallation, useNouveaute } from '../pwa/installer';
import { charger, lister, modifierFiche, recommencer, suivreFiches, supprimer, type Fiche } from '../stockage';
import { Bibliotheque } from './Bibliotheque';
import { Choix, Feuille, Icone, useUrl } from './communs';
import { COTE_VIGNETTE } from './Colorier';
import { Secours } from './Secours';

const imageDe = (d: DataTransfer | null) => [...(d?.files ?? [])].find((f) => f.type.startsWith('image/'));

type Onglet = 'miens' | 'bibliotheque';
/** Gardé d'un écran à l'autre : en quittant un dessin, on retrouve la liste d'où l'on venait. */
let dernierOnglet: Onglet | null = null;
const hauteurs: Record<Onglet, number> = { miens: 0, bibliotheque: 0 };
/** Un dessin de la bibliothèque seulement ouvert ne compte pas encore comme un coloriage à elle. */
const estAElle = (f: Fiche) => !f.modele || f.faites > 0;

export function Accueil({ importer }: { importer: (f: Blob) => void }) {
  const piece = usePiece();
  const [fiches, setFiches] = useState<Fiche[] | null>(null);
  const [panne, setPanne] = useState(false);
  const [menu, setMenu] = useState<Fiche | null>(null);
  const [coller, setColler] = useState(false);
  const [secours, setSecours] = useState(false);
  const installation = useInstallation(), nouveaute = useNouveaute();
  const [rayon, setRayon] = useState<string | null>(null);
  const [onglet, setOnglet] = useState(dernierOnglet);

  const avait = useRef<boolean | null>(null);
  const relire = useCallback(() => lister().then((l) => {
    setFiches(l);
    setPanne(false);
    // La première fois, il n'y a rien à reprendre : autant montrer les dessins tout de suite.
    // Si des coloriages arrivent ensuite d'une sauvegarde, on les montre.
    const aElle = l.some(estAElle), arrivent = avait.current === false && aElle;
    avait.current = aElle;
    setOnglet((o) => (arrivent ? 'miens' : o ?? (aElle ? 'miens' : 'bibliotheque')));
  }, () => { setFiches([]); setPanne(true); }), []);
  useEffect(() => { void relire(); return suivreFiches(() => { void relire(); }); }, [relire]);

  // Sur ordinateur, Ctrl+V marche n'importe où sur l'accueil.
  useEffect(() => {
    const f = (e: ClipboardEvent) => { const i = imageDe(e.clipboardData); if (i) { e.preventDefault(); importer(i); } };
    addEventListener('paste', f);
    return () => removeEventListener('paste', f);
  }, [importer]);

  const collerDirect = async () => {
    try {
      for (const objet of await navigator.clipboard.read()) {
        const type = objet.types.find((t) => t.startsWith('image/'));
        if (type) return importer(await objet.getType(type));
      }
    } catch { /* refusé par le navigateur : on passe par le champ à la main */ }
    setColler(true);
  };

  const miennes = (fiches ?? []).filter(estAElle);
  const vu = onglet ?? 'miens';
  const liste = useRef<HTMLDivElement>(null), pret = !!fiches;
  useLayoutEffect(() => { if (pret && liste.current) liste.current.scrollTop = hauteurs[vu]; }, [pret, vu]);
  const changerOnglet = (o: Onglet) => { dernierOnglet = o; setOnglet(o); };
  const collections = [...new Set(miennes.map((f) => f.collection).filter((c): c is string => !!c))].sort((a, b) => a.localeCompare(b, 'fr'));
  const choisie = rayon && collections.includes(rayon) ? rayon : null;
  const vues = miennes.filter((f) => !choisie || f.collection === choisie);
  const enCours = vues.filter((f) => f.faites < f.zones), terminees = vues.filter((f) => f.faites >= f.zones);

  return (
    <main className="accueil">
      <header className="barre">
        <h1>Colorêve</h1>
        <button className="rond" onClick={() => setSecours(true)} aria-label="Sauvegarder ou restaurer mes coloriages"><Icone nom="boite" /></button>
        <button className="rond" onClick={changerPiece} aria-label={piece === 'nuit' ? 'Passer en mode jour' : 'Passer en mode nuit'}>
          <Icone nom={piece === 'nuit' ? 'soleil' : 'lune'} />
        </button>
      </header>

      {fiches && <div className="onglets"><Choix nom="Afficher" valeur={vu} options={[['miens', 'Mes coloriages'], ['bibliotheque', 'Bibliothèque']]} choisir={changerOnglet} /></div>}

      <div className="defile" key={vu} ref={liste} onScroll={(e) => { hauteurs[vu] = e.currentTarget.scrollTop; }}>
        {panne && <p className="mot" role="alert">Le navigateur refuse l'accès à tes coloriages enregistrés. S'il est en navigation privée, ouvre le jeu dans une fenêtre normale.</p>}
        {nouveaute && (
          <section className="mot nouveaute" role="status">
            <p>Une nouvelle version est prête. Tes coloriages ne bougent pas.</p>
            <button className="bouton plein" onClick={mettreAJour}>Mettre à jour</button>
          </section>
        )}
        {installation && (
          <section className="mot installer">
            <p>{installation === 'bouton' ? "Garde Colorêve sur ton écran d'accueil : il s'ouvrira comme une appli, même sans internet." : "Garde Colorêve sur ton écran d'accueil avant de commencer : touche Partager, puis « Sur l'écran d'accueil »."}</p>
            <div className="cote">
              {installation === 'bouton' && <button className="lien" onClick={installer}>Installer</button>}
              <button className="lien" onClick={remettreAPlusTard}>Plus tard</button>
            </div>
          </section>
        )}
        {fiches && vu === 'bibliotheque' && <Bibliotheque fiches={fiches} />}
        {fiches && vu === 'miens' && !miennes.length && !panne && (
          <section className="vide">
            <svg className="goutte" viewBox="0 0 120 120" aria-hidden="true">
              <path d="M60 14C84 13 105 34 105 60S86 106 60 106 14 86 14 60 35 15 60 14Z" fill="#f3bd7c" />
              <path d="M66 24C48 34 40 52 46 70 51 86 66 95 84 94 75 103 60 105 46 99 26 90 18 68 26 48 33 31 49 22 66 24Z" fill="#a8456a" />
              <circle cx="76" cy="54" r="7" fill="#fff4e2" />
            </svg>
            <p className="grand">Un moment à soi, sous la lampe.</p>
            <p className="doux">Rien en cours. Choisis une image que tu aimes, ou un dessin de la bibliothèque.</p>
          </section>
        )}
        {vu === 'miens' && collections.length > 0 && (
          <nav className="rayons" aria-label="Collections">
            <button aria-pressed={!choisie} onClick={() => setRayon(null)}>Tout</button>
            {collections.map((c) => <button key={c} aria-pressed={c === choisie} onClick={() => setRayon(c)}>{c}</button>)}
          </nav>
        )}
        {vu === 'miens' && enCours.length > 0 && <Rangee titre="En cours" fiches={enCours} ouvrirMenu={setMenu} />}
        {vu === 'miens' && terminees.length > 0 && <Rangee titre="Terminés" fiches={terminees} ouvrirMenu={setMenu} />}
      </div>

      <footer className="pied">
        <label className="bouton plein">
          Choisir une image
          <input id="fichier" type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) importer(f); }} />
        </label>
        <button className="bouton" onClick={collerDirect}><Icone nom="coller" />Coller</button>
      </footer>

      {coller && <Coller importer={importer} fermer={() => setColler(false)} />}
      {secours && <Secours vide={!fiches?.length} fermer={() => setSecours(false)} />}
      {menu && <Menu fiche={menu} collections={collections} fermer={() => setMenu(null)} relire={relire} />}
    </main>
  );
}

function Rangee({ titre, fiches, ouvrirMenu }: { titre: string; fiches: Fiche[]; ouvrirMenu: (f: Fiche) => void }) {
  return (
    <section>
      <h2>{titre}</h2>
      <ul className="grille">{fiches.map((f) => <Carte key={f.id} fiche={f} ouvrirMenu={ouvrirMenu} />)}</ul>
    </section>
  );
}

function Carte({ fiche, ouvrirMenu }: { fiche: Fiche; ouvrirMenu: (f: Fiche) => void }) {
  const url = useUrl(fiche.vignette);
  const reste = fiche.zones - fiche.faites;
  return (
    <li className="carte">
      <button className="ouvrir" onClick={() => aller('c-' + fiche.id)}>
        <img src={url} alt="" />
        {reste > 0 && <span className="avance" aria-hidden="true"><i style={{ width: `${(fiche.faites / fiche.zones) * 100}%` }} /></span>}
        <span className="titre">{fiche.titre}</span>
        <span className="doux">{reste ? `encore ${reste} zone${reste > 1 ? 's' : ''}` : 'terminé'}</span>
      </button>
      <button className="rond" aria-label={`Options de ${fiche.titre}`} onClick={() => ouvrirMenu(fiche)}><Icone nom="plus" /></button>
    </li>
  );
}

/** Beaucoup de téléphones ne laissent coller que dans un champ de texte : en voici un. */
function Coller({ importer, fermer }: { importer: (f: Blob) => void; fermer: () => void }) {
  const [rate, setRate] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  return (
    <Feuille titre="Coller une image" fermer={fermer}>
      <p className="doux">Copie une image, reviens ici, puis appuie longuement dans le cadre et choisis Coller.</p>
      <div ref={ref} className="champ-coller" contentEditable suppressContentEditableWarning role="textbox" aria-label="Cadre où coller l'image"
        onPaste={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          e.nativeEvent.stopImmediatePropagation();
          const i = imageDe(e.clipboardData);
          if (i) importer(i); else setRate(true);
        }}
        onInput={() => { if (ref.current) ref.current.textContent = ''; }} />
      {rate && <p role="alert">Il n'y a pas d'image dans ce que tu as collé. Tu peux aussi l'enregistrer dans ta galerie, puis la choisir.</p>}
      <button className="bouton" onClick={fermer}>Fermer</button>
    </Feuille>
  );
}

function Menu({ fiche, collections, fermer, relire }: { fiche: Fiche; collections: string[]; fermer: () => void; relire: () => Promise<void> }) {
  const [titre, setTitre] = useState(fiche.titre);
  const [collection, setCollection] = useState(fiche.collection ?? '');
  const [sur, setSur] = useState<'recommencer' | 'supprimer' | null>(null);
  const [rate, setRate] = useState(false);
  const faire = async (f: () => Promise<unknown>) => {
    try { await f(); await relire(); fermer(); } catch { setRate(true); }
  };
  if (sur) {
    const efface = sur === 'supprimer';
    return (
      <Feuille titre={efface ? 'Supprimer ce coloriage' : 'Recommencer ce coloriage'} fermer={fermer}>
        <p className="doux">{efface ? 'Le dessin et son avancée seront effacés de ce téléphone. On ne pourra pas revenir en arrière.' : 'Toutes les zones redeviendront vides. On ne pourra pas revenir en arrière.'}</p>
        {rate && <p role="alert">Ça n'a pas marché. Réessaie dans un instant.</p>}
        <button className="bouton plein" onClick={() => faire(async () => {
          if (efface) return supprimer(fiche.id);
          const tout = await charger(fiche.id);
          if (tout) await recommencer(fiche.id, await enBlob(new Peinture(tout.dessin.coloriage).image(COTE_VIGNETTE, lireCouleurs(), () => false), 0.85));
        })}>{efface ? 'Supprimer' : 'Recommencer'}</button>
        <button className="bouton" onClick={() => setSur(null)}>Garder</button>
      </Feuille>
    );
  }
  return (
    <Feuille titre="Ce coloriage" fermer={fermer}>
      <form onSubmit={(e) => {
        e.preventDefault();
        void faire(() => modifierFiche(fiche.id, { titre: titre.trim() || fiche.titre, collection: collection.trim() || null }));
      }}>
        <label>Son nom<input id="titre" value={titre} maxLength={60} onChange={(e) => setTitre(e.target.value)} /></label>
        <label>Sa collection<input id="collection" value={collection} maxLength={40} placeholder="Aucune" onChange={(e) => setCollection(e.target.value)} /></label>
        {collections.length > 0 && <div className="rayons">{collections.map((c) => <button type="button" key={c} aria-pressed={c === collection} onClick={() => setCollection(c === collection ? '' : c)}>{c}</button>)}</div>}
        {rate && <p role="alert">Ça n'a pas marché. Réessaie dans un instant.</p>}
        <button className="bouton plein">Enregistrer</button>
      </form>
      <div className="cote">
        {fiche.faites > 0 && <button className="lien" onClick={() => setSur('recommencer')}>Recommencer</button>}
        <button className="lien" onClick={() => setSur('supprimer')}>Supprimer</button>
      </div>
    </Feuille>
  );
}
