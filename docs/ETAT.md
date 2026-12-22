# État du projet

## Où on en est

- **Étape 1, preuve de conversion** : faite. Sujet reconnaissable sur les 12 cas, regardés un par un.
- **Étape 2, direction artistique** : voir [DA.md](DA.md).
- **Étape 3, jeu jouable** : à faire.

## Essayer la conversion

`npm install`, puis `npm run dev` et ouvrir `/preuve/`. Pour convertir un dossier entier dans Chromium : `npm run preuve -- tests/images resultats doux,normal,detaille` (variable `CHROMIUM` = chemin du navigateur). Tests : `npm test`.

## Mesures (Chromium de bureau, niveau Normal)

0,8 à 3,9 secondes par image, écran jamais bloqué plus de 12 ms. **Pas encore mesuré sur un vrai téléphone.**

## Limites connues

- Visage de moins de 100 px environ (personnes en pied) : silhouette reconnaissable, traits du visage non. L'écran d'import devra proposer de recadrer.
- Niveau Doux sur un visage : trop simplifié. Conseiller Normal ou Détaillé pour les portraits.
- Les images simples donnent moins de zones que la cible (de 130 à 330 en Normal).
- Blanc sur blanc : un bord invisible sur la photo l'est aussi dans le coloriage.
- Texture répétée d'une capture de jeu : beaucoup de petites zones semblables.
- Certains dessins très ombrés sont pris pour des photos ; le réglage manuel corrige.

## Ensuite

Écran d'import (recadrage, niveau, aperçu), écran de coloriage selon `DA.md`, sauvegarde IndexedDB.
