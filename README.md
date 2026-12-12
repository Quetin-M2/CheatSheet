# RST3D — Boutique en ligne (impression 3D & gravure laser)

Site vitrine et boutique aux couleurs du logo RST3D, utilisable sur ordinateur, tablette et téléphone.

- **Présentation** : accueil, savoir-faire, étapes de commande, dernières créations, matériaux
- **Galerie** : réalisations filtrables par catégorie, agrandissement au toucher, bouton « Commander » ou « Demander un devis »
- **Commandes** : boutique avec options (couleur, taille, texte à graver…) et formulaire de **devis sur mesure**
- **Paiement** : panier, choix de livraison, acceptation des CGV, paiement **PayPal ou carte bancaire** (via PayPal), et option « payer autrement » (virement, espèces au retrait)
- Pages **Mentions légales** et **CGV** (modèles à compléter)

Le site est 100 % statique (HTML, CSS, JavaScript) : pas de serveur ni de base de données, hébergement gratuit possible.

## Fichiers à modifier

| Fichier | Contenu |
|---|---|
| `js/config.js` | Email, téléphone, réseaux sociaux, **Client ID PayPal**, frais de livraison, Formspree |
| `js/produits.js` | Le catalogue : noms, prix, photos, descriptions, options |
| `assets/produits/` | Vos photos (remplacez les illustrations d'exemple `.svg`) |
| `index.html` | Textes de présentation, mentions légales et CGV (passages surlignés en jaune) |

Les couleurs se changent en haut de `css/style.css` (variables `--cyan`, `--green`, etc.).

## Avant la mise en ligne

1. **Email** : dans `js/config.js`, remplacez `contact@example.com` par votre adresse.
2. **PayPal** :
   - créez un compte PayPal Business (gratuit) ;
   - sur [developer.paypal.com](https://developer.paypal.com) › *Apps & Credentials* › onglet **Live**, créez une application et copiez le **Client ID** ;
   - collez-le dans `js/config.js` à la place de `"test"`.
   Tant que la valeur est `"test"`, PayPal est en mode bac à sable (paiements fictifs) et un bandeau « Mode test » s'affiche sur la page Paiement.
3. **Réception des demandes de devis** (recommandé) : créez un formulaire gratuit sur [formspree.io](https://formspree.io) et collez son adresse dans `formspree`. Sinon, le formulaire ouvre l'application email du visiteur avec un message pré-rempli.
4. **Photos et produits** : mettez vos photos dans `assets/produits/` et modifiez `js/produits.js` (le fichier explique chaque champ). Les produits et descriptions actuels sont **des exemples**.
5. **Mentions légales et CGV** : complétez les passages surlignés dans `index.html` (SIRET, adresse, hébergeur, médiateur, régime de TVA…).

## Comment arrivent les commandes ?

- **Paiement PayPal / carte** : PayPal vous prévient par email à chaque paiement. Le détail (articles, options choisies comme le texte à graver ou la couleur, message du client, adresse de livraison, référence `RST-AAMMJJ-XXXX`) se trouve dans les détails de la transaction, sur votre compte PayPal.
  Si Formspree est configuré, vous recevez en plus un récapitulatif complet par email.
- **Devis et « payer autrement »** : envoyés par Formspree, ou par l'application email du client.

> **Important** : le site calcule les prix dans le navigateur du client (il n'y a pas de serveur). Avant d'expédier, vérifiez toujours dans votre compte PayPal que le montant reçu correspond bien à la commande.

## Mettre le site en ligne (gratuit)

- **Netlify** : sur [app.netlify.com/drop](https://app.netlify.com/drop), glissez-déposez le dossier du site. C'est en ligne en quelques secondes.
- **GitHub Pages** : dans les réglages du dépôt › *Pages*, choisissez la branche et le dossier racine (`/`). Sur un dépôt privé, GitHub Pages nécessite un abonnement payant.
- **Cloudflare Pages** fonctionne aussi.

Vous pourrez ensuite relier votre propre nom de domaine (ex. `rst3d.fr`).

## Tester sur votre ordinateur

Ouvrez un terminal dans le dossier du site et lancez :

```
python3 -m http.server 8000
```

puis ouvrez http://localhost:8000. (Ouvrir directement `index.html` fonctionne aussi, mais PayPal a besoin d'une vraie adresse web pour s'afficher correctement.)

## Crédits

- Police **Exo 2** (licence SIL Open Font License), hébergée dans `assets/fonts/` : aucune requête vers Google.
- Icônes **Lucide** (licence ISC).
