# Mettre le jeu en service

Ce guide couvre le jeu en ligne, la sauvegarde, les classements, les portails de jeux et la vente des packs. Tout est écrit et essayé sur cet ordinateur, avec un faux Stripe. Il reste ce que toi seul peux faire : créer les comptes et ranger les clés.

**Ne donne jamais une clé Stripe ou un mot de passe à quelqu'un, et n'en écris jamais dans un fichier du projet : il est public sur GitHub.**

## Ce que ça coûte

| | Prix |
|---|---|
| Hébergement, serveur et base de données (Cloudflare, offre gratuite) | 0 € |
| Compte Stripe | 0 €, sans abonnement |
| Chaque vente | Stripe garde 1,5 % + 0,25 € (carte européenne standard) : sur 2,99 €, il reste environ 2,69 € |
| Litige bancaire | des frais Stripe peuvent s'ajouter |
| Médiateur de la consommation, obligatoire pour vendre à des particuliers en France | à ta charge, tarif selon le médiateur |
| Impôts et cotisations | selon ton statut |

L'offre gratuite de Cloudflare accepte 100 000 appels au serveur par jour ; charger le jeu lui-même ne compte pas. Au-delà, la boutique, la sauvegarde et le jeu en ligne s'arrêtent jusqu'au lendemain, sans facture. Pour les matchs en ligne, cela représente environ 18 heures de match par jour au total, soit plus de 200 matchs de 5 minutes. Ne prends pas l'offre payante et n'ajoute pas de carte bancaire.

## Pourquoi quitter GitHub Pages

GitHub interdit d'utiliser Pages pour un site de vente. Le code reste sur GitHub, mais le jeu vendu est servi par Cloudflare. Sur l'ancienne adresse, la boutique affiche seulement « Bientôt ».
La progression des joueurs est enregistrée par adresse : elle ne suit pas vers la nouvelle. Mieux vaut donc déménager avant d'avoir beaucoup de joueurs.

## 1. Mettre le jeu chez Cloudflare (environ 15 minutes)

1. Crée un compte gratuit sur cloudflare.com.
2. Va dans **Workers & Pages**, crée une application et choisis d'importer un dépôt GitHub. Autorise seulement le dépôt `Foot-caisse`.
3. Garde le nom `foot-caisse`, puis règle :
   - commande de build : `node serveur/preparer.mjs`
   - commande de déploiement : `npx wrangler deploy`
4. Lance. La base de données est créée toute seule. Tu obtiens une adresse en `foot-caisse.….workers.dev` : ouvre-la, le jeu doit marcher.
5. Vérifie que **Jeu en ligne** apparaît à l'accueil et **Sauvegarde** dans les réglages. Ouvre le jeu sur deux appareils et lance un match avec un code.

Le jeu en ligne, la sauvegarde et les classements marchent dès cette étape, sans Stripe et sans rien vendre. Remplis quand même `serveur/vendeur.mjs` (nom et e-mail au moins) : la page de confidentialité les affiche.

Ensuite, chaque envoi sur GitHub met ce site à jour.

## 2. Essayer la vente sans argent

