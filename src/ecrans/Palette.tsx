import { useEffect, useRef } from 'react';
import type { Partie } from '../jeu/partie';
import { css, luminance, nuancer, type RVB } from '../jeu/peinture';
import { reveiller, retours } from '../jeu/retours';

const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const Bille = ({ c }: { c: RVB }) => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="19" fill={css(nuancer(c, -0.34))} />
    <circle cx="20" cy="18.3" r="17.3" fill={css(c)} />
    <path d="M6 23a14.5 14.5 0 0 0 28 0 15.5 15.5 0 0 1-28 0Z" fill="#fff" opacity=".13" />
    <ellipse cx="13.5" cy="10.5" rx="5.6" ry="3.3" fill="#fff" opacity={luminance(c) > 0.85 ? 0.95 : 0.62} transform="rotate(-34 13.5 10.5)" />
  </svg>
);

/** Le papier froissé qui reste quand la bille est finie. */
const Papier = ({ c }: { c: RVB }) => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <path d="M5 13l9 4 3-7 6 5 7-4 1 8 5 4-7 4 1 7-8-3-5 5-3-7-9 1 4-8z" fill={css(nuancer(c, luminance(c) < 0.3 ? 0.3 : 0))} opacity=".72" />
    <path d="M14 17l6 5 10-3M20 22l-2 8M20 22l3-7" fill="none" stroke={css(nuancer(c, luminance(c) < 0.3 ? 0.6 : -0.4))} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/** Boîte de couleurs : chaque bille fond à mesure qu'on s'en sert. `refus` désigne la bille qu'attendait la dernière zone touchée. */
export function Palette({ partie, refus }: { partie: Partie; refus: { couleur: number } | null }) {
  const rail = useRef<HTMLDivElement>(null);
  const { active } = partie, faites = partie.ordre.length;
  const premiere = useRef(true), avant = useRef(faites);
  const amener = (i: number, saute = calme()) => {
    const r = rail.current, p = r?.children[i] as HTMLElement | undefined;
    if (r && p) r.scrollTo({ left: p.offsetLeft - r.clientWidth / 2 + p.offsetWidth / 2, behavior: saute ? 'auto' : 'smooth' });
  };
  const animer = (i: number, images: Keyframe[], duration: number) => {
    if (!calme()) rail.current?.children[i]?.querySelector('.alveole')?.animate(images, { duration, easing: 'ease-out' });
  };

  useEffect(() => { amener(active, premiere.current || calme()); premiere.current = false; }, [active]);

  // La bille s'écrase puis rebondit à chaque zone posée ; finie, elle éclate en papier froissé.
  useEffect(() => {
    if (faites <= avant.current) { avant.current = faites; return; }
    avant.current = faites;
    const i = partie.coloriage.zones[partie.ordre[faites - 1]].couleur;
    if (partie.reste(i)) animer(i, [{ transform: 'scale(1.16,.8)' }, { transform: 'scale(.92,1.12)', offset: 0.4 }, { transform: 'scale(1.04,.97)', offset: 0.7 }, { transform: 'none' }], 320);
    else animer(i, [{ transform: 'scale(.5) rotate(-50deg)' }, { transform: 'scale(1.4) rotate(14deg)', offset: 0.45 }, { transform: 'scale(.92) rotate(-5deg)', offset: 0.75 }, { transform: 'none' }], 560);
  }, [faites, partie]);

  useEffect(() => {
    if (!refus) return;
    const r = rail.current, p = r?.children[refus.couleur] as HTMLElement | undefined;
    // Déjà visible, la bille reste à sa place : on la cherche mieux des yeux si rien d'autre ne bouge.
    if (r && p && (p.offsetLeft < r.scrollLeft || p.offsetLeft + p.offsetWidth > r.scrollLeft + r.clientWidth)) amener(refus.couleur);
    animer(refus.couleur, [0, -7, 7, -5, 4, 0].map((x) => ({ transform: `translateX(${x}px) rotate(${x * 1.6}deg)` })), 460);
  }, [refus]);

  return (
    <div className="boite">
      <div ref={rail} className="palette" role="group" aria-label="Couleurs">
        {partie.coloriage.palette.map((couleur, i) => {
          const c = couleur as RVB, reste = partie.reste(i), part = partie.faites[i] / partie.total[i];
          return (
            <button key={i} className="pastille" aria-pressed={i === active && reste > 0} disabled={!reste}
              onClick={() => { reveiller(); if (i !== active) retours.choix(); partie.choisir(i); }}
              aria-label={`Couleur ${i + 1}${partie.coloriage.noms ? `, ${partie.coloriage.noms[i]}` : ''}, ${reste ? `reste ${reste}` : 'terminée'}`}>
              <span className="alveole">
                <svg className="tour" viewBox="0 0 52 52" aria-hidden="true">
                  <circle className="creux" cx="26" cy="26" r="24" />
                  {part > 0 && reste > 0 && <circle className="anneau" cx="26" cy="26" r="24" pathLength="100" strokeDasharray={`${part * 100} 100`} />}
                </svg>
                <span className="bonbon" style={reste ? { transform: `scale(${(1 - 0.48 * part).toFixed(3)})` } : undefined}>{reste ? <Bille c={c} /> : <Papier c={c} />}</span>
              </span>
              <b>{i + 1}</b>
            </button>
          );
        })}
      </div>
    </div>
  );
}
