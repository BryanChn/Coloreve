import { useEffect, useRef, useState, type PointerEvent as Pointeur } from 'react';
import { demander } from '../conversion/demander';
import type { Cadre, Niveau, Reglage, Resultat } from '../conversion/types';
import { enBlob, lireCouleurs, Peinture } from '../jeu/peinture';
import { usePiece } from '../piece';
import { aller, retour } from '../route';
import { creer } from '../stockage';
import { Choix, Icone, useUrl } from './communs';
import { COTE_VIGNETTE } from './Colorier';

const ENTIER: Cadre = { x: 0, y: 0, l: 1, h: 1 };
const cle = (c: Cadre, n: Niveau, r: Reglage | 'auto') => [c.x, c.y, c.l, c.h, n, r].join();

export function Importer({ image, changer }: { image: Blob; changer: (f: Blob) => void }) {
  const url = useUrl(image);
  const [cadre, setCadre] = useState(ENTIER);
  const [etape, setEtape] = useState<'cadrer' | 'regler'>('cadrer');
  const [illisible, setIllisible] = useState(false);
  useEffect(() => { setCadre(ENTIER); setEtape('cadrer'); setIllisible(false); }, [image]);

  return (
    <main className="importer">
      <header className="barre">
        <button className="rond" aria-label="Retour" onClick={() => (etape === 'regler' ? setEtape('cadrer') : retour())}><Icone nom="retour" /></button>
        <h1>{etape === 'cadrer' ? 'Recadrer' : 'Ton coloriage'}</h1>
      </header>
      {illisible ? (
        <>
          <section className="vide"><p className="grand" role="alert">Je n'arrive pas à lire cette image.</p><p className="doux">Essaie avec une autre.</p></section>
          <footer className="pied"><Autre changer={changer} plein /></footer>
        </>
      ) : etape === 'cadrer' ? (
        <Recadrer url={url!} cadre={cadre} setCadre={setCadre} illisible={() => setIllisible(true)} suivant={() => setEtape('regler')} />
      ) : (
        <Regler image={image} cadre={cadre} recadrer={() => setEtape('cadrer')} illisible={() => setIllisible(true)} />
      )}
    </main>
  );
}

const Autre = ({ changer, plein }: { changer: (f: Blob) => void; plein?: boolean }) => (
  <label className={plein ? 'bouton plein' : 'bouton'}>Une autre image
    <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) changer(f); }} />
  </label>
);

// --- Recadrage ---

