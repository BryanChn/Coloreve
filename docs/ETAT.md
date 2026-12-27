# État du projet

## Où on en est

- **Étape 1, preuve de conversion** : faite. Sujet reconnaissable sur les 12 cas, regardés un par un.
- **Étape 2, direction artistique** : voir [DA.md](DA.md).
- **Étape 3, jeu jouable** : faite, voir la [spécification](specs/etape-3-jeu-jouable.md). Importer, recadrer, colorier, sauvegarder, ranger, terminer, comparer, garder l'image.
- **Étape 4, bibliothèque et finitions** : faite sur `develop`. Installation, hors ligne, sauvegarde de secours, et [bibliothèque](specs/etape-4-bibliotheque.md) de 55 dessins en 11 thèmes. Les cinq derniers thèmes (Casse-noisette, Quête en pixels, Dragons, École de magie, Pâtisserie) vont chacun du petit dessin simple au très grand.

- **Récompenses** : barre des couleurs en billes, vibrations, sons, rebond, vague, pluie de fin et « Bravo Boulettes ! ». En ligne depuis le 27 décembre 2026. À vérifier sur un vrai téléphone : force des vibrations, volume des sons.

## Essayer le jeu

`npm install`, puis `npm run dev`. Pour rejouer une partie entière au format téléphone, avec captures : `npm run build`, puis `npm run partie -- tests/images/animal.jpg captures normal` (variable `CHROMIUM` = chemin du navigateur).

Où trouver quoi : `src/jeu/partie.ts` (règles), `src/jeu/toile.ts` (gestes et animations), `src/jeu/peinture.ts` (aspect d'une zone), `src/jeu/retours.ts` (vibrations et sons), `src/stockage.ts` (sauvegarde), `src/ecrans/` (écrans).

## Travailler sur la bibliothèque

- Un dessin = un fichier dans `src/bibliotheque/dessins/`, une ligne dans `src/bibliotheque/catalogue.ts`, une vignette dans `public/bibliotheque/`.
- Outils de dessin : `crayon.ts` (formes, ombres, encre) et `motifs.ts` (nuages, fleurs, champignons…).
- Pixel art : `carre: CARRE` dans le dessin, et les outils de `pixels.ts` (pavés, petites images écrites en lettres, trames). On peut aussi poser des formes souples : tout est transformé en carrés à la fin.
- Regarder un dessin : `npm run bibliotheque -- /tmp/dessins meduse`. Refaire les vignettes : `npm run bibliotheque`. Le test vérifie le nombre de zones annoncé, les couleurs et la taille des zones.
- Taille de la feuille : `largeur` et `hauteur` dans le dessin, ou `grille(colonnes, lignes, carré)` pour le pixel art. Sans rien, 720 sur 1024.
- Dragons : modelés en 3D dans `scripts/dragons/` (`dragon.glsl` pour le corps, `scenes.mjs` pour la pose, `decors.mjs` pour les matières et le ciel). `node scripts/dragons/rendre.mjs /tmp/dragons volcan 0.35` donne un aperçu ; sans le dernier nombre, l'image complète (jusqu'à 3 minutes). Puis `node scripts/dragons/decouper.mjs /tmp/dragons volcan` découpe les zones et réécrit `src/bibliotheque/dessins/dragon-volcan.ts` : ne pas modifier ce fichier à la main.
- Jouer un dessin en entier : `npm run build`, puis `npm run partie-bibliotheque -- captures animaux-fenetre`.

## Essayer la conversion

`npm install`, puis `npm run dev` et ouvrir `/preuve/`. Pour convertir un dossier entier dans Chromium : `npm run preuve -- tests/images resultats doux,normal,detaille` (variable `CHROMIUM` = chemin du navigateur). Tests : `npm test`.

## Mesures (Chromium de bureau, niveau Normal)

0,8 à 3,9 secondes par image, écran jamais bloqué plus de 12 ms. **Pas encore mesuré sur un vrai téléphone.**

Coloriage, Chromium de bureau au format Pixel 7 : 60 images par seconde pendant un zoom à deux doigts. Avec un processeur ralenti 4 fois et sans carte graphique, on tombe à 10 : à surveiller sur un vrai téléphone.

## Pas encore vérifié sur un vrai téléphone

Fluidité, vibrations, collage d'une image depuis le clavier Android, vitesse de conversion, lisibilité des chiffres le soir.

## Limites connues

- Grands défis : jusqu'à 390 zones sur 795 ont un rayon de moins de 7 px dans le dessin ; c'est voulu, il faut zoomer. Au zoom maximal, toutes se touchent.
- Dessins géants (jusqu'à 1 910 zones) : 60 images par seconde au zoom et 2,4 s d'ouverture au plus dans Chromium de bureau, pas encore vus sur un vrai téléphone.
- Bibliothèque, autres thèmes : 30 à 98 zones par dessin ont un rayon de moins de 7 px dans le dessin (étoiles, feuilles) ; il faut zoomer pour les toucher.
- Mise à jour du jeu : cherchée au lancement et à chaque retour dans le jeu. Prise toute seule si on n'a encore rien touché, sinon un bouton la propose sur l'accueil. Les versions d'avant le 27 décembre au soir n'ont pas ce bouton : il faut fermer vraiment le jeu (le balayer hors des applis récentes), deux fois.
- Un dessin de la bibliothèque déjà commencé garde ses zones d'origine, même si le dessin est retouché ensuite.

- Visage de moins de 100 px environ (personnes en pied) : silhouette reconnaissable, traits du visage non. L'écran d'import propose alors de recadrer.
- Niveau Doux sur un visage : trop simplifié. L'écran d'import conseille Normal.
- Les images simples donnent moins de zones que la cible (de 130 à 330 en Normal).
- Blanc sur blanc : un bord invisible sur la photo l'est aussi dans le coloriage.
- Texture répétée d'une capture de jeu : beaucoup de petites zones semblables.
- Certains dessins très ombrés sont pris pour des photos ; le réglage manuel corrige.

- Image en largeur sur un téléphone tenu droit : le dessin entier est petit, il faut zoomer.
- Les coloriages vivent dans le navigateur, liés à l'adresse du jeu. Pour changer d'adresse ou de téléphone : bouton de sauvegarde de l'accueil, puis « Ouvrir une sauvegarde » de l'autre côté.
- Sur iPhone, l'appli installée et Safari n'ont pas les mêmes données : installer avant de commencer un coloriage.

## Mise en ligne

**https://coloreve.vercel.app**, en ligne depuis le 23 décembre 2026. Vercel, branche `main`. Chaque fusion dans `main` met le jeu à jour ; les téléphones prennent la nouvelle version au lancement qui suit son téléchargement. En-têtes de sécurité et adresse cachée des moteurs de recherche : `vercel.json`. Pour tester : `npm run build`, puis `npm run hors-ligne -- tests/images/animal.jpg captures`.

## Ensuite

1. Corriger ce que Bryan remarque sur son téléphone.
2. Test par sa copine.
3. Thèmes suivants : musique, Halloween.
4. Après les fêtes, redescendre Noël dans la liste (l'ordre de `THEMES` dans le catalogue).
