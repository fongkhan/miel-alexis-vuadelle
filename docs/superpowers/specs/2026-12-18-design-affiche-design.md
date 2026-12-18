# Design du site aligné sur l'affiche — design court

Date : 2026-12-18. Validé par Alexis (« Oui, vas-y »).

## Pourquoi

Alexis a une affiche de vente (`Affiche Vente Miel Père Adnet.pdf`, 2 pages : vente, et la même titrée
« Dépôt-Vente »). Le site doit avoir le même habillage, pour qu'on reconnaisse la marque d'un support à l'autre.

## Ce que contient l'affiche

- Polices : « Lez'abeilles » en Times New Roman MT Pro Bold Condensed, « Père Adnet » en Mistrully
  (toutes deux payantes), le reste en Liberation Sans / Arial gras. Brun #4D2600, doré #D48A00.
- Cadres vectoriels dorés #D1921F : cadre double autour des pots, cadre simple autour du bandeau.
- 18 images avec transparence : abeille du haut, abeille de profil, rameau doré, aquarelles de miel
  (haut droit, bas gauche), alvéoles (haut gauche, bas droit), feuilles brunes, ornement à fleur,
  volutes, ligne avec goutte de miel, icônes provenance et espèces, ornement du bas, les deux pots.

## Approches envisagées

1. **Reprendre les vraies images de l'affiche (retenue).** Fidèle, et meilleure qualité que les découpes actuelles.
2. Imiter l'affiche en CSS seulement : plus léger, mais loin du rendu (pas d'aquarelles, d'abeilles, d'ornements).

Logo : image tirée de l'affiche (ses polices sont payantes, impossible de les servir comme polices web),
avec le nom complet en texte alternatif. Le texte en direct avec des polices proches a été écarté : il ne ressemble pas.

## Ce qui change

- **En-tête** : abeille du haut, logo en image dans le `<h1>`, rameau doré à gauche, abeille de profil à droite,
  aquarelle de miel en haut à droite, alvéoles en haut à gauche. Boutons Appeler / Écrire conservés.
  Le slogan « Miel d'abeilles noires · Ardennes » disparaît (doublon du titre du cadre).
  Sur téléphone, rameau et abeille de profil rapetissent et ne recouvrent pas le logo.
- **Le miel** : un seul cadre doré double (au lieu de deux cartes), feuilles brunes posées sur son bord haut,
  titre « Miel d'abeilles noires » + « Récolte de printemps & été », ornement à fleur, pots côte à côte séparés
  par une volute verticale, poids et prix en gras (sans serif), ligne à goutte entre les deux, prix au kilo dessous.
  Sur téléphone : pots l'un sous l'autre.
- **Bandeau** : cadre doré simple, deux colonnes avec icônes — « Provenance du miel : Ardennes » + communes,
  et « Vente exclusivement en espèces » (texte de l'affiche). Remplace la section « D'où il vient » et la ligne
  « Paiement en espèces uniquement ». La phrase sur Christian & Gilles Adnet reste sous le bandeau.
- **Bas de page** : ornement doré de l'affiche juste avant le pied de page.

## Ce qui ne change pas

- Questions fréquentes, formulaire, pages merci / erreur / mentions légales, pied de page.
- Playfair Display (titres) et Montserrat (texte) ; Great Vibes n'est plus utilisée et part.
- Le doré vif de l'affiche ne sert qu'à la décoration : le petit texte doré et les bordures des champs gardent
  les ors foncés actuels (contraste AA).
- La page 2 de l'affiche (« Dépôt-Vente ») n'est pas utilisée : le site ne s'adresse pas aux commerçants.

## Contraintes

- Images décoratives : `alt=""`, derrière le contenu, sans débordement horizontal à 360 px.
- Images servies via `astro:assets` (WebP redimensionné) ; vérifier le poids de la page.
- Les tests existants restent verts, sauf les deux textes volontairement changés.
