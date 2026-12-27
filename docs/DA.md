# Direction artistique : Veillée

Choisie par Bryan le 22 décembre 2026, parmi trois propositions (Veillée, Tesselle, Mouliné).

**L'idée** : un moment à soi, le soir, sous une lampe. La pièce est sombre, la feuille est éclairée, la couleur s'étale comme une goutte d'aquarelle.

![En cours la nuit, en cours le jour, terminé](da/veillee.jpg)

## Règles qui tranchent

1. Le dessin est la star. Autour de lui, une seule couleur d'accent à la fois.
2. La nuit est le mode par défaut. Le jour existe, c'est la même pièce au matin. Un réglage dans l'app permet d'en changer.
3. Rien ne clignote, rien ne presse : pas de compte à rebours, pas de score, pas de série à tenir.
4. Doux et adulte. Pas de confettis, pas de mascotte qui parle, pas d'emoji dans l'interface.

## Nom et icône

- Nom : **Colorêve**, toujours avec l'accent circonflexe. Sans accent (`coloreve`) seulement dans les adresses et le code.
- Icône : une goutte de peinture ambrée où se dessine un croissant de lune framboise. Source : [`da/icone.svg`](da/icone.svg). Le fond va jusqu'aux bords, le téléphone arrondit lui-même les coins.
- Phrase d'accompagnement : « Un moment à soi, sous la lampe. »

## Couleurs

| Rôle | Jeton | Nuit | Jour |
|---|---|---|---|
| Fond de l'app | `--fond` | `#2b1a29` | `#ecd6d8` |
| Surface posée sur le fond | `--surface` | `#402a3c` | `#f8e9e6` |
| Texte | `--texte` | `#f7e6d6` | `#3b1f33` |
| Texte secondaire | `--texte-doux` | `#c3a3ae` | `#75505f` |
| Accent (bouton, progression) | `--accent` | `#f3bd7c` | `#7a2f4d` |
| Texte sur l'accent | `--sur-accent` | `#2b1a29` | `#fff4ea` |
| Papier, zone vide | `--papier` | `#eaddcd` | `#fffaf2` |
| Zone de la couleur active | `--active` | `#f8cd8a` | `#fbdca6` |
| Contour d'une zone vide | `--contour` | `#8b7480` | `#8d7682` |
| Chiffre | `--chiffre` | `#66525d` | `#6d5964` |
| Chiffre de la couleur active | `--chiffre-actif` | `#4a1a30` | `#4a1a30` |
| Indice | `--indice` | `#c2476b` | `#c2476b` |
| Traits du dessin | `--encre` | `#2f1a22` | `#2f1a22` |

Contrastes mesurés : tous les textes sont au-dessus de 4,5:1. Le plus juste est le texte secondaire de jour, à 4,9:1.

**Repères** : les teintes « couleur active » ci-dessus ne servent qu'en mode Facile. En Moyen et en Difficile, toutes les zones vides se ressemblent.

**Point faible connu** : l'ambre d'une zone active et le papier ont presque la même luminosité (1,1:1 la nuit). La teinte seule ne suffit pas à les distinguer pour tout le monde. Dans le jeu, une zone active porte donc aussi un contour `#9a5a1e` de 1,5 px et un chiffre plus grand et plus gras. Ce contour n'est pas dans la maquette : il est à ajouter et à regarder à l'écran.

Les couleurs du coloriage viennent de l'image. L'interface ne les modifie jamais, sauf le léger effet de pigment décrit plus bas.

## Typographies

| Usage | Police | Taille |
|---|---|---|
| Nom du jeu, titres, nom de la couleur, phrase de fin | Rosarivo 400 | 20 à 29 px, interligne 1,2 |
| Boutons, textes, compteurs | Figtree 500 et 600 | 14 à 17 px |
| Chiffres dans les zones | Figtree 500, 700 si la couleur est active | 6 à 15 px, 19 px si active |

- Les deux sont proposées par Google Fonts. Il faut les livrer avec l'app, car elle doit marcher hors ligne. Vérifier leur licence au moment de les ajouter.
- Rosarivo n'a qu'une graisse : ne jamais la mettre en gras.
- Un chiffre qui tomberait sous 6 px n'est pas affiché. Il apparaît en zoomant.

## Formes

