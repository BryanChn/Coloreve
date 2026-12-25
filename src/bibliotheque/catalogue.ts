/** La liste des dessins, sans les dessins eux-mêmes : c'est tout ce que l'accueil a besoin de connaître. */
export interface Entree {
  /** Nom du fichier dans `dessins/` et de la vignette dans `public/bibliotheque/`. */
  id: string;
  titre: string;
  zones: number;
  /** Dite à la fin, quand tout est colorié. */
  phrase: string;
}
export interface Theme { nom: string; dessins: Entree[] }

export const THEMES: Theme[] = [
  {
    nom: 'Casse-noisette',
    dessins: [
      { id: 'noisette-soldat', titre: 'Le petit soldat de bois', zones: 103, phrase: 'Voilà. Garde à vous, et bonne nuit.' },
      { id: 'noisette-souris', titre: 'Le roi des souris', zones: 162, phrase: 'Voilà. Son trône sent un peu le fromage.' },
      { id: 'noisette-ballerine', titre: 'La danseuse des neiges', zones: 240, phrase: 'Voilà. Elle tourne encore.' },
      { id: 'noisette-parade', titre: 'La parade des trois soldats', zones: 415, phrase: 'Voilà. Le tambour donne le pas.' },
      { id: 'noisette-ballet', titre: 'La grande soirée au théâtre', zones: 754, phrase: 'Voilà. Le rideau peut tomber, on applaudit.' },
    ],
  },
  {
    nom: 'Quête en pixels',
    dessins: [
      { id: 'quete-coffre', titre: 'Le coffre oublié', zones: 45, phrase: 'Voilà. Il attendait quelqu’un comme toi.' },
      { id: 'quete-epee', titre: 'L’épée dans la pierre', zones: 248, phrase: 'Voilà. Elle a bougé, non ?' },
      { id: 'quete-heroine', titre: 'L’aventurière et son renard', zones: 371, phrase: 'Voilà. La route est belle à deux.' },
      { id: 'quete-donjon', titre: 'Le donjon aux six salles', zones: 1621, phrase: 'Voilà. Tu en connais tous les recoins.' },
      { id: 'quete-colosse', titre: 'Le réveil du colosse', zones: 1910, phrase: 'Voilà. Il est immense, et plutôt gentil.' },
    ],
  },
  {
    nom: 'Dragons',
    dessins: [
      { id: 'dragon-oeil', titre: 'L’œil du dragon', zones: 153, phrase: 'Voilà. Lui aussi te regarde.' },
      { id: 'dragon-braise', titre: 'Le dragon de braise', zones: 458, phrase: 'Voilà. Garde tes distances, il a chaud.' },
      { id: 'dragon-glace', titre: 'Le dragon des glaces', zones: 688, phrase: 'Voilà. Le sommet est à lui.' },
      { id: 'dragon-tempete', titre: 'Le serpent des tempêtes', zones: 837, phrase: 'Voilà. La mer se calme enfin.' },
      { id: 'dragon-volcan', titre: 'Le seigneur du volcan', zones: 1010, phrase: 'Voilà. Même la lave retient son souffle.' },
    ],
  },
  {
    nom: 'École de magie',
    dessins: [
      { id: 'ecole-grimoire', titre: 'Le grimoire', zones: 47, phrase: 'Voilà. Il s’ouvrira quand il voudra.' },
      { id: 'ecole-chat', titre: 'Le chat au chapeau', zones: 101, phrase: 'Voilà. C’est lui, le professeur.' },
      { id: 'ecole-arbre', titre: 'L’école dans le grand arbre', zones: 347, phrase: 'Voilà. Les cours commencent à la nuit tombée.' },
      { id: 'ecole-serre', titre: 'La serre enchantée', zones: 450, phrase: 'Voilà. N’approche pas trop les doigts.' },
      { id: 'ecole-boutique', titre: 'La boutique aux sortilèges', zones: 750, phrase: 'Voilà. La maison ne reprend pas les œufs éclos.' },
    ],
  },
  {
    nom: 'Pâtisserie',
    dessins: [
      { id: 'patisserie-cupcake', titre: 'Le petit gâteau à la cerise', zones: 46, phrase: 'Voilà. La cerise, c’est pour toi.' },
      { id: 'patisserie-macarons', titre: 'La pile de macarons', zones: 131, phrase: 'Voilà. Personne ne respire.' },
      { id: 'patisserie-piece', titre: 'La pièce montée', zones: 312, phrase: 'Voilà. Fais un vœu.' },
      { id: 'patisserie-tarte', titre: 'La grande tarte aux fruits', zones: 591, phrase: 'Voilà. On la coupe en combien ?' },
      { id: 'patisserie-vitrine', titre: 'La vitrine du pâtissier', zones: 828, phrase: 'Voilà. Le chat a déjà choisi.' },
    ],
  },
  {
    nom: 'Noël',
    dessins: [
      { id: 'noel-chat', titre: 'Le chat dans les guirlandes', zones: 269, phrase: 'Voilà. Le cadeau, c’était lui.' },
      { id: 'noel-salon', titre: 'Le salon de Noël', zones: 279, phrase: 'Voilà. Le feu est bon, on reste encore un peu.' },
      { id: 'noel-village', titre: 'Le village sous la neige', zones: 211, phrase: 'Voilà. Tout le village est rentré au chaud.' },
      { id: 'noel-boule', titre: 'La boule à neige', zones: 265, phrase: 'Voilà. Secoue-la doucement, il neige encore.' },
      { id: 'noel-epices', titre: 'La maison en pain d’épices', zones: 247, phrase: 'Voilà. Ça sent le miel et la cannelle.' },
    ],
  },
  {
    nom: 'Grands défis',
    dessins: [
      { id: 'defi-bibliotheque', titre: 'La bibliothèque du soir', zones: 795, phrase: 'Voilà. Tous les livres sont rangés, même le chat.' },
      { id: 'defi-jungle', titre: 'Le tigre de la jungle', zones: 709, phrase: 'Voilà. Il te regarde depuis le début.' },
      { id: 'defi-phenix', titre: 'Le phénix', zones: 626, phrase: 'Voilà. Il renaît, plume après plume.' },
      { id: 'defi-abysses', titre: 'Le poulpe des abysses', zones: 772, phrase: 'Voilà. Huit bras, et pas un de trop.' },
      { id: 'defi-falaise', titre: 'Le village sur la falaise', zones: 769, phrase: 'Voilà. Les volets s’ouvrent sur la mer.' },
    ],
  },
  {
    nom: 'Pixel art',
    dessins: [
      { id: 'pixel-chateau', titre: 'Le château au couchant', zones: 758, phrase: 'Voilà. Le pont est baissé, entre.' },
      { id: 'pixel-potions', titre: 'L’atelier de la sorcière', zones: 693, phrase: 'Voilà. Le chaudron mijote tout seul.' },
      { id: 'pixel-loutre', titre: 'La loutre au coquillage', zones: 713, phrase: 'Voilà. Elle ne lâchera pas son coquillage.' },
      { id: 'pixel-dragon', titre: 'Le dragon au trésor', zones: 712, phrase: 'Voilà. Le trésor est bien gardé.' },
      { id: 'pixel-ile', titre: 'La carte de l’île', zones: 624, phrase: 'Voilà. L’aventure commence à la plage.' },
    ],
  },
  {
    nom: 'Aventure et fantasy',
    dessins: [
      { id: 'aventure-champignon', titre: 'La maison champignon', zones: 250, phrase: 'Voilà. Il y a de la lumière, on t’attend.' },
      { id: 'aventure-gardien', titre: 'Le gardien des ruines', zones: 412, phrase: 'Voilà. Le gardien te laisse passer.' },
      { id: 'aventure-ile', titre: 'L’île suspendue', zones: 169, phrase: 'Voilà. L’île peut reprendre son voyage.' },
      { id: 'aventure-potions', titre: 'L’étagère aux potions', zones: 255, phrase: 'Voilà. La potion est prête.' },
      { id: 'aventure-dragon', titre: 'Le dragon endormi', zones: 176, phrase: 'Voilà. Chut, il dort encore.' },
    ],
  },
  {
    nom: 'Mythologie grecque',
    dessins: [
      { id: 'mythologie-meduse', titre: 'Méduse', zones: 233, phrase: 'Voilà. Tu peux la regarder, maintenant.' },
      { id: 'mythologie-pegase', titre: 'Pégase', zones: 163, phrase: 'Voilà. Le ciel est à lui.' },
      { id: 'mythologie-chouette', titre: 'La chouette d’Athéna', zones: 288, phrase: 'Voilà. Elle veille sur la nuit.' },
      { id: 'mythologie-ulysse', titre: 'Le chant de la sirène', zones: 211, phrase: 'Voilà. Le bateau a passé le rocher.' },
      { id: 'mythologie-cerbere', titre: 'La sieste de Cerbère', zones: 281, phrase: 'Voilà. Trois têtes, un seul rêve.' },
    ],
  },
  {
    nom: 'Chats, chiens et loutres',
    dessins: [
      { id: 'animaux-loutres', titre: 'Patte dans la patte', zones: 382, phrase: 'Voilà. Le courant ne les séparera pas.' },
      { id: 'animaux-fenetre', titre: 'Le chat à la fenêtre', zones: 231, phrase: 'Voilà. La ville s’endort derrière lui.' },
      { id: 'animaux-automne', titre: 'Promenade d’automne', zones: 238, phrase: 'Voilà. On rentre, il commence à faire frais.' },
      { id: 'animaux-plaid', titre: 'La sieste sur le plaid', zones: 297, phrase: 'Voilà. Personne n’ose plus bouger.' },
      { id: 'animaux-temple', titre: 'La loutre du vieux temple', zones: 212, phrase: 'Voilà. La nuit est toute en couleurs.' },
    ],
  },
];

export const entree = (id: string | undefined) => (id ? THEMES.flatMap((t) => t.dessins).find((e) => e.id === id) : undefined);
export const vignetteDe = (id: string) => `./bibliotheque/${id}.webp`;
/** Un mot sur la taille du dessin, quand elle sort de l'ordinaire. */
export const tailleDe = (zones: number) => (zones < 120 ? 'petit' : zones >= 1000 ? 'géant' : zones >= 600 ? 'grand' : '');
