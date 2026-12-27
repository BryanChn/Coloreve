import { useEffect, useRef } from 'react';
import { css, nuancer, type RVB } from '../jeu/peinture';

/** Une bille de couleur, comme dans la palette. */
function bille(g: CanvasRenderingContext2D, x: number, y: number, r: number, c: RVB) {
  const rond = (X: number, Y: number, R: number, teinte: string) => { g.fillStyle = teinte; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill(); };
  rond(x, y, r, css(nuancer(c, -0.32)));
  rond(x, y - r * 0.09, r * 0.91, css(c));
  g.fillStyle = 'rgba(255,250,240,.6)';
  g.beginPath(); g.ellipse(x - r * 0.34, y - r * 0.48, r * 0.27, r * 0.16, -0.6, 0, 7); g.fill();
}

/** Les couleurs du dessin tombent en pluie et rebondissent, une seule fois. */
export function Pluie({ palette, finie }: { palette: RVB[]; finie: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const arret = useRef(finie);
  arret.current = finie;
  useEffect(() => {
    const el = ref.current!, g = el.getContext('2d')!, k = Math.min(2, devicePixelRatio || 1), L = innerWidth, H = innerHeight;
    el.width = L * k; el.height = H * k;
    g.scale(k, k);
    let billes = Array.from({ length: 64 }, (_, i) => ({
      x: Math.random() * L, y: -20 - Math.random() * H * 0.9, r: 7 + Math.random() * 12, vx: (Math.random() - 0.5) * 130, vy: 120, bonds: 0, c: palette[i % palette.length],
    }));
    let image = 0, avant = performance.now();
    const pas = (t: number) => {
      const dt = Math.min(0.034, Math.max(0, (t - avant) / 1000));
      avant = t;
      g.clearRect(0, 0, L, H);
      for (const b of billes) {
        b.vy += 1150 * dt; b.y += b.vy * dt; b.x += b.vx * dt;
        if (b.y > H - b.r && b.vy > 0 && b.bonds < 2) { b.y = H - b.r; b.vy *= -0.5; b.bonds++; }
        bille(g, b.x, b.y, b.r, b.c);
      }
      billes = billes.filter((b) => b.y < H + 40);
      if (billes.length) image = requestAnimationFrame(pas); else arret.current();
    };
    image = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(image);
  }, [palette]);
  return <canvas ref={ref} className="pluie" aria-hidden="true" />;
}
