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
