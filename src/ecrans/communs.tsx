import { useEffect, useMemo, useRef, type ReactNode } from 'react';

const TRACES = {
  retour: <path d="M15 5l-7 7 7 7" />,
  soleil: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" /></>,
  lune: <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.500Z" />,
  entier: <path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4" />,
  plus: <path d="M6 12h.01M12 12h.01M18 12h.01" strokeWidth="2.6" />,
  boite: <><path d="M12 4v10M8 10.5l4 4 4-4" /><path d="M5 16v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3" /></>,
  coche: <path d="M5 12.500l4.5 4.500L19 7.5" />,
  coller: <><rect x="6" y="5" width="12" height="16" rx="2" /><path d="M9.5 5V3.500h5V5M9.5 11h5M9.5 15h5" /></>,
};
export const Icone = ({ nom }: { nom: keyof typeof TRACES }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{TRACES[nom]}</svg>
);

/** Une, deux ou trois barres pleines. */
export const IconeNiveau = ({ niveau }: { niveau: number }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true">
    {['M5.5 18v-2.5', 'M12 18v-6.500', 'M18.500 18V7'].map((d, i) => <path key={d} d={d} opacity={i < niveau ? 1 : 0.3} />)}
  </svg>
);

/** Adresse temporaire d'une image en mémoire, libérée quand elle ne sert plus. */
export function useUrl(blob: Blob | null | undefined): string | undefined {
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : undefined), [blob]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url;
}

/** Panneau qui monte du bas de l'écran, sous le pouce. */
export function Feuille({ titre, fermer, children }: { titre: string; fermer: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="feuille" aria-label={titre} onCancel={(e) => { e.preventDefault(); fermer(); }}
      onClick={(e) => { if (e.target === ref.current) fermer(); }}>
      <div className="feuille-corps"><h2>{titre}</h2>{children}</div>
    </dialog>
  );
}

export function Choix<T extends string>({ nom, valeur, options, choisir }: { nom: string; valeur: T; options: [T, string][]; choisir: (v: T) => void }) {
  return (
    <div className="choix" role="radiogroup" aria-label={nom}>
      {options.map(([v, texte]) => (
        <button key={v} type="button" role="radio" aria-checked={v === valeur} onClick={() => choisir(v)}>{texte}</button>
      ))}
    </div>
  );
}
