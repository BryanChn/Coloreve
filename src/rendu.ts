/** Dessin d'un coloriage dans un canvas. */
import type { Coloriage } from './conversion/types';

const chemin = (ctx: CanvasRenderingContext2D, p: Float32Array) => {
  ctx.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
};

/** `remplies` : zones déjà coloriées, ou 'toutes'. */
export function dessiner(ctx: CanvasRenderingContext2D, c: Coloriage, echelle: number, remplies: Set<number> | 'toutes') {
  ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, c.largeur, c.hauteur);
  ctx.lineJoin = 'round';
  c.zones.forEach((z, i) => {
    if (remplies !== 'toutes' && !remplies.has(i)) return;
    const couleur = `rgb(${c.palette[z.couleur].join(',')})`;
    ctx.beginPath();
    for (const b of z.boucles) { chemin(ctx, b); ctx.closePath(); }
    ctx.fillStyle = couleur;
    ctx.fill('evenodd');
    // Un liseré de la même couleur cache la fine ligne claire de l'anticrénelage.
    ctx.strokeStyle = couleur;
    ctx.lineWidth = 0.6;
    ctx.stroke();
  });
  if (remplies !== 'toutes') {
    ctx.beginPath();
    for (const f of c.frontieres) chemin(ctx, f);
    ctx.strokeStyle = '#8d8790';
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }
  if (c.traits.length) {
    ctx.beginPath();
    for (const t of c.traits) { chemin(ctx, t); ctx.closePath(); }
    ctx.fillStyle = '#1d1a20';
    ctx.fill('nonzero');
  }
  if (remplies !== 'toutes') {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#3b3640';
    c.zones.forEach((z, i) => {
      if (remplies.has(i)) return;
      ctx.font = `${Math.min(16, z.rayon * (z.couleur >= 9 ? 1.15 : 1.4))}px system-ui, sans-serif`;
      ctx.fillText(String(z.couleur + 1), z.x, z.y);
    });
  }
}