- Boutons en pilule, 48 px de haut. Zone tactile minimale : 44 px.
- Barre des couleurs : une boîte de bonbons aux teintes de la pièce. Chaque bille brillante est dans une alvéole, son numéro dessous. Elle rétrécit à mesure qu'on s'en sert, un anneau d'accent se remplit autour, et il ne reste à la fin que son papier froissé.
- La couleur en main se soulève et son numéro passe en accent.
- Boutons avec un rebord plus sombre de 4 px en bas, qui s'enfoncent sous le doigt.
- Pas de cadre autour du dessin : il va d'un bord à l'autre de l'écran.
- Icônes au trait, 1,7 px, bouts arrondis.
- Pas d'ombre portée. La profondeur vient de la lumière : papier clair, pièce sombre.

## Écran de coloriage

De haut en bas : titre et réglages (64 px), dessin sur toute la largeur, nom de la couleur avec ce qu'il reste, « voir tout » et « Un indice », puis la palette qui défile. Tout ce qui sert souvent est dans la moitié basse, sous le pouce.

## Mouvements

| Moment | Ce qui se passe | Durée |
|---|---|---|
| Remplir une zone | La couleur part du doigt et s'étale, bord irrégulier, pigment plus dense au bord, départ vif puis ralenti | 720 ms |
| Zone sèche | Bords un peu plus foncés, centre un peu plus clair | permanent |
| Remplir une zone, en plus | La zone s'écrase puis rebondit, neuf gouttes sautent autour du doigt, la bille de la palette rebondit | 520 ms |
| Mauvaise couleur | Le chiffre de la zone grossit puis revient, la bonne bille se dandine. Pas de rouge, un son sourd | 460 ms |
| Couleur terminée | Une vague part du doigt et soulève ses zones, la bille éclate en papier froissé, passage à la couleur suivante | 1,1 s |
| Indice | La vue glisse vers une zone restante, dont le bord respire en framboise | 2,2 s |
| Choix d'une couleur | La pastille grossit de 16 % avec un petit rebond | 300 ms |
| Dernier coup de pinceau | Le dessin entier revient à l'écran, une lueur monte de bas en haut, puis le bravo arrive mot à mot sous une pluie de billes aux couleurs du dessin | 1,5 s, puis 3 s |

- Vibrations, si le téléphone le permet : 12 ms par zone, 8 ms au choix d'une couleur, deux tapes de 6 ms si la couleur n'est pas la bonne, un petit rythme par couleur terminée, un plus long à la fin.
- Sons : fabriqués par le jeu, gamme pentatonique, volume bas. Ils montent à mesure que les couleurs se terminent. On les coupe dans les réglages du coloriage.
- Si le téléphone demande moins d'animations : la couleur apparaît d'un coup, la vue saute sans glisser, ni lueur, ni gouttes, ni pluie.
- Une animation ne bloque jamais le geste suivant.

## Ton des textes

On tutoie. Phrases courtes, calmes, sans point d'exclamation. On dit ce qui se passe, on ne félicite pas à outrance. Une seule exception, demandée par Bryan : le bravo de la fin.

| Situation | Texte |
|---|---|
| Ce qui reste | « encore 3 zones » |
| Aide | « Un indice » |
| Fin | « Bravo Boulettes ! », « Excellent Boulettes ! »… (`src/bravo.ts`), puis en petit une phrase propre au dessin : « La nuit est toute en couleurs. » |
| Aucun coloriage | « Rien en cours. Choisis une image que tu aimes. » |
| Conversion | « Je prépare ton coloriage… » |
| Échec d'import | « Je n'arrive pas à lire cette image. Essaie avec une autre. » |

Les couleurs portent un petit nom quand le dessin vient de la bibliothèque (Lune, Écume, Olivier). Pour une photo importée, on affiche « Couleur 13 ».

## Pour le développement

- Pendant un déplacement ou un zoom, on déplace une image déjà dessinée, puis on redessine net à l'arrêt.
- Pendant un remplissage, on ne redessine que le rectangle de la zone.
- La liste des zones remplies doit être mise à jour tout de suite, sans attendre l'affichage. Sinon, deux appuis rapides peuvent en perdre un : c'est arrivé dans la maquette.
- Vérifié sur ordinateur seulement. Restent à tester sur un vrai téléphone : fluidité, vibration, lisibilité des chiffres le soir.
