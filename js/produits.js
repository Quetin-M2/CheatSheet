/* =========================================================================
   RST3D — CATALOGUE
   Chaque bloc { ... } est un article. Il apparaît dans la Galerie, et aussi
   dans la Boutique (onglet Commandes) s'il a un prix.

   id           identifiant unique, sans espace ni accent (ex : "vase-spirale")
   nom          nom affiché
   categorie    "Impression 3D" ou "Gravure laser" (ou une nouvelle catégorie)
   prix         prix en euros (ex : 24.90) — mettre null pour un article « sur devis »
   images       liste de photos : la première est la photo principale.
                Placez vos photos dans le dossier assets/produits/ (JPG, PNG ou WEBP).
   description  texte de présentation
   options      choix proposés au client (facultatif) :
                  { nom: "Couleur", choix: ["Noir", "Blanc"] }
                  { nom: "Taille", choix: [{ label: "15 cm", prix: 0 }, { label: "20 cm", prix: 6 }] }  ← supplément
                  { nom: "Texte à graver", type: "texte", max: 30, obligatoire: true }
   nouveau      true pour afficher un badge « Nouveau » (facultatif)
   ========================================================================= */

const COULEURS_FILAMENT = ["Noir", "Blanc", "Gris argent", "Bleu cyan", "Vert lime", "Rouge", "Bois (PLA bois)"];

window.PRODUITS = [
  {
    id: "vase-spirale",
    nom: "Vase spirale",
    categorie: "Impression 3D",
    prix: 24.90,
    images: ["assets/produits/vase-spirale.svg"],
    description: "Vase décoratif à motif hélicoïdal, imprimé en une seule pièce, pour fleurs séchées ou en décoration seule.",
    options: [
      { nom: "Couleur", choix: COULEURS_FILAMENT },
      { nom: "Hauteur", choix: [{ label: "15 cm", prix: 0 }, { label: "20 cm", prix: 6 }, { label: "25 cm", prix: 12 }] },
    ],
    nouveau: true,
  },
  {
    id: "porte-cles",
    nom: "Porte-clés personnalisé",
    categorie: "Impression 3D",
    prix: 6.90,
    images: ["assets/produits/porte-cles.svg"],
    description: "Porte-clés résistant avec le prénom, le texte ou le logo de votre choix. Idéal en cadeau ou pour les événements (tarifs dégressifs sur demande).",
    options: [
      { nom: "Couleur", choix: COULEURS_FILAMENT },
      { nom: "Texte", type: "texte", max: 14, obligatoire: true },
    ],
  },
  {
    id: "support-telephone",
    nom: "Support de téléphone",
    categorie: "Impression 3D",
    prix: 12.90,
    images: ["assets/produits/support-telephone.svg"],
    description: "Support de bureau stable et incliné, compatible avec tous les smartphones (avec ou sans coque). Encoche pour le câble de recharge.",
    options: [
      { nom: "Couleur", choix: COULEURS_FILAMENT },
    ],
  },
  {
    id: "lampe-lowpoly",
    nom: "Lampe low-poly",
    categorie: "Impression 3D",
    prix: 34.90,
    images: ["assets/produits/lampe-lowpoly.svg"],
    description: "Lampe d'ambiance au design facetté, imprimée en PLA translucide, prévue pour un éclairage LED.",
    options: [
      { nom: "Couleur", choix: ["Blanc translucide", "Bleu cyan translucide", "Vert lime translucide"] },
    ],
    nouveau: true,
  },
  {
    id: "pot-geometrique",
    nom: "Pot de fleur géométrique",
    categorie: "Impression 3D",
    prix: 14.90,
    images: ["assets/produits/pot-geometrique.svg"],
    description: "Cache-pot hexagonal moderne avec trou d'évacuation. Parfait pour les plantes grasses et succulentes.",
    options: [
      { nom: "Couleur", choix: COULEURS_FILAMENT },
      { nom: "Taille", choix: [{ label: "Petit (8 cm)", prix: 0 }, { label: "Moyen (12 cm)", prix: 5 }, { label: "Grand (16 cm)", prix: 10 }] },
    ],
  },
  {
    id: "planche-gravee",
    nom: "Planche à découper gravée",
    categorie: "Gravure laser",
    prix: 29.90,
    images: ["assets/produits/planche-gravee.svg"],
    description: "Planche en bois massif gravée au laser avec le texte de votre choix (nom de famille, date, message…). Un cadeau unique pour un mariage ou une crémaillère.",
    options: [
      { nom: "Bois", choix: [{ label: "Hêtre", prix: 0 }, { label: "Noyer", prix: 8 }] },
      { nom: "Texte à graver", type: "texte", max: 40, obligatoire: true },
    ],
  },
  {
    id: "dessous-de-verre",
    nom: "Dessous de verre gravés (x4)",
    categorie: "Gravure laser",
    prix: 19.90,
    images: ["assets/produits/dessous-de-verre.svg"],
    description: "Lot de 4 dessous de verre en bois gravés : motif mandala, initiales ou logo. Finition huilée.",
    options: [
      { nom: "Motif", choix: ["Mandala", "Initiales", "Mon logo (envoyé par email)"] },
      { nom: "Initiales / précisions", type: "texte", max: 30, obligatoire: false },
    ],
  },
  {
    id: "plaque-porte",
    nom: "Plaque de porte gravée",
    categorie: "Gravure laser",
    prix: 22.90,
    images: ["assets/produits/plaque-porte.svg"],
    description: "Plaque en acrylique ou en bois gravée pour porte d'entrée, bureau ou atelier. Fixation par vis ou adhésif double face.",
    options: [
      { nom: "Matière", choix: [{ label: "Bois", prix: 0 }, { label: "Acrylique noir", prix: 4 }] },
      { nom: "Texte à graver", type: "texte", max: 30, obligatoire: true },
    ],
  },

  /* ----- Réalisations « sur devis » : visibles dans la Galerie, avec un bouton « Demander un devis » ----- */
  {
    id: "piece-technique",
    nom: "Pièce technique sur mesure",
    categorie: "Impression 3D",
    prix: null,
    images: ["assets/produits/piece-technique.svg"],
    description: "Pièce de rechange, engrenage, support ou prototype : envoyez-nous un fichier 3D (STL, STEP) ou une photo avec les cotes, nous la modélisons et l'imprimons.",
  },
  {
    id: "enseigne-logo",
    nom: "Enseigne / logo gravé",
    categorie: "Gravure laser",
    prix: null,
    images: ["assets/produits/enseigne-logo.svg"],
    description: "Logo d'entreprise, enseigne, trophée ou objet promotionnel gravé sur bois, cuir, acrylique ou métal anodisé. Devis gratuit.",
  },
];
