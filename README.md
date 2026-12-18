# miel.alexis-vuadelle.com

Site du miel « Lez’abeilles du Père Adnet » : une page de présentation et un formulaire de
contact qui écrit à miel@alexis-vuadelle.com. Astro en pages fixes, formulaire traité en PHP.

## Prérequis

- Node 22.12 ou plus récent
- Docker Desktop démarré, pour les tests PHP (PHP n'est pas installé sur le PC)

## Travailler sur le site

```powershell
npm install
npm run dev        # http://localhost:4321
npm test           # construit le site et vérifie son contenu
npm run test:php   # vérifie le traitement du formulaire (sans envoyer de mail)
```

Les textes sont dans `src/pages/` : la page d’accueil (`index.astro`), `merci.astro`,
`erreur.astro` et `mentions-legales.astro`. Les prix et les questions fréquentes sont en haut
de `index.astro`.

Les sujets du formulaire existent à deux endroits qui doivent rester identiques :
la liste `sujets` de `src/pages/index.astro` et `MIEL_SUJETS` dans `public/contact-lib.php`.

## Mise en ligne (o2switch)

Une seule fois, dans cPanel :

1. **Domaines** : créer le sous-domaine `miel.alexis-vuadelle.com` et noter son dossier
   (par exemple `~/miel.alexis-vuadelle.com`).
2. **Comptes de messagerie** : créer la boîte `miel@alexis-vuadelle.com`, ou une redirection
   vers ta boîte habituelle. Le formulaire envoie depuis cette adresse. Si les mails du
   domaine ne sont pas hébergés chez o2switch, régler **Email Routing** sur « Remote »,
   sinon les messages restent sur le serveur et n’arrivent jamais.
3. **SSL/TLS Status** : lancer AutoSSL pour avoir le HTTPS sur le sous-domaine.

À chaque mise à jour :

1. `npm run build` sur le PC (le site est en pages fixes, le construire sous Windows ne pose
   pas de problème).
2. Envoyer **le contenu** du dossier `dist/` (pas le dossier lui-même) dans le dossier du
   sous-domaine, avec le gestionnaire de fichiers de cPanel ou en FTP, **y compris le fichier
   caché `.htaccess`** (il force le HTTPS).
3. Tester le formulaire en ligne : le message doit arriver sur miel@alexis-vuadelle.com et
   « Répondre » doit viser l’adresse du visiteur.
