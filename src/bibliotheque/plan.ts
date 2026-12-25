/**
 * Un dessin découpé d'avance, rangé en texte. Chaque pixel porte sa teinte, plus un signe qui sépare deux zones voisines
 * de même teinte (teinte + TEINTES x signe). On les note par paquets :
 * « comme la ligne du dessus » pendant n pixels, puis « telle valeur » pendant n pixels, et ainsi de suite.
 * Les zones changent peu d'une ligne à l'autre : une image d'un million de pixels tient en quelques dizaines de Ko.
 */
export const TEINTES = 32;

export function plier(couleurs: ArrayLike<number>, largeur: number): string {
  const n = couleurs.length, o: number[] = [], dessus = (i: number) => (i < largeur ? -1 : couleurs[i - largeur]);
  const nombre = (v: number) => { for (; v > 127; v >>>= 7) o.push((v & 127) | 128); o.push(v); };
  for (let i = 0; i < n;) {
    let j = i;
    while (j < n && couleurs[j] === dessus(j)) j++;
    nombre(j - i);
    if (j === n) break;
    let k = j;
    // La couleur s'arrête aussi là où la ligne du dessus redevient juste.
    while (k < n && couleurs[k] === couleurs[j] && couleurs[k] !== dessus(k)) k++;
    o.push(couleurs[j]); nombre(k - j);
    i = k;
  }
  let s = '';
  for (let i = 0; i < o.length; i += 4096) s += String.fromCharCode(...o.slice(i, i + 4096));
  return btoa(s);
}

export function deplier(plan: string, taille: number, largeur: number): Int32Array {
  const s = atob(plan), r = new Int32Array(taille);
  let p = 0, i = 0;
  const nombre = () => { let v = 0, d = 0, c; do { c = s.charCodeAt(p++); v |= (c & 127) << d; d += 7; } while (c > 127); return v; };
  while (i < taille) {
    for (let n = nombre(); n > 0; n--, i++) r[i] = r[i - largeur];
    if (i >= taille) break;
    const c = s.charCodeAt(p++);
    for (let n = nombre(); n > 0; n--) r[i++] = c;
  }
  return r;
}
