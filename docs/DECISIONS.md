# Décisions

## 22 décembre 2026 : direction artistique « Veillée »

Choix de Bryan. Elle colle au moment visé (le soir, sur le canapé) et respecte le mieux les couleurs des photos. Écartées : Tesselle, dont les joints mangent les petites zones, et Mouliné, dont la texture de broderie gênerait les photos détaillées. Détail dans [DA.md](DA.md).

## 22 décembre 2026 : le jeu s'appelle Colorêve

Choix de Bryan. Le dépôt est `Coloreve`, car GitHub refuse l'accent.

## 22 décembre 2026 : comment une image devient un coloriage

Code dans `src/conversion/`, écrit pour le projet. Le dépôt `paintbynumbersgenerator` n'a servi que de repère : aucune ligne n'en est reprise.

- **Fusionner plutôt que réduire les couleurs d'abord.** La piste de départ (k-means, puis découpe) émiette les photos. On part de petites régions et on fusionne toujours la paire qui coûte le moins à l'image. Un œil sombre sur un visage survit, un reflet dans l'herbe disparaît, et on s'arrête au nombre de zones voulu.
- **Les textures comptent moins.** Feuillage, gravier et grillage perdent leurs détails avant le sujet.
- **Les petits détails qui tranchent sont agrandis** au lieu d'être effacés (un œil, une pièce, un bouton), pour rester touchables.
- **Visages** : `pico.js` (licence MIT), modèle de 240 Ko exécuté sur le téléphone. Un visage repéré reçoit plus de zones et de couleurs. Une détection incertaine n'en reçoit que la moitié.
- **Photo ou Dessin** : choix d'après le grain de l'image. Sur 100 photos, 98 sont bien classées ; sur 60 dessins, 49. Dans le doute on répond « photo », car l'erreur inverse abîme plus le résultat. Le réglage reste modifiable à la main.
- **Contours partagés** : chaque frontière est calculée une fois et sert aux deux zones voisines, donc aucun trou possible.
- **Écart entre couleurs** : au moins 9, 7 ou 5,5 (CIEDE2000) selon le niveau. Une image presque grise reçoit donc moins de couleurs que prévu.
- **Zoom maximal** : à calculer pour chaque coloriage, pour que la plus petite zone (champ `rayon`) fasse au moins 11 px de rayon à l'écran.
