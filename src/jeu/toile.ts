/**
 * La feuille à colorier : dessin, gestes, animations.
 *
 * Deux images sont gardées en mémoire : `net`, l'écran tel qu'il est au repos, et `monde`, le dessin
 * entier un peu moins fin. Pendant un geste on ne fait que déplacer ces images ; on redessine net à l'arrêt.
 */
import type { Coloriage } from '../conversion/types';
import type { Partie } from './partie';
import { css, nuancer, POLICE, type Couleurs, type Peinture, type RVB } from './peinture';
import { retours, reveiller } from './retours';
import { zoneSous, zoneVisee } from './toucher';
import { borner, centrerSur, echelleEntiere, echelleMax, versCadrage, zoomer, type Cadre, type Vue } from './vue';

const DUREE = { tache: 720, eclat: 520, refus: 420, couleur: 1100, indice: 2200, fin: 1500, glisse: 480 };
const APPUI_LONG = 420;
/** Au-delà de ce déplacement (px), un appui devient un glissement. */
const TREMBLEMENT = 9;
/** Finesse de l'image `monde`, par rapport au dessin, et nombre de pixels à ne pas dépasser : un dessin géant ne doit pas remplir la mémoire. */
const FINESSE = 1.75, PIXELS_MONDE = 4.2e6;

interface Tache { zone: number; x: number; y: number; portee: number; phase: number; debut: number }
/** Gouttes projetées quand une zone se remplit, en pixels d'écran autour du doigt. */
interface Eclat { x: number; y: number; teinte: RVB; debut: number; gouttes: { a: number; loin: number; r: number }[] }
interface Couche { toile: HTMLCanvasElement; g: CanvasRenderingContext2D }
const couche = (): Couche => { const toile = document.createElement('canvas'); return { toile, g: toile.getContext('2d')! }; };

const ralentir = (t: number) => 1 - (1 - t) ** 3;

export class Toile {
  private readonly c: Coloriage;
  private readonly g: CanvasRenderingContext2D;
  private ecran: Cadre = { largeur: 1, hauteur: 1 };
  private dpr = 1;
  private vue: Vue = { e: 1, x: 0, y: 0 };
  private max = 1;
  private prete = false;
  private readonly finesse: number;

  private net = { fond: couche(), encre: couche(), vue: { e: 0, x: 0, y: 0 } as Vue, frais: false };
  private monde = { fond: couche(), encre: couche(), frais: false };

  private taches: Tache[] = [];
  private refus: { zone: number; debut: number } | null = null;
  private eclats: Eclat[] = [];
  private lueur: { couleur: number; x: number; y: number; debut: number } | null = null;
  private indice: { zone: number; debut: number } | null = null;
  private dernierIndice = -1;
  private fin: number | null = null;
  private glisse: { de: Vue; vers: Vue; debut: number } | null = null;

  private doigts = new Map<number, { x: number; y: number }>();
  private appui: { x: number; y: number } | null = null;
  private minuterieLongue = 0;
  private minuterieNet = 0;
  private minuterieMonde = 0;
  private image = 0;
  private activeVue: number;
  private reperes = false;
  private observateur: ResizeObserver;
  private calme = matchMedia('(prefers-reduced-motion: reduce)');
  private ecoutes = new AbortController();

  constructor(
    private readonly el: HTMLCanvasElement,
    private readonly partie: Partie,
    private readonly peinture: Peinture,
    private couleurs: Couleurs,
    private readonly evenements: { finie: () => void; refus: (couleur: number) => void; cadrageChange: () => void },
  ) {
    this.c = partie.coloriage;
    this.finesse = Math.min(FINESSE, Math.sqrt(PIXELS_MONDE / (this.c.largeur * this.c.hauteur)));
    this.g = el.getContext('2d')!;
    this.activeVue = partie.active;
    const o = { signal: this.ecoutes.signal };
    el.addEventListener('pointerdown', this.poser, o);
    el.addEventListener('pointermove', this.bouger, o);
    el.addEventListener('pointerup', this.lever, o);
    el.addEventListener('pointercancel', this.annuler, o);
    el.addEventListener('contextmenu', (e) => e.preventDefault(), o);
    el.addEventListener('wheel', this.molette, { ...o, passive: false });
    this.observateur = new ResizeObserver(() => this.mesurer());
    this.observateur.observe(el);
    const desabonner = partie.abonner(this.partieChange);
    this.ecoutes.signal.addEventListener('abort', desabonner);
    // Les chiffres attendent la bonne police.
    void document.fonts?.load(`700 16px ${POLICE}`, '0123456789').then(() => this.demander()).catch(() => {});
  }

