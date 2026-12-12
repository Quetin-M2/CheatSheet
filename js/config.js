/* =========================================================================
   RST3D — RÉGLAGES DE LA BOUTIQUE
   C'est le seul fichier à modifier pour adapter le site (avec produits.js).
   Les lignes marquées  ← À REMPLIR  doivent être complétées avant la mise en ligne.
   ========================================================================= */

window.CONFIG = {
  nomBoutique: "RST3D",
  slogan: "Impression 3D & gravure laser",

  // Coordonnées affichées sur le site et utilisées pour recevoir les demandes
  email: "contact@example.com",          // ← À REMPLIR : votre adresse email
  telephone: "",                          // ex : "06 12 34 56 78" (laisser vide pour masquer)
  zone: "France",                         // ex : "Lyon et alentours — expédition partout en France"

  // Réseaux sociaux (laisser vide pour masquer l'icône)
  reseaux: {
    instagram: "",                        // ex : "https://instagram.com/rst3d"
    facebook: "",
    tiktok: "",
  },

  /* ---------------------------------------------------------------------
     PAIEMENT PAYPAL (PayPal + carte bancaire)
     1. Créez un compte PayPal Business (gratuit) : https://www.paypal.com/fr/business
     2. Sur https://developer.paypal.com > Apps & Credentials > onglet "Live",
        créez une application et copiez son "Client ID".
     3. Collez-le ci-dessous à la place de "test".
     Avec "test", PayPal fonctionne en mode bac à sable (paiements fictifs).
     --------------------------------------------------------------------- */
  paypal: {
    clientId: "test",                     // ← À REMPLIR : votre Client ID PayPal "Live"
  },
  devise: "EUR",

  /* ---------------------------------------------------------------------
     RÉCEPTION DES COMMANDES ET DEMANDES DE DEVIS
     Sans réglage, le formulaire ouvre l'application email du client
     (message pré-rempli vers votre adresse).
     Pour recevoir les demandes directement, sans action du client :
     créez un formulaire gratuit sur https://formspree.io et collez son
     adresse ici, ex : "https://formspree.io/f/abcdwxyz".
     --------------------------------------------------------------------- */
  formspree: "",

  /* ---------------------------------------------------------------------
     LIVRAISON (prix en euros)
     --------------------------------------------------------------------- */
  livraison: [
    { id: "domicile", label: "Livraison à domicile (Colissimo)", prix: 6.90, delai: "2 à 3 jours après fabrication", adresse: true },
    { id: "retrait",  label: "Retrait sur place", prix: 0, delai: "Sur rendez-vous", adresse: false },
  ],
  livraisonOfferteDes: 60,                // livraison offerte à partir de ce montant (0 pour désactiver)

  // Proposer aussi « virement / espèces au retrait » (la commande vous est envoyée, vous recontactez le client)
  autrePaiement: true,

  // Délai de fabrication indiqué aux clients
  delaiFabrication: "3 à 7 jours ouvrés",
};
