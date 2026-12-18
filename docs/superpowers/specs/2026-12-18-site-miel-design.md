# Site miel.alexis-vuadelle.com — design

## Pourquoi

Alexis Vuadelle revend en direct le miel « Lez'abeilles du Père Adnet », récolté dans les
Ardennes par Christian & Gilles Adnet. Les gens qui reçoivent la carte de visite ou voient
l'affiche doivent trouver sur le site les réponses à leurs questions, et pouvoir écrire
s'il leur en reste.

## Objectifs

- Présenter le miel : abeilles noires, récolte printemps & été, provenance, les deux pots et leurs prix.
- Répondre aux questions courantes des particuliers.
- Un formulaire de contact qui arrive sur miel@alexis-vuadelle.com.

## Non-objectifs

- Pas de vente ni de paiement en ligne (espèces uniquement, en main propre).
- Pas de CMS : le contenu se modifie dans le code.
- Pas de section commerçants pour l'instant : une ligne les renvoie vers le formulaire.

## Anti-objectifs (échec même si « ça marche »)

- Un site qui ne ressemble pas à la carte et à l'affiche.
- Un formulaire qui laisse passer le spam en masse, ou qui permet d'envoyer des mails à
  d'autres adresses (injection d'en-têtes).
- Des allégations santé sur le miel (interdites par la réglementation).

## Contraintes

- Hébergement o2switch (cPanel), sous-domaine miel.alexis-vuadelle.com.
- Astro en sortie statique ; le formulaire est traité par un script PHP.
- Pensé d'abord pour le téléphone (les visiteurs arrivent depuis la carte).
- Charte de la carte et de l'affiche : fond crème, brun foncé, or ; Playfair Display pour les
  titres, Montserrat pour le texte, une écriture manuscrite pour « Père Adnet ».

## Approches envisagées

1. **Astro statique + `contact.php`** — retenue (choix d'Alexis). PHP tourne nativement chez
   o2switch, le site peut être construit sur le PC sans le problème des chemins Windows,
   même principe que `webhook-payload.php` dans `honey-selling-site`.
2. Astro en mode serveur (Node.js) + envoi de mail en JavaScript — écartée : application Node à
   faire tourner dans cPanel, build obligatoire sur le serveur (problème déjà vécu sur le portfolio).
3. Service de formulaire externe (Formspree, Web3Forms…) — écartée : les messages passent par un
   tiers, quotas en gratuit.

## Ce que voit le visiteur

Page d'accueil `/`, une seule page en sections :

1. **En-tête** : abeille, « Lez'abeilles du Père Adnet », « Miel d'abeilles noires · Ardennes »,
   boutons « Appeler » (lien `tel:`) et « Écrire » (vers le formulaire).
2. **Le miel** : photos des pots ; 500 g — 15 € (soit 24,00 € le kilo) ; 950 g — 25 €
   (soit 21,05 € le kilo) ; récolte de printemps & été ; paiement en espèces uniquement.
3. **D'où il vient** : Villers-Semeuse, Les Ayvelles & Saint-Marceau ; production familiale de
   Christian & Gilles Adnet ; vente directe, circuit court.
4. **Questions fréquentes** (blocs dépliables) : comment en avoir, paiement, pourquoi des abeilles
   noires, cristallisation, conservation. Textes rédigés par Claude, à relire par Alexis.
5. **Contact** : formulaire + téléphone. Une ligne « Vous êtes commerçant ? Écrivez-nous » au-dessus.
6. **Pied de page** : téléphone, mail, lien vers les mentions légales.

Pages annexes : `/merci/` (message bien envoyé), `/erreur/` (envoi raté, avec le numéro de
téléphone), `/mentions-legales/`.

## Formulaire

- Envoi (POST) vers `/contact.php`, placé dans `public/` et donc copié tel quel dans `dist/`.
- Champs : nom (requis), e-mail (requis, vérifié), téléphone (facultatif), sujet (question sur le
  miel / commande / je suis commerçant / autre), message (requis, 5000 caractères max).
- Anti-spam : un champ piège invisible ; s'il est rempli, rien n'est envoyé.
- Sécurité : destinataire écrit en dur dans le script ; retours à la ligne retirés du nom et de
  l'e-mail ; expéditeur = miel@alexis-vuadelle.com, « Répondre à » = l'adresse du visiteur.
- Après envoi : redirection vers `/merci/`, ou `/erreur/` si l'envoi échoue.
- Fonctionne sans JavaScript.

## Mise en ligne

- `npm run build` sur le PC, puis envoi du contenu de `dist/` dans le dossier du sous-domaine
  (gestionnaire de fichiers cPanel ou FTP). Les étapes sont écrites dans le README.
- Côté Alexis, dans cPanel : créer le sous-domaine `miel`, créer la boîte (ou une redirection)
  miel@alexis-vuadelle.com.

## Choix faits par Claude (à corriger si besoin)

- Images des pots et de l'abeille découpées dans l'affiche, faute de fichiers originaux.
- Polices hébergées sur le site plutôt que chargées depuis Google (pas d'adresse IP des
  visiteurs envoyée à Google).
- Pas de liste de points de vente pour l'instant : aucune adresse connue, facile à ajouter.
- Pas de limite d'envois par adresse IP au départ : le champ piège suffit pour un petit site ;
  à ajouter si le spam arrive.

## Mentions légales (décidé par Alexis)

- Éditeur : Alexis Vuadelle, particulier, « basé à Clamart » (pas d'adresse complète).
- Contact : miel@alexis-vuadelle.com, 07 49 84 24 04.
- Hébergeur : o2switch (coordonnées publiques).
- Données du formulaire : servent seulement à répondre, pas de stockage sur le site.

Design validé par Alexis le 2026-12-18.