  detruire() {
    this.ecoutes.abort();
    this.observateur.disconnect();
    cancelAnimationFrame(this.image);
    clearTimeout(this.minuterieLongue); clearTimeout(this.minuterieNet); clearTimeout(this.minuterieMonde);
    // Certains téléphones gardent longtemps la mémoire d'un canvas abandonné.
    for (const k of [this.net.fond, this.net.encre, this.monde.fond, this.monde.encre]) k.toile.width = k.toile.height = 0;
  }

  changerCouleurs(t: Couleurs) { this.couleurs = t; this.perimer(); }

  /** Allume ou éteint les zones de la couleur en main. */
  changerReperes(oui: boolean) { if (oui !== this.reperes) { this.reperes = oui; this.perimer(); } }
  /** Couleur dont les zones sont allumées, -1 si les repères sont éteints. */
  private get allumee() { return this.reperes ? this.partie.active : -1; }

  // --- Vue ---

  private mesurer() {
    const r = this.el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const cadrage = this.prete ? this.cadrage() : this.partie.cadrage;
    this.ecran = { largeur: r.width, hauteur: r.height };
    this.dpr = Math.min(3, Math.max(1, devicePixelRatio || 1));
    this.el.width = Math.round(r.width * this.dpr);
    this.el.height = Math.round(r.height * this.dpr);
    this.max = echelleMax(this.ecran, this.c, Math.min(...this.c.zones.map((z) => z.rayon)));
    const min = echelleEntiere(this.ecran, this.c);
    this.vue = this.borner(cadrage && cadrage.zoom > 1.01 ? centrerSur(cadrage.cx, cadrage.cy, cadrage.zoom * min, this.ecran) : { e: min, x: 0, y: 0 });
    this.glisse = null;
    this.prete = true;
    this.perimer();
    // Changer la taille d'un canvas l'efface : on redessine avant que l'écran ne se rafraîchisse.
    this.dessiner();
  }

  private borner(v: Vue) { return borner(v, this.ecran, this.c, this.max); }
  private cadrage() { return versCadrage(this.vue, this.ecran, this.c); }

  private vueChange() {
    this.vue = this.borner(this.vue);
    clearTimeout(this.minuterieNet);
    this.minuterieNet = window.setTimeout(() => { this.net.frais = false; this.demander(); }, 120);
    this.demander();
  }

  private allerVers(v: Vue) {
    const vers = this.borner(v);
    if (this.calme.matches) { this.vue = vers; this.arrivee(); return; }
    this.glisse = { de: { ...this.vue }, vers, debut: performance.now() };
    this.demander();
  }
  private arrivee() {
    this.glisse = null;
    this.net.frais = false;
    this.garderCadrage();
    this.demander();
  }
  private garderCadrage() {
    this.partie.cadrage = this.cadrage();
    this.evenements.cadrageChange();
  }

  toutVoir() { this.allerVers({ e: echelleEntiere(this.ecran, this.c), x: 0, y: 0 }); }