1. Crée un compte sur stripe.com et reste en **mode test**.
2. Crée une **clé restreinte** de test (`rk_test_…`) : *Checkout Sessions* en écriture ; *PaymentIntents* et *Charges* en lecture ; rien d'autre.
3. Crée un **webhook** vers `https://TON-ADRESSE/api/stripe`, avec ces événements :
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`, `charge.dispute.created`, `charge.dispute.closed`.
4. Dans Cloudflare, ouvre `foot-caisse`, puis **Settings > Variables and Secrets**. Ajoute deux variables de type **Secret** :
   - `STRIPE_KEY` : la clé restreinte
   - `STRIPE_WEBHOOK` : le secret du webhook (`whsec_…`)
5. Ouvre la boutique du jeu, onglet **Premium**. « MODE TEST » doit s'afficher. Achète avec la carte d'essai `4242 4242 4242 4242`, une date future et un code quelconque.
6. Depuis Stripe, rembourse cet achat, puis recharge le jeu : le pack doit disparaître.

## 3. Ouvrir les vraies ventes

1. Vérifie ton statut : il faut une entreprise déclarée, dont l'activité couvre la vente en ligne. Demande à ton comptable pour la TVA, surtout pour les acheteurs d'autres pays.
2. Adhère à un médiateur de la consommation.
3. Remplis `serveur/vendeur.mjs`, relis les prix, puis fais relire les pages `/cgv`, `/mentions` et `/confidentialite` : ce sont des modèles, pas un avis juridique.
4. Dans Stripe, active le compte réel et les **reçus par e-mail** pour les paiements réussis. Crée la clé restreinte et le webhook réels, et remplace les deux secrets dans Cloudflare.
5. Passe `ventes: false` à `ventes: true`. Tant qu'une ligne est vide, le serveur garde les vraies ventes fermées.
6. Fais un premier achat toi-même, puis rembourse-le.

## 4. Publier sur les portails de jeux

`node src/portails.js` crée deux archives dans le dossier `portails/`. Elles n'ont ni packs payants ni jeu en ligne, car ces parties dépendent de ton serveur. Tout le reste y est, défi de la semaine et saisons compris.

**itch.io, à faire en premier**
1. Crée un compte, puis un projet de type **HTML**.
2. Envoie `foot-caisse-itch.zip` et coche « This file will be played in the browser ».
3. Taille conseillée : 1280 × 720. Coche le bouton plein écran et l'option mobile en paysage.
4. Laisse le projet en brouillon, essaie-le, puis publie.

**CrazyGames, à partir du 11 janvier 2027**
1. Les nouveaux développeurs ne peuvent rien soumettre du 21 décembre au 10 janvier. Tu peux préparer un brouillon.
2. Un seul jeu à la fois, et trois refus de suite bloquent les envois pendant 14 jours : essaie bien le jeu dans leur outil **Preview** avant.
3. Envoie `foot-caisse-crazygames.zip`. Active l'option **Progress Save**, sinon la progression n'est pas gardée. Oriente le mobile en paysage.
4. Les publicités passent entre deux matchs. Elles ne rapportent qu'après leur « Full Launch », pas pendant le lancement de base.

## Le nom

Le 28 décembre 2026, la base des marques de l'INPI (France, Europe, international) ne donnait aucune marque en vigueur contenant « foot caisse ». Ce n'est pas une garantie : l'INPI conseille une recherche de similarités, payante, avant de déposer une marque.
N'écris jamais « Rocket League » dans le titre, la description, les mots-clés ou les images : c'est une marque d'un autre éditeur. Écris plutôt « football en voiture » ou « car soccer ».

## Au quotidien

- **Rembourser** : depuis Stripe, en totalité. Le pack est retiré tout seul. Un remboursement partiel ne retire rien.
- **Un joueur a perdu son code** : retrouve son paiement dans Stripe avec son reçu, copie le numéro de session (`cs_live_…`) et envoie-lui `https://TON-ADRESSE/?achat=cs_live_…`.
- **Fermer la vente** : remets `ventes: false`. Les packs déjà achetés continuent de marcher.
- **Classements** : les scores viennent du navigateur des joueurs. Le serveur vérifie la durée et les valeurs possibles, mais un tricheur doué peut passer. N'offre donc jamais de lot de valeur aux premiers.
- **Limite connue** : les packs sont affichés par le navigateur. Un bricoleur peut les faire apparaître chez lui sans payer. Cela ne lui donne ni avantage en ligne ni vrai code d'achat.
- **Performances** : le Pack Performance et les améliorations en pièces ne comptent que contre l'ordinateur et à deux sur le même écran. En ligne et dans le défi de la semaine, toutes les voitures sont identiques. Garde cette règle : elle est annoncée dans les conditions de vente.

## Pour essayer sur cet ordinateur

`node serveur/essai.mjs`, puis ouvre http://localhost:8124 : la boutique marche avec un faux paiement.
`node serveur/test.mjs` lance les 21 essais du serveur.
Pour le jeu en ligne : `node serveur/preparer.mjs`, puis `npx wrangler@4 dev`.

Après un changement dans `src/` : `node src/build.js`, puis `node src/portails.js`.

## Partage et installation

- `partage.jpg` est l'image affichée quand quelqu'un partage le lien du jeu. Son adresse est écrite dans `index.html` et `src/build.js`. Si le jeu change d'adresse, corrige-la aux deux endroits.
- `manifest.webmanifest`, `sw.js` et le dossier `icones/` rendent le jeu installable et jouable sans connexion. Garde-les à côté de `Foot-Caisse.html`. Si tu changes le moteur 3D, augmente aussi le numéro de `CACHE` dans `sw.js`.
- La vidéo d'un but est créée sur l'appareil du joueur. Rien n'est envoyé au serveur.
