import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { entree } from '../bibliotheque/catalogue';
import { bravo } from '../bravo';
import type { Coloriage } from '../conversion/types';
import { choisirDifficulte, MODES, useDifficulte, type Difficulte } from '../difficulte';
import { enregistrerFichier, nomDeFichier } from '../enregistrer';
import { Partie } from '../jeu/partie';
import { css, enBlob, lireCouleurs, luminance, nuancer, Peinture, type RVB } from '../jeu/peinture';
import { Toile } from '../jeu/toile';
import { changerPiece, usePiece } from '../piece';
import { aller, retour } from '../route';
import { charger, enregistrerAvancee, modifierFiche, sauveur, type Fiche } from '../stockage';
import { Choix, Feuille, Icone, IconeNiveau, useUrl } from './communs';

export const COTE_VIGNETTE = 480;

const nomCouleur = (c: Coloriage, i: number) => c.noms?.[i] ?? `Couleur ${i + 1}`;

interface Ouvert { fiche: Fiche; original?: Blob; partie: Partie; peinture: Peinture }

export function Colorier({ id }: { id: string }) {
  const [etat, setEtat] = useState<Ouvert | 'absent' | null>(null);
  useEffect(() => {
    let parti = false;
    charger(id).then((r) => {
      if (parti) return;
      setEtat(r ? { fiche: r.fiche, original: r.dessin.original, partie: new Partie(r.dessin.coloriage, r.avancee), peinture: new Peinture(r.dessin.coloriage) } : 'absent');
    }, () => { if (!parti) setEtat('absent'); });
    return () => { parti = true; };
  }, [id]);

  if (etat === 'absent') return (
    <main className="importer">
      <section className="vide"><p className="grand">Je ne retrouve pas ce coloriage.</p><p className="doux">Il a peut-être été supprimé de ce téléphone.</p></section>
      <footer className="pied"><button className="bouton plein" onClick={() => aller('', true)}>Voir mes coloriages</button></footer>
    </main>
  );
  return etat ? <Jeu {...etat} /> : <main className="colorier" aria-busy="true" />;
}