  donnerIndice() {
    const cx = (this.ecran.largeur / 2 - this.vue.x) / this.vue.e, cy = (this.ecran.hauteur / 2 - this.vue.y) / this.vue.e;
    const zone = this.partie.indice(cx, cy, this.dernierIndice);
    if (zone < 0) return;
    this.dernierIndice = zone;
    const z = this.c.zones[zone], b = this.peinture.boites[zone];
    // Assez près pour toucher la zone, assez loin pour la voir en entier.
    const voulu = Math.max(24 / z.rayon, this.vue.e);
    const large = 0.8 * Math.min(this.ecran.largeur / (b.x1 - b.x0), this.ecran.hauteur / (b.y1 - b.y0));
    const e = Math.min(this.max, Math.max(Math.min(voulu, large), Math.min(voulu, 16 / z.rayon)));
    this.allerVers(centrerSur(z.x, z.y, e, this.ecran));
    this.indice = { zone, debut: performance.now() + (this.calme.matches ? 0 : 300) };
    this.demander();
  }

  // --- Gestes ---

  private position(e: PointerEvent | WheelEvent) {
    const r = this.el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  private dessinSous(p: { x: number; y: number }): [number, number] {
    return [(p.x - this.vue.x) / this.vue.e, (p.y - this.vue.y) / this.vue.e];
  }

  private poser = (e: PointerEvent) => {
    if (e.button > 0) return;
    try { this.el.setPointerCapture(e.pointerId); } catch { /* doigt déjà levé */ }
    reveiller();
    const p = this.position(e);
    this.doigts.set(e.pointerId, p);
    if (this.glisse) { this.glisse = null; this.vueChange(); }
    clearTimeout(this.minuterieLongue);
    if (this.doigts.size > 1) { this.appui = null; return; }
    this.appui = p;
    this.minuterieLongue = window.setTimeout(() => {
      if (!this.appui) return;
      this.appui = null;
      const z = zoneSous(this.c, ...this.dessinSous(p));
      if (z >= 0 && !this.partie.remplies[z]) { this.partie.choisir(this.c.zones[z].couleur); retours.choix(); }
    }, APPUI_LONG);
  };

  private bouger = (e: PointerEvent) => {
    const avant = this.doigts.get(e.pointerId);
    if (!avant) return;
    const p = this.position(e);
    if (this.appui) {
      if (Math.hypot(p.x - this.appui.x, p.y - this.appui.y) < TREMBLEMENT) return;
      this.appui = null;
      clearTimeout(this.minuterieLongue);
    }
    const autres = [...this.doigts].filter(([id]) => id !== e.pointerId).map(([, q]) => q);
    if (autres.length) {
      // Deux doigts : chacun compte pour moitié dans le déplacement, l'écart donne le zoom.
      const o = autres[0];
      const d0 = Math.hypot(avant.x - o.x, avant.y - o.y), d1 = Math.hypot(p.x - o.x, p.y - o.y);
      this.vue.x += (p.x - avant.x) / 2; this.vue.y += (p.y - avant.y) / 2;
      if (d0 > 8) this.vue = zoomer(this.vue, (p.x + o.x) / 2, (p.y + o.y) / 2, d1 / d0, this.max, echelleEntiere(this.ecran, this.c));
    } else {
      this.vue.x += p.x - avant.x; this.vue.y += p.y - avant.y;
    }
    this.doigts.set(e.pointerId, p);
    this.vueChange();
  };

  private lever = (e: PointerEvent) => {
    clearTimeout(this.minuterieLongue);
    this.doigts.delete(e.pointerId);
    if (this.appui) { const p = this.appui; this.appui = null; this.toucher(p); } else if (!this.doigts.size) this.finGeste();
  };
  private annuler = (e: PointerEvent) => {
    clearTimeout(this.minuterieLongue);
    this.doigts.delete(e.pointerId);
    this.appui = null;
    if (!this.doigts.size) this.finGeste();
  };
  /** Si les doigts étaient déjà immobiles, plus rien d'autre ne demanderait l'image nette. */
  private finGeste() { this.garderCadrage(); this.demander(); }
  private molette = (e: WheelEvent) => {
    e.preventDefault();
    const p = this.position(e);
    this.vue = zoomer(this.vue, p.x, p.y, Math.exp(-e.deltaY * 0.002), this.max, echelleEntiere(this.ecran, this.c));
    this.vueChange();
    this.garderCadrage();
  };

  private toucher(p: { x: number; y: number }) {
    if (this.partie.finie) return;
    const vise = zoneVisee(this.partie, ...this.dessinSous(p), this.vue.e);
    if (vise.zone < 0 || this.partie.remplies[vise.zone]) return;
    const maintenant = performance.now(), couleur = this.c.zones[vise.zone].couleur;
    if (couleur !== this.partie.active) { this.refus = { zone: vise.zone, debut: maintenant }; retours.refus(); this.evenements.refus(couleur); this.demander(); return; }
    const b = this.peinture.boites[vise.zone];
    const portee = Math.max(...[b.x0, b.x1].flatMap((x) => [b.y0, b.y1].map((y) => Math.hypot(x - vise.x, y - vise.y))));
    // La tache est créée avant de remplir : l'abonné sait ainsi que la zone est encore en train de se peindre.
    this.taches.push({ zone: vise.zone, x: vise.x, y: vise.y, portee, phase: Math.random() * 6, debut: this.calme.matches ? -Infinity : maintenant });
    if (this.indice?.zone === vise.zone) this.indice = null;
    const effet = this.partie.remplir(vise.zone);
    const calme = this.calme.matches, couleurs = this.c.palette.length, finies = this.c.palette.filter((_, i) => !this.partie.reste(i)).length;
    if (effet === 'couleurFinie') retours.couleur(finies, couleurs); else retours.zone(finies, couleurs);
    if (!calme) {
      const depart = Math.random() * 6;
      this.eclats.push({ x: vise.x, y: vise.y, teinte: this.c.palette[couleur] as RVB, debut: maintenant,
        gouttes: Array.from({ length: 9 }, (_, i) => ({ a: depart + (i / 9) * 2 * Math.PI + Math.random() * 0.5, loin: 26 + Math.random() * 30, r: 2.5 + Math.random() * 3.5 })) });
      if (effet === 'couleurFinie') this.lueur = { couleur, x: vise.x, y: vise.y, debut: maintenant + 180 };
    }
    if (effet === 'fini') {
      const attente = calme ? 0 : DUREE.tache;
      const s = this.ecoutes.signal;
      setTimeout(() => {
        if (s.aborted) return;
        this.toutVoir();
        if (!calme) this.fin = performance.now() + DUREE.glisse * 0.6;
        setTimeout(() => { if (!s.aborted) this.evenements.finie(); }, calme ? 0 : DUREE.glisse + DUREE.fin * 0.7);
      }, attente);
    }
    this.demander();
  }

  // --- Dessin ---

  private partieChange = () => {
    if (this.partie.active !== this.activeVue) { this.activeVue = this.partie.active; this.indice = null; if (this.reperes) this.perimer(); }
    this.demander();
  };
  private perimer() { this.net.frais = this.monde.frais = false; this.demander(); }
  private demander() { if (!this.image && this.prete) this.image = requestAnimationFrame(() => { this.image = 0; this.dessiner(); }); }

  private pleine = (i: number) => !!this.partie.remplies[i] && !this.taches.some((t) => t.zone === i);

  private refaireNet() {
    const n = this.net, { e, x, y } = this.vue, k = this.dpr;
    for (const { toile, g } of [n.fond, n.encre]) {
      if (toile.width !== this.el.width || toile.height !== this.el.height) { toile.width = this.el.width; toile.height = this.el.height; }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, toile.width, toile.height);
      g.setTransform(e * k, 0, 0, e * k, x * k, y * k);
    }
    this.peinture.scene(n.fond.g, this.couleurs, e, this.pleine, this.allumee,
      { x0: -x / e, y0: -y / e, x1: (this.ecran.largeur - x) / e, y1: (this.ecran.hauteur - y) / e });
    this.peinture.encre(n.encre.g, this.couleurs);
    n.vue = { e, x, y };
    n.frais = true;
  }