/** Plus petit côté du cadre, en proportion de l'image. */
const MINI = 0.12;
const limiter = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function Recadrer({ url, cadre, setCadre, suivant, illisible }: { url: string; cadre: Cadre; setCadre: (c: Cadre) => void; suivant: () => void; illisible: () => void }) {
  const [taille, setTaille] = useState<{ l: number; h: number } | null>(null);
  const boite = useRef<HTMLDivElement>(null);
  const prise = useRef<{ coin: string; x: number; y: number; c: Cadre } | null>(null);

  const saisir = (coin: string) => (e: Pointeur<HTMLElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    prise.current = { coin, x: e.clientX, y: e.clientY, c: cadre };
  };
  const tirer = (e: Pointeur<HTMLElement>) => {
    const p = prise.current, r = boite.current?.getBoundingClientRect();
    if (!p || !r) return;
    const dx = (e.clientX - p.x) / r.width, dy = (e.clientY - p.y) / r.height, { x, y, l, h } = p.c;
    if (p.coin === 'tout') return setCadre({ l, h, x: limiter(x + dx, 0, 1 - l), y: limiter(y + dy, 0, 1 - h) });
    let g = x, d = x + l, ht = y, b = y + h;
    if (p.coin.includes('g')) g = limiter(x + dx, 0, d - MINI); else d = limiter(x + l + dx, g + MINI, 1);
    if (p.coin.includes('h')) ht = limiter(y + dy, 0, b - MINI); else b = limiter(y + h + dy, ht + MINI, 1);
    setCadre({ x: g, y: ht, l: d - g, h: b - ht });
  };
  const lacher = () => { prise.current = null; };
  /** Plus grand cadre au format voulu, autour du centre actuel. */
  const format = (rapport: number) => {
    if (!taille) return;
    const r = rapport * (taille.h / taille.l), l = Math.min(1, r), h = l / r;
    setCadre({ l, h, x: limiter(cadre.x + cadre.l / 2 - l / 2, 0, 1 - l), y: limiter(cadre.y + cadre.h / 2 - h / 2, 0, 1 - h) });
  };
  const pc = (v: number) => `${v * 100}%`;

  return (
    <>
      <div className="plan">
        <div ref={boite} className="photo" style={taille ? { aspectRatio: `${taille.l} / ${taille.h}`, '--r': taille.l / taille.h } as React.CSSProperties : undefined}>
          <img src={url} alt="Image à recadrer" draggable={false} onError={illisible}
            onLoad={(e) => setTaille({ l: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} />
          {taille && (
            <div className="cadre" style={{ left: pc(cadre.x), top: pc(cadre.y), width: pc(cadre.l), height: pc(cadre.h) }}
              onPointerDown={saisir('tout')} onPointerMove={tirer} onPointerUp={lacher} onPointerCancel={lacher}>
              {['hg', 'hd', 'bg', 'bd'].map((c) => <i key={c} className={`coin ${c}`} onPointerDown={saisir(c)} onPointerMove={tirer} onPointerUp={lacher} onPointerCancel={lacher} />)}
            </div>
          )}
        </div>
      </div>
      <footer className="reglages">
        <p className="doux">Tire les coins pour garder ce que tu veux colorier.</p>
        <div className="rayons centre">
          <button onClick={() => setCadre(ENTIER)}>Entière</button>
          <button onClick={() => format(3 / 4)}>Portrait</button>
          <button onClick={() => format(1)}>Carré</button>
        </div>
        <button className="bouton plein" disabled={!taille} onClick={suivant}>Continuer</button>
      </footer>
    </>
  );
}

// --- Niveau, type d'image, aperçu ---

function Regler({ image, cadre, recadrer, illisible }: { image: Blob; cadre: Cadre; recadrer: () => void; illisible: () => void }) {
  const piece = usePiece();
  const [niveau, setNiveau] = useState<Niveau>('normal');
  const [reglage, setReglage] = useState<Reglage | 'auto'>('auto');
  const [colorie, setColorie] = useState(false);
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [part, setPart] = useState(0);
  const [rate, setRate] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const garde = useRef(new Map<string, Resultat>());
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const k = cle(cadre, niveau, reglage), deja = garde.current.get(k);
    if (deja) { setResultat(deja); return; }
    setResultat(null);
    setPart(0);
    const d = demander(image, { niveau, reglage }, cadre, setPart);
    let annule = false;
    d.resultat.then((r) => {
      if (annule) return;
      garde.current.set(k, r);
      garde.current.set(cle(cadre, niveau, r.coloriage.reglage), r);
      setResultat(r);
    }, () => { if (!annule) illisible(); });
    return () => { annule = true; d.annuler(); };
  }, [image, cadre, niveau, reglage, illisible]);

  useEffect(() => {
    if (!resultat || !toile.current) return;
    const { coloriage: c } = resultat, p = new Peinture(c), t = lireCouleurs(), cote = 1400;
    const el = toile.current, place = el.parentElement!.getBoundingClientRect();
    const vu = Math.min((place.width - 40) / c.largeur, (place.height - 16) / c.hauteur);
    const r = p.image(cote, t, () => colorie, vu);
    const g = el.getContext('2d')!;
    el.width = r.width; el.height = r.height;
    g.drawImage(r, 0, 0);
    if (!colorie) {
      const e = cote / Math.max(c.largeur, c.hauteur);
      g.scale(e, e);
      p.chiffres(g, t, vu);
    }
  }, [resultat, colorie, piece]);

  const lancer = async () => {
    if (!resultat || occupe) return;
    setOccupe(true);
    setRate(false);
    try {
      const c = resultat.coloriage;
      const vignette = await enBlob(new Peinture(c).image(COTE_VIGNETTE, lireCouleurs(), () => false), 0.85);
      const jour = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
      const id = await creer({ titre: jour[0].toUpperCase() + jour.slice(1), niveau, reglage: c.reglage, vignette }, c, resultat.original);
      aller('c-' + id, true);
    } catch { setRate(true); setOccupe(false); }
  };

  const c = resultat?.coloriage;
  const petitVisage = c && c.visages > 0 && c.plusGrandVisage < 100;
  const doux = c && c.visages > 0 && !petitVisage && niveau === 'doux';
  return (
    <>
      <div className="plan">
        {c ? <canvas ref={toile} className="apercu" role="img" aria-label={colorie ? 'Aperçu terminé' : 'Aperçu à colorier'} onClick={() => setColorie(!colorie)} /> : (
          <div className="attente" role="status">
            <p className="grand">Je prépare ton coloriage…</p>
            <span className="avance"><i style={{ width: `${Math.max(4, part * 100)}%` }} /></span>
          </div>
        )}
      </div>
      <footer className="reglages">
        {c && <p className="doux">{c.zones.length} zones, {c.palette.length} couleurs. <button className="lien" onClick={() => setColorie(!colorie)}>{colorie ? 'Voir à colorier' : 'Voir une fois fini'}</button></p>}
        {petitVisage && <p className="conseil">Le visage est petit : on le reconnaîtra mieux de plus près. <button className="lien" onClick={recadrer}>Recadrer</button></p>}
        {doux && <p className="conseil">Pour un visage, Normal garde mieux les traits. <button className="lien" onClick={() => setNiveau('normal')}>Passer en Normal</button></p>}
        <Choix nom="Niveau" valeur={niveau} choisir={setNiveau} options={[['doux', 'Doux'], ['normal', 'Normal'], ['detaille', 'Détaillé']]} />
        <Choix nom="Type d'image" valeur={reglage === 'auto' ? c?.reglage ?? ('' as Reglage) : reglage} choisir={setReglage} options={[['photo', 'Photo'], ['dessin', 'Dessin']]} />
        {rate && <p role="alert">Je n'arrive pas à enregistrer ce coloriage. Il manque peut-être de la place sur le téléphone.</p>}
        <button className="bouton plein" disabled={!c || occupe} onClick={lancer}>Colorier</button>
      </footer>
    </>
  );
}
