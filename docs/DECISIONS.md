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

## 22 décembre 2026 : comment le jeu dessine et sauvegarde

- **React pour l'interface, une classe à part pour la feuille.** `Toile` dessine dans un canvas et ne passe pas par React : pendant un zoom, il faut une image toutes les 16 ms.
- **Deux images en mémoire.** Pendant un geste, on déplace une image déjà peinte ; à l'arrêt, on redessine net. Repeindre 700 zones à chaque image serait trop lent.
- **L'état change avant l'animation.** Une zone est « remplie » dès l'appui, la couleur s'étale ensuite. Deux appuis rapides comptent donc tous les deux.
- **L'ordre des zones est sauvegardé**, pas seulement la liste : il servira à la vidéo accélérée.
- **Une écriture à la fois.** Si on remplit dix zones pendant une sauvegarde, une seule autre suit, avec le dernier état.
- **L'adresse suit l'écran** (`#importer`, `#c-…`), pour que le bouton retour d'Android fonctionne.
- **Pas de contour entre deux zones remplies** : le dépôt de pigment au bord suffit, et la photo reste plus reconnaissable.
- **Polices livrées avec le jeu** : Rosarivo et Figtree, licence SIL OFL 1.1.
- **Lien de test** : page privée hébergée sur claude.ai, visible par Bryan seul. Ce n'est pas l'adresse définitive.
- **Le modèle des visages est rangé dans le fichier du worker** : certains hébergeurs refusent de servir un fichier `.bin`.

## 25 décembre 2026 : cinq thèmes, du petit au géant

- **Demande de Bryan** : façon Zelda en pixel art, pâtisserie, Harry Potter, dragons fantastiques réalistes, casse-noisette, avec du simple et du très dur.
- **Univers inventés.** Le jeu et le dépôt sont publics : ni personnage, ni nom, ni symbole, ni lieu de ces univers. On garde le genre (aventure en pixels, école de magie), pas la marque. Pour les vrais personnages, il y a l'import. Le casse-noisette vient d'un conte et d'un ballet du XIXe siècle, libres de droits.
- **La taille de la feuille varie.** Plus de zones sur la même feuille donnerait des miettes ; on agrandit donc la feuille, et chaque zone reste facile à toucher.
- **Dragons modelés en 3D.** Des formes plates donnaient un résultat enfantin. Le modèle 3D apporte la lumière et le volume, et il sait quelle écaille est où : la découpe suit les écailles, sans deviner.
- **Zones déjà découpées pour les dragons.** Le calcul 3D est trop lent pour un téléphone. Le jeu reçoit la carte des zones, compressée en texte.

## 23 décembre 2026 : des dessins plus coriaces

- **Bryan demande plus de zones et du pixel art.** Deux thèmes de cinq dessins : « Grands défis » (626 à 795 zones, 22 à 25 couleurs) et « Pixel art » (624 à 758 zones, 18 à 20 couleurs). Les autres dessins ont 163 à 412 zones.
- **« Plus de pixels art » compris comme « davantage »** : il n'y en avait pas dans la bibliothèque.
- **La taille minimale d'une zone ne change pas.** La difficulté vient du nombre, pas de zones impossibles à toucher.
- **Carrés de 16 px, feuille de 45 sur 64.** Des carrés voisins de la même couleur forment une seule zone ; les trames en damier donnent beaucoup de petites zones, comme dans les vieux jeux.

## 23 décembre 2026 : la bibliothèque est dessinée en code

- **15 créations originales**, tracées pour le jeu avec des formes géométriques (`src/bibliotheque/`). Aucune image reprise ailleurs, donc aucune licence à suivre. Les figures grecques sont du domaine commun, leur dessin est à nous.
- **Pas de conversion d'image pour ces dessins.** Convertir une image oblige à deviner où sont les zones. Ici on les connaît : le code pose des formes les unes sur les autres et ce qui reste visible devient les zones. Contours et chiffres passent ensuite par le même code que les photos.
- **Couleurs nommées** (Lune, Écume, Olivier), comme prévu dans la charte. Un test refuse deux couleurs trop proches.
- **Le dessin est calculé à l'ouverture**, dans un worker : 15 dessins pèsent 100 Ko de code et 450 Ko de vignettes, au lieu de plusieurs Mo de zones toutes faites.
- **Deux onglets sur l'accueil**, « Mes coloriages » et « Bibliothèque ». Un dessin seulement ouvert ne va pas dans « Mes coloriages » : il y entre à la première zone remplie.
- **Musique, Noël et Halloween attendent** : trois thèmes très soignés d'abord.
- **Noël ajouté le jour même**, avec l'accord de Bryan, pour être prêt avant le 25. Il est en tête de liste pendant les fêtes. Musique et Halloween attendent toujours.

## 23 décembre 2026 : mise en ligne et hors ligne

- **Vercel, avec l'accord de Bryan.** L'adresse est publique, mais elle demande aux moteurs de recherche de l'ignorer.
- **La page ne peut rien envoyer ailleurs.** La règle de sécurité (`Content-Security-Policy`) n'autorise que l'adresse du jeu : même une erreur de code ne pourrait pas faire partir une photo.
- **Service worker écrit à la main**, 30 lignes : il garde tout le jeu sur le téléphone. Une nouvelle version attend le lancement suivant, pour ne jamais couper une partie.
- **Sauvegarde de secours en un seul fichier JSON.** La restaurer n'efface rien et ne fait jamais reculer un coloriage plus avancé.

## 23 décembre 2026 : premiers retours

- **Les zones de la couleur en main ne s'allument plus.** Le jeu montrait tout de suite où colorier, alors que la joueuse veut du challenge. Cela change un point des instructions de départ (« zones de la couleur active mises en évidence »). L'indice reste là quand on bloque.
- **Trois difficultés : Facile, Moyen, Difficile.** Elles règlent les aides, pas le dessin. Doux, Normal et Détaillé règlent le nombre de zones à l'import : les noms sont différents exprès. Moyen est le mode par défaut. Un seul réglage pour tous les coloriages, modifiable en pleine partie : personne ne reste coincé en Difficile.

## 27 décembre 2026 : « Bravo Boulettes ! » à la fin

- **Le jeu garde son nom et son style.** Une direction « boîte de bonbons » (fond clair, nom Boulettes) a été étudiée, puis écartée par Bryan : il ne veut pas que le jeu change. « Boulettes » est le petit nom qui félicite à la fin d'un dessin, rien d'autre.
- **Six bravos, choisis d'après le dessin.** Le même dessin rouvert dit toujours la même chose. La phrase propre à chaque dessin reste, en plus petit.
- **Des idées de la maquette, pas son style.** Bryan veut plus de satisfaction et de joie, sans toucher au jeu, aux dessins ni aux couleurs. On reprend la barre des couleurs, les vibrations, les sons, le rebond, la vague et la pluie de billes. Le remplissage en glissant n'est pas repris : il changerait la façon de jouer.
- **Sons calculés, pas de fichiers.** Quelques oscillateurs suffisent : rien à télécharger, et la note peut suivre l'avancée du dessin.
- **Les mises à jour se proposent.** La joueuse ne recevait pas la nouvelle version : le jeu ne la cherchait qu'à un vrai redémarrage, et un téléphone peut garder une appli ouverte des jours. On la cherche maintenant à chaque retour, avec un bouton sur l'accueil. Jamais pendant un coloriage.