  private refaireMonde() {
    const m = this.monde, w = Math.round(this.c.largeur * this.finesse), h = Math.round(this.c.hauteur * this.finesse);
    for (const { toile, g } of [m.fond, m.encre]) {
      if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h; }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, w, h);
      g.setTransform(w / this.c.largeur, 0, 0, h / this.c.hauteur, 0, 0);
    }
    this.peinture.scene(m.fond.g, this.couleurs, this.finesse, this.pleine, this.allumee);
    this.peinture.encre(m.encre.g, this.couleurs);
    m.frais = true;
  }

  /** Une tache a fini de s'étendre : on l'ajoute aux images gardées, sans tout redessiner. */
  private secher(zone: number) {
    // Même périmées, ces images servent encore pendant un geste : la zone ne doit pas y redevenir vide.
    for (const [g, e] of [[this.net.fond.g, this.net.vue.e], [this.monde.fond.g, this.finesse]] as const) {
      if (!e) continue;
      g.lineJoin = 'round';
      this.peinture.couleur(g, zone, e);
      const vides = this.peinture.voisines[zone].filter((v) => !this.pleine(v));
      for (const active of [false, true]) for (const v of vides) if ((this.c.zones[v].couleur === this.allumee) === active) this.peinture.vide(g, v, active, this.couleurs, e);
    }
  }

  private dessiner() {
    if (!this.prete) return;
    const t = performance.now(), { g } = this, k = this.dpr;
    if (this.glisse) {
      const { de, vers, debut } = this.glisse, p = Math.min(1, (t - debut) / DUREE.glisse), q = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2;
      // On interpole le centre et le logarithme du zoom : le mouvement paraît régulier.
      const e = de.e * (vers.e / de.e) ** q, demi = { x: this.ecran.largeur / 2, y: this.ecran.hauteur / 2 };
      const f = Math.abs(vers.e - de.e) < 1e-6 ? q : (e - de.e) / (vers.e - de.e);
      const u = Math.abs(vers.e - de.e) < 1e-6 ? f : (f * vers.e) / e;
      const centre = (v: Vue, a: 'x' | 'y') => (demi[a] - v[a]) / v.e;
      const cx = centre(de, 'x') + (centre(vers, 'x') - centre(de, 'x')) * u, cy = centre(de, 'y') + (centre(vers, 'y') - centre(de, 'y')) * u;
      this.vue = p >= 1 ? vers : { e, x: demi.x - cx * e, y: demi.y - cy * e };
      if (p >= 1) this.arrivee();
    }

    const seches = this.taches.filter((q) => t - q.debut >= DUREE.tache);
    if (seches.length) {
      this.taches = this.taches.filter((q) => !seches.includes(q));
      for (const s of seches) this.secher(s.zone);
    }
    const enMouvement = this.glisse || this.doigts.size > 0 && !this.appui;
    if (!this.net.frais && (!enMouvement || !this.net.vue.e)) this.refaireNet();
    if (!this.monde.frais) {
      clearTimeout(this.minuterieMonde);
      // Ce travail attend un moment libre : il ne sert qu'au prochain geste.
      this.minuterieMonde = window.setTimeout(() => { if (!this.monde.frais) { this.refaireMonde(); this.demander(); } }, 160);
    }

    const { e, x, y } = this.vue, nv = this.net.vue;
    const meme = nv.e === e && nv.x === x && nv.y === y;
    const poser = (quoi: 'fond' | 'encre') => {
      if (!meme && this.monde.fond.toile.width > 1) {
        g.setTransform(k, 0, 0, k, x * k, y * k);
        g.drawImage(this.monde[quoi].toile, 0, 0, this.c.largeur * e, this.c.hauteur * e);
      }
      // Trop agrandie ou trop réduite, l'image de l'écran n'apporte plus rien.
      const r = e / nv.e;
      if (meme) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.net[quoi].toile, 0, 0); }
      else if (quoi === 'fond' || this.peinture.aDesTraits) {
        // Les traits sont transparents : superposer les deux images les épaissirait, on n'en garde qu'une.
        if (quoi === 'encre' && this.monde.frais) return;
        g.setTransform(r, 0, 0, r, (x - nv.x * r) * k, (y - nv.y * r) * k);
        g.drawImage(this.net[quoi].toile, 0, 0);
      }
    };
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.el.width, this.el.height);
    poser('fond');

    const dessin = () => g.setTransform(e * k, 0, 0, e * k, x * k, y * k);
    dessin();
    for (const q of this.taches) this.etaler(q, (t - q.debut) / DUREE.tache);
    if (this.lueur) this.briller(t);
    if (this.indice) this.respirer(t);
    if (this.peinture.aDesTraits) poser('encre');
    dessin();
    this.ecrireChiffres(t);
    if (this.fin !== null) this.monter(t);
    this.eclabousser(t);

    if (this.taches.length || this.eclats.length || this.lueur || this.indice || this.refus || this.glisse || this.fin !== null) this.demander();
  }

  /** La couleur part du doigt et gagne toute la zone, avec un bord irrégulier et plus dense. */
  private etaler(q: Tache, part: number) {
    const { g } = this, chemin = this.peinture.chemins[q.zone], teinte = this.c.palette[this.c.zones[q.zone].couleur] as RVB;
    const avance = ralentir(Math.max(0, part)), R = q.portee * 1.3 * avance;
    const tache = new Path2D();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * 2 * Math.PI, r = R * (1 + 0.11 * Math.sin(3 * a + q.phase) + 0.07 * Math.sin(7 * a - 2 * q.phase) + 0.03 * Math.sin(13 * a));
      tache.lineTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r);
    }
    tache.closePath();
    g.save();
    // La zone s'écrase puis rebondit pendant que la couleur la gagne.
    this.gonfler(q.zone, 6, Math.sin(part * 3 * Math.PI) * (1 - part) ** 2);
    g.clip(chemin, 'evenodd');
    g.fillStyle = css(teinte);
    g.fill(tache);
    g.strokeStyle = css(nuancer(teinte, -0.4));
    g.globalAlpha = 0.45 * (1 - avance);
    g.lineWidth = Math.min(14, q.portee * 0.2);
    g.stroke(tache);
    g.restore();
  }

  /** Grossit une zone autour de son chiffre. Son bord ne bouge jamais de plus de `bord` pixels d'écran : une grande zone ne déborde pas. */
  private gonfler(zone: number, bord: number, force: number) {
    const z = this.c.zones[zone], b = this.peinture.boites[zone];
    const loin = Math.max(z.x - b.x0, b.x1 - z.x, z.y - b.y0, b.y1 - z.y) * this.vue.e;
    const k = 1 + Math.min(0.22, bord / Math.max(1, loin)) * force;
    this.g.translate(z.x, z.y);
    this.g.scale(k, k);
    this.g.translate(-z.x, -z.y);
  }

  /** Couleur terminée : une vague part du doigt et soulève ses zones une à une. */
  private briller(t: number) {
    const { couleur, x, y, debut } = this.lueur!, p = (t - debut) / DUREE.couleur, { g } = this;
    if (p >= 1) { this.lueur = null; return; }
    if (p < 0) return;
    const portee = Math.hypot(this.c.largeur, this.c.hauteur), teinte = css(this.c.palette[couleur] as RVB);
    this.c.zones.forEach((z, i) => {
      if (z.couleur !== couleur) return;
      const q = (p - (Math.hypot(z.x - x, z.y - y) / portee) * 0.6) / 0.4;
      if (q <= 0 || q >= 1) return;
      const haut = Math.sin(q * Math.PI);
      g.save();
      this.gonfler(i, 9, haut);
      g.fillStyle = teinte;
      g.fill(this.peinture.chemins[i], 'evenodd');
      g.globalAlpha = 0.5 * haut;
      g.fillStyle = '#fff6e0';
      g.fill(this.peinture.chemins[i], 'evenodd');
      g.restore();
    });
  }

  /** Quelques gouttes sautent autour du doigt, qui cache la zone au moment où elle se remplit. */
  private eclabousser(t: number) {
    this.eclats = this.eclats.filter((q) => t - q.debut < DUREE.eclat);
    const { g } = this, { e, x, y } = this.vue;
    if (this.eclats.length) g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    for (const q of this.eclats) {
      const p = Math.max(0, (t - q.debut) / DUREE.eclat), avance = ralentir(p);
      g.fillStyle = css(q.teinte);
      // Le liseré clair les détache d'un fond de la même couleur.
      g.strokeStyle = 'rgba(255,248,235,.85)';
      g.lineWidth = 1.2;
      for (const o of q.gouttes) {
        g.beginPath();
        g.arc(q.x * e + x + Math.cos(o.a) * o.loin * avance, q.y * e + y + Math.sin(o.a) * o.loin * avance + 14 * p * p, o.r * (1 - p * p), 0, 7);
        g.fill();
        g.stroke();
      }
    }
  }

  private respirer(t: number) {
    const { zone, debut } = this.indice!, { g } = this;
    if (t > debut + DUREE.indice) { this.indice = null; return; }
    if (t < debut) return;
    g.save();
    g.clip(this.peinture.chemins[zone], 'evenodd');
    g.strokeStyle = this.couleurs.indice;
    g.globalAlpha = this.calme.matches ? 1 : 0.35 + 0.65 * Math.abs(Math.sin((t - debut) / 350));
    g.lineWidth = 9 / this.vue.e;
    g.stroke(this.peinture.chemins[zone]);
    g.restore();
  }

  private ecrireChiffres(t: number) {
    if (this.partie.finie) return;
    const { g } = this, { e, x, y } = this.vue, active = this.allumee;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (this.refus && t - this.refus.debut > DUREE.refus) this.refus = null;
    let police = '';
    this.c.zones.forEach((z, i) => {
      if (this.partie.remplies[i]) return;
      const X = z.x * e + x, Y = z.y * e + y;
      if (X < -20 || Y < -20 || X > this.ecran.largeur + 20 || Y > this.ecran.hauteur + 20) return;
      const enMain = z.couleur === active, deux = z.couleur > 8;
      let px = Math.min(z.rayon * e * (deux ? 1 : 1.25), enMain ? 19 : 15);
      if (px < 6) return;
      if (this.refus?.zone === i) px *= 1 + (this.calme.matches ? 0.3 : 0.7 * Math.sin(((t - this.refus.debut) / DUREE.refus) * Math.PI));
      const f = `${enMain ? 700 : 500} ${(Math.round(px * 4) / 4 / e).toFixed(3)}px ${POLICE}`;
      if (f !== police) g.font = police = f;
      g.fillStyle = enMain ? this.couleurs.chiffreActif : this.couleurs.chiffre;
      g.fillText(String(z.couleur + 1), z.x, z.y + (px * 0.05) / e);
    });
  }

  /** Dernier coup de pinceau : une lueur monte sur tout le dessin. */
  private monter(t: number) {
    const p = (t - this.fin!) / DUREE.fin;
    if (p >= 1) { this.fin = null; return; }
    if (p < 0) return;
    const { largeur: w, hauteur: h } = this.c, bande = h * 0.4, haut = h - (h + bande) * ralentir(p);
    const d = this.g.createLinearGradient(0, haut, 0, haut + bande);
    d.addColorStop(0, 'rgba(255,246,224,0)');
    d.addColorStop(0.5, 'rgba(255,246,224,.5)');
    d.addColorStop(1, 'rgba(255,246,224,0)');
    this.g.fillStyle = d;
    this.g.fillRect(0, Math.max(0, haut), w, Math.min(h, haut + bande) - Math.max(0, haut));
  }
}