function Jeu({ fiche, original, partie, peinture }: Ouvert) {
  const piece = usePiece(), mode = MODES[useDifficulte()];
  const [reglage, setReglage] = useState(false);
  const el = useRef<HTMLCanvasElement>(null);
  const toile = useRef<Toile | null>(null);
  const [fin, setFin] = useState(partie.finie);
  const [comparer, setComparer] = useState(false);
  const [panne, setPanne] = useState(false);
  useSyncExternalStore(partie.abonner, () => partie.version);

  const sauver = useMemo(() => sauveur(() => enregistrerAvancee(fiche.id, partie.progression()), (ok) => setPanne(!ok)), [fiche.id, partie]);

  useEffect(() => partie.abonner(() => { void sauver(); }), [partie, sauver]);

  useEffect(() => {
    const t = new Toile(el.current!, partie, peinture, lireCouleurs(), { finie: () => setFin(true), cadrageChange: () => { void sauver(); } });
    toile.current = t;
    return () => { t.detruire(); toile.current = null; };
  }, [partie, peinture, sauver]);
  useEffect(() => { toile.current?.changerReperes(mode.reperes); }, [mode, partie, peinture, sauver]);
  useEffect(() => { toile.current?.changerCouleurs(lireCouleurs()); }, [piece]);

  // La vignette de l'accueil est refaite en partant, ou quand le téléphone passe à autre chose.
  useEffect(() => {
    let version = 0;
    const vignette = () => {
      if (partie.version === version) return;
      version = partie.version;
      const image = peinture.image(COTE_VIGNETTE, lireCouleurs(), (i) => !!partie.remplies[i]);
      void enBlob(image, 0.85).then((v) => modifierFiche(fiche.id, { vignette: v })).catch(() => {});
    };
    const cache = () => { if (document.visibilityState === 'hidden') vignette(); };
    document.addEventListener('visibilitychange', cache);
    return () => { document.removeEventListener('visibilitychange', cache); vignette(); };
  }, [fiche.id, partie, peinture]);

  const active = partie.active, reste = partie.reste(active);
  return (
    <main className={fin ? 'colorier fini' : 'colorier'}>
      <header className="barre">
        <button className="rond" aria-label="Mes coloriages" onClick={retour}><Icone nom="retour" /></button>
        <h1>{fiche.titre}</h1>
        {!fin && <button className="rond" onClick={() => setReglage(true)} aria-label={`Difficulté : ${mode.nom}`}><IconeNiveau niveau={mode.niveau} /></button>}
        <button className="rond" onClick={changerPiece} aria-label={piece === 'nuit' ? 'Passer en mode jour' : 'Passer en mode nuit'}><Icone nom={piece === 'nuit' ? 'soleil' : 'lune'} /></button>
      </header>
      <div className="plateau">
        <canvas ref={el} className="toile" role="img" aria-label={`${fiche.titre}, ${partie.ordre.length} zones remplies sur ${partie.remplies.length}`} />
        {comparer && original && <Comparer original={original} peinture={peinture} />}
      </div>
      {panne && <p className="mot" role="alert">Je n'arrive pas à enregistrer. Ton avancée pourrait se perdre si tu fermes le jeu.</p>}
      {fin ? <Fin fiche={fiche} peinture={peinture} comparable={!!original} comparer={comparer} setComparer={setComparer} /> : (
        <footer className="outils">
          <div className="ligne" style={partie.finie ? { visibility: 'hidden' } : undefined}>
            <div className="enmain"><p className="grand">{nomCouleur(partie.coloriage, active)}</p><p className="doux" aria-live="polite">encore {reste} zone{reste > 1 ? 's' : ''}</p></div>
            <button className="rond" aria-label="Voir tout le dessin" onClick={() => toile.current?.toutVoir()}><Icone nom="entier" /></button>
            {mode.indices && <button className="bouton plein" onClick={() => toile.current?.donnerIndice()}>Un indice</button>}
          </div>
          <Palette partie={partie} />
        </footer>
      )}
      {reglage && <Reglage fermer={() => setReglage(false)} />}
    </main>
  );
}

function Reglage({ fermer }: { fermer: () => void }) {
  const difficulte = useDifficulte();
  return (
    <Feuille titre="Difficulté" fermer={fermer}>
      <Choix<Difficulte> nom="Difficulté" valeur={difficulte} choisir={choisirDifficulte}
        options={(Object.keys(MODES) as Difficulte[]).map((d) => [d, MODES[d].nom])} />
      <p className="doux explication" aria-live="polite">{MODES[difficulte].texte}</p>
      <button className="bouton plein" onClick={fermer}>Continuer</button>
    </Feuille>
  );
}

function Palette({ partie }: { partie: Partie }) {
  const rail = useRef<HTMLDivElement>(null);
  const active = partie.active;
  const premiere = useRef(true);
  useEffect(() => {
    const r = rail.current, p = r?.children[active] as HTMLElement | undefined;
    if (!r || !p) return;
    const saute = premiere.current || matchMedia('(prefers-reduced-motion: reduce)').matches;
    r.scrollTo({ left: p.offsetLeft - r.clientWidth / 2 + p.offsetWidth / 2, behavior: saute ? 'auto' : 'smooth' });
    premiere.current = false;
  }, [active]);
  return (
    <div ref={rail} className="palette" role="group" aria-label="Couleurs">
      {partie.coloriage.palette.map((c, i) => {
        const reste = partie.reste(i), part = partie.faites[i] / partie.total[i];
        return (
          <button key={i} className="pastille" aria-pressed={i === active} disabled={!reste} onClick={() => partie.choisir(i)}
            aria-label={`Couleur ${i + 1}${partie.coloriage.noms ? `, ${partie.coloriage.noms[i]}` : ''}, ${reste ? `reste ${reste}` : 'terminée'}`}>
            <svg viewBox="0 0 64 64" aria-hidden="true">
              <circle className="piste" cx="32" cy="32" r="29.5" />
              <circle className="anneau" cx="32" cy="32" r="29.5" pathLength="100" strokeDasharray={`${part * 100} 100`} />
              <path d="M32 8.5C45.5 8 56 18.5 55.5 32.500S45 55.8 31.5 55.5 8.3 45 8.5 31.5 19 9 32 8.500Z" style={{ fill: css(c as RVB), stroke: css(nuancer(c as RVB, -0.28)) }} />
              <path className="reflet" d="M16.5 27C18 21 22 17 28 15.5" />
            </svg>
            <span style={{ color: luminance(c as RVB) > 0.56 ? '#2a1a20' : '#fff' }}>{reste ? i + 1 : <Icone nom="coche" />}</span>
          </button>
        );
      })}
    </div>
  );
}

function Fin({ fiche, peinture, comparable, comparer, setComparer }: { fiche: Fiche; peinture: Peinture; comparable: boolean; comparer: boolean; setComparer: (v: boolean) => void }) {
  const [mot, setMot] = useState('');
  const [image, setImage] = useState<Blob | null>(null);
  // Prête d'avance : le téléphone n'accepte d'enregistrer que juste après un appui.
  useEffect(() => {
    let parti = false;
    enBlob(peinture.image(2400, lireCouleurs(), () => true), 0.95).then((b) => { if (!parti) setImage(b); }, () => { if (!parti) setMot("Je n'arrive pas à préparer l'image."); });
    return () => { parti = true; };
  }, [peinture]);
  const garder = useCallback(async () => {
    if (!image) return;
    const issue = await enregistrerFichier(image, nomDeFichier(fiche.titre));
    setMot(issue === 'fait' ? "C'est fait." : issue === 'annule' ? '' : "Je n'arrive pas à enregistrer l'image ici. Ouvre le jeu dans ton navigateur pour la garder.");
  }, [image, fiche.titre]);
  return (
    <footer className="outils fin">
      <p className="grand">{bravo(fiche.id)}</p>
      <p className="doux" role="status">{mot || `${entree(fiche.modele)?.phrase ?? 'Tout est en couleurs.'} ${fiche.zones} zones, posées une à une.`}</p>
      <div className="ligne">
        <button className="bouton plein" disabled={!image} onClick={garder}>Garder l'image</button>
        {comparable && <button className="bouton" aria-pressed={comparer} onClick={() => setComparer(!comparer)}>{comparer ? 'Revenir au dessin' : 'Comparer'}</button>}
      </div>
    </footer>
  );
}

/** La photo d'origine et le coloriage, de part et d'autre d'une limite que l'on fait glisser. */
function Comparer({ original, peinture }: { original: Blob; peinture: Peinture }) {
  const [x, setX] = useState(50);
  const photo = useUrl(original);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const i = peinture.image(1600, lireCouleurs(), () => true), el = ref.current!;
    el.width = i.width; el.height = i.height;
    el.getContext('2d')!.drawImage(i, 0, 0);
  }, [peinture]);
  const { largeur, hauteur } = peinture.c;
  return (
    <div className="comparer">
      <div className="photo" style={{ aspectRatio: `${largeur} / ${hauteur}`, '--r': largeur / hauteur } as React.CSSProperties}>
        <canvas ref={ref} />
        <img src={photo} alt="Image d'origine" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }} />
        <i className="limite" style={{ left: `${x}%` }} />
        <input id="limite" type="range" min="0" max="100" step="0.5" value={x} onChange={(e) => setX(+e.target.value)} aria-label="Limite entre l'image d'origine et le coloriage" />
      </div>
    </div>
  );
}
