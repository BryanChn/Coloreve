/** Le casse-noisette de bois, réutilisé dans tout le thème. Posé en (0, 0), le milieu du socle ; haut de 740 environ. */
import { courbe, etoile, ovale, plaque, poly, rect, ruban, secteur, type Crayon } from './crayon';

export interface Tenue {
  veste: string; vesteOmbre: string; pantalon: string; pantalonOmbre: string; bottes: string; bottesOmbre: string;
  or: string; orOmbre: string; peau: string; joue: string; barbe: string; barbeOmbre: string; chapeau: string; chapeauOmbre: string; plumet: string; socle: string; levre: string;
  /** Ce qu'il tient dans la main droite. */
  arme?: 'sabre' | 'canne' | 'tambour';
  coiffe?: 'shako' | 'couronne';
}

export function soldat(d: Crayon, t: Tenue) {
  d.volume(plaque(-124, -34, 248, 36, 8), t.socle, t.orOmbre, 0, -9);
  // Jambes : bottes à revers, pantalon à galon
  d.symetrie(0, () => {
    d.volume(poly([-88, -34], [-84, -166], [-12, -166], [-10, -34]), t.bottes, t.bottesOmbre, -14, 0); d.pose(t.or, plaque(-92, -180, 86, 20, 6));
    d.volume(rect(-84, -306, 74, 128), t.pantalon, t.pantalonOmbre, -14, 0); d.pose(t.or, rect(-68, -306, 13, 128));
  });
  // Bras, puis veste
  d.symetrie(0, () => {
    d.volume(ruban([-126, -468, 54], [-146, -400, 52], [-140, -330, 46]), t.veste, t.vesteOmbre, -12, 0); d.pose(t.or, plaque(-168, -340, 54, 22, 6)); d.pose(t.peau, ovale(-141, -300, 23, 22));
  });
  const veste = courbe([-104, -492, 1], [104, -492, 1], [100, -400], [122, -286, 1], [0, -270], [-122, -286, 1], [-100, -400]); d.volume(veste, t.veste, t.vesteOmbre, -18, 0);
  d.dans(veste, () => { d.pose(t.or, rect(-130, -364, 260, 24), rect(-15, -500, 30, 136)); d.pose(t.orOmbre, plaque(-24, -370, 48, 36, 6)); });
  for (const y of [-470, -436, -402]) { d.pose(t.pantalon, plaque(-72, y - 7, 48, 14, 5), plaque(24, y - 7, 48, 14, 5)); d.pose(t.orOmbre, ovale(0, y, 9)); }
  d.symetrie(0, () => { d.pose(t.or, courbe([-168, -470, 1], [-150, -506], [-104, -508], [-84, -482, 1])); for (let i = 0; i < 4; i++) d.pose(i % 2 ? t.orOmbre : t.or, plaque(-168 + i * 20, -474, 18, 26, 5)); });
  // Tête : cheveux, visage de bois, barbe, mâchoire
  d.pose(t.barbeOmbre, courbe([-92, -632, 1], [92, -632, 1], [98, -550], [78, -508, 1], [-78, -508, 1], [-98, -550])); d.pose(t.peau, plaque(-68, -640, 136, 138, 18));
  d.pose(t.barbe, courbe([-66, -544, 1], [66, -544, 1], [52, -474], [0, -432], [-52, -474])); for (const x of [-26, 0, 26]) d.pose(t.barbeOmbre, ruban([x, -496, 4], [x * 0.9, -474, 13], [x * 0.7, -452, 4]));
  d.pose(t.levre, plaque(-36, -544, 72, 38, 6)); for (let i = 0; i < 3; i++) d.pose(i % 2 ? t.barbeOmbre : t.barbe, rect(-29 + i * 19.5, -540, 19.5, 26));
  d.symetrie(0, () => { d.pose(t.joue, ovale(-46, -570, 13, 12)); d.pose(t.barbe, ovale(-30, -600, 16, 14)); d.encre(ovale(-28, -599, 7, 9)); d.trait([-52, -620, 4], [-34, -628, 7], [-14, -618, 3]); d.pose(t.barbeOmbre, courbe([0, -562, 1], [-28, -566], [-62, -546], [-70, -560], [-46, -554], [-20, -546])); });
  d.pose(t.joue, courbe([0, -606], [12, -574], [0, -566], [-12, -574]));
  if (t.coiffe === 'couronne') {
    d.pose(t.or, poly([-84, -634], [-96, -724], [-50, -676], [0, -742], [50, -676], [96, -724], [84, -634])); d.pose(t.chapeau, plaque(-86, -652, 172, 26, 6)); for (const [x, y] of [[-96, -730], [0, -748], [96, -730]]) d.pose(t.plumet, ovale(x, y, 14)); for (const x of [-48, 0, 48]) d.pose(t.barbe, ovale(x, -639, 9));
    d.pose(t.orOmbre, ovale(0, -688, 14, 18));
    return;
  }
  // Shako : visière, corps, cocarde, plumet
  const shako = poly([-80, -636], [-90, -760], [90, -760], [80, -636]); d.pose(t.plumet, courbe([0, -748], [-26, -790], [-16, -846], [14, -872], [30, -826], [22, -776])); d.pose(t.barbe, courbe([-14, -752], [-16, -776], [0, -788], [16, -776], [14, -752]));
  d.volume(shako, t.chapeau, t.chapeauOmbre, -18, 0); d.pose(t.or, plaque(-96, -772, 192, 24, 7), plaque(-84, -664, 168, 20, 5)); d.pose(t.chapeauOmbre, courbe([-88, -642, 1], [88, -642, 1], [70, -622], [0, -614], [-70, -622]));
  d.pose(t.orOmbre, ovale(0, -706, 32)); d.pose(t.or, etoile(0, -706, 28, 6, 0.55)); for (const s of [-1, 1]) d.pose(t.or, ruban([s * 80, -746, 11], [s * 56, -700, 12], [s * 36, -690, 11]));
  if (t.arme === 'sabre') { d.pose(t.barbe, courbe([-150, -330, 1], [-136, -330, 1], [-160, -520], [-216, -640, 1], [-182, -510])); d.pose(t.or, courbe([-172, -318], [-140, -334], [-108, -318], [-140, -306])); d.pose(t.peau, ovale(-141, -298, 23, 20)); }
  if (t.arme === 'canne') { d.pose(t.or, rect(-148, -520, 14, 486)); d.pose(t.plumet, ovale(-141, -532, 24)); d.pose(t.peau, ovale(-141, -300, 23, 20)); }
  if (t.arme === 'tambour') { d.pose(t.chapeau, rect(-76, -350, 152, 96)); for (let i = 0; i < 5; i++) d.pose(i % 2 ? t.pantalon : t.or, poly([-76 + i * 30.4, -254], [-60.8 + i * 30.4, -350], [-45.6 + i * 30.4, -254])); d.pose(t.pantalon, ovale(0, -352, 80, 17)); d.pose(t.or, plaque(-82, -262, 164, 18, 6)); for (const s of [-1, 1]) { d.pose(t.orOmbre, ruban([s * 138, -300, 12], [s * 80, -340, 12], [s * 26, -358, 13])); d.pose(t.peau, ovale(s * 138, -300, 22, 20)); } }
}
/** Souris debout, vue de face, posée en (0, 0) ; haute de 330 environ. */
export function souris(d: Crayon, c: { poil: string; ombre: string; ventre: string; rose: string; habit: string; habitOmbre: string; or: string; roi?: boolean; epee?: string }) {
  d.pose(c.rose, ruban([60, -30, 17], [130, -20, 15], [160, -70, 13], [130, -110, 10])); d.symetrie(0, () => { d.pose(c.rose, ovale(-36, -8, 34, 13)); d.pose(c.poil, ovale(-62, -266, 44)); d.pose(c.rose, ovale(-62, -264, 27)); });
  const corps = courbe([0, -200], [58, -160], [72, -70], [46, -12], [-46, -12], [-72, -70], [-58, -160]); d.volume(corps, c.habit, c.habitOmbre, -12, 0); d.pose(c.or, rect(-9, -186, 18, 104)); d.pose(c.or, plaque(-72, -86, 144, 20, 6)); for (const y of [-150, -116]) for (const s of [-1, 1]) d.pose(c.or, plaque(s * 34 - 18, y - 6, 36, 12.5, 5));
  d.symetrie(0, () => { d.volume(ruban([-54, -170, 36], [-86, -130, 34], [-72, -96, 28]), c.habit, c.habitOmbre, -8, 0); d.pose(c.rose, ovale(-70, -88, 17)); });
  const tete = courbe([0, -286], [54, -262], [58, -214], [26, -176], [0, -168], [-26, -176], [-58, -214], [-54, -262]); d.volume(tete, c.poil, c.ombre, -9, -6); d.pose(c.ventre, courbe([0, -224], [30, -204], [22, -178], [0, -170], [-22, -178], [-30, -204]));
  d.pose(c.rose, ovale(0, -212, 12, 9)); d.symetrie(0, () => { d.pose(c.ventre, ovale(-25, -236, 12, 13)); d.encre(ovale(-23, -235, 6, 8)); d.trait([-26, -196, 2], [-60, -200, 2], [-88, -192, 1]); d.trait([-26, -188, 2], [-58, -184, 2], [-82, -172, 1]); }); d.pose(c.ventre, rect(-8, -178, 16, 15));
  if (c.roi) { d.pose(c.or, poly([-42, -272], [-54, -336], [-24, -304], [0, -350], [24, -304], [54, -336], [42, -272])); d.pose(c.habit, ovale(0, -294, 10, 12)); for (const x of [-52, 0, 52]) d.pose(c.rose, ovale(x, x ? -340 : -354, 10)); }
  if (c.epee) { d.pose(c.epee, poly([-78, -100], [-62, -100], [-66, -262], [-74, -276], [-82, -262])); d.pose(c.or, plaque(-96, -110, 52, 13, 5)); d.pose(c.rose, ovale(-70, -90, 16, 14)); }
}
/** Bonbon rayé vu de face. */
export function pastille(d: Crayon, x: number, y: number, r: number, a: string, b: string) { d.pose(a, ovale(x, y, r)); for (let i = 0; i < 6; i += 2) d.pose(b, secteur(x, y, r * 0.2, r, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3)); d.pose(a, ovale(x, y, r * 0.28)); }
