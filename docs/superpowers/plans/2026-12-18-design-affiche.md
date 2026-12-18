# Design aligné sur l'affiche — plan

> Exécution : inline (Alexis : « Oui, vas-y »), une relecture indépendante à la fin.

**Goal:** donner à la page d'accueil l'habillage de l'affiche, avec ses propres images.
**Spec:** `docs/superpowers/specs/2026-12-18-design-affiche-design.md`

## Global Constraints

- Couleurs affiche : brun #4D2600, doré texte #D48A00, doré cadres #D1921F — décoration seulement ;
  texte et champs gardent `--or` #B8862B / `--or-texte` #8A5E12.
- Aucune police externe ; pas de Great Vibes.
- Pas de débordement horizontal à 360 px ; toutes les `<img>` ont un `alt` (vide pour la décoration).

## Review Focus

1. 360 px : rameau / abeille de profil / aquarelle ne recouvrent ni le logo ni les boutons.
2. Les pots de tailles différentes restent alignés (poids et prix sur la même ligne) en deux colonnes.
3. Le logo reste net sur écran haute densité et lisible par les lecteurs d'écran (alt).
4. Poids de la page après ajout des aquarelles.
5. Le cadre double ne déborde pas de l'écran sur téléphone.

### Task 1 : images de l'affiche

- Extraire de la page 1 du PDF (PyMuPDF, masque de transparence appliqué) vers `src/assets/affiche/`,
  bords transparents rognés : `abeille`, `abeille-vol`, `rameau`, `aquarelle`, `alveoles`, `feuilles`,
  `ornement-fleur`, `volute-pots` (verticale), `volute-bandeau` (verticale), `goutte`, `icone-provenance`,
  `icone-especes`, `ornement-bas`, `pot-500`, `pot-950`.
- `logo.png` : rendu de la zone du titre, toutes les images masquées sauf les volutes du « du », fond transparent.
- Supprimer `src/assets/abeille.png`, `pot-500.png`, `pot-950.png` (découpes du flyer).

### Task 2 : tests (rouge)

`tests/site.test.mjs` :
- `home content` : `Miel d’abeilles noires · Ardennes` → `Miel d’abeilles noires` ; `Paiement en espèces uniquement`
  → `Vente exclusivement en espèces` ; ajouter `Provenance du miel`.
- `logo is an image named for screen readers` : le `<h1>` contient une `<img` d'alt `Lez’abeilles du Père Adnet`.
- `every image has an alt` : chaque `<img` de l'accueil porte un attribut `alt`.
- `no script font shipped` : aucun fichier `great-vibes` dans `dist/_astro`.
Expected : `npm test` rouge sur ces quatre tests seulement.

### Task 3 : page d'accueil

`src/pages/index.astro`, `src/layouts/Base.astro`, `src/styles/global.css`, `package.json` :
en-tête, cadre double, bandeau, ornement du bas, Montserrat 700/800 pour poids et prix,
retrait de Great Vibes (`npm uninstall @fontsource/great-vibes`).
Expected : `npm test` vert ; `npm run test:php` inchangé (OK).

### Task 4 : vérification

Navigateur à 360, 768 et 1280 px : pas de débordement (`scrollWidth`), pas d'erreur console, captures.
Poids des images de l'accueil (fichiers de `dist/_astro` référencés par `index.html`).
