# Où trouver à Cholet

Guide local : on tape un produit (« un verre à bière ») et le site affiche les commerces de Cholet qui le vendent probablement, avec horaires, téléphone, itinéraire et carte.

Site statique (HTML, CSS, JavaScript), sans base de données pour l'instant. Prêt pour Vercel.

## Fichiers

- `index.html` : accueil, recherche, résultats et carte
- `commercants.html` : page pour les commerçants (fiche gratuite, mise en avant)
- `mentions-legales.html` : mentions légales et confidentialité (**à compléter : nom, SIRET, adresse, e-mail**)
- `js/config.js` : réglages (e-mail de contact, suggestions de recherche)
- `js/rayons.js` : types de commerces, rayons et **lexique des produits** (c'est ici qu'on ajoute des mots)
- `js/recherche.js` : moteur de recherche (accents, pluriels, fautes de frappe)
- `js/horaires.js` : lecture des horaires et statut « ouvert / fermé »
- `data/commerces.js` : les commerces (généré, ne pas modifier à la main)
- `outils/construire_donnees.py` : régénère `data/commerces.js` depuis l'export OpenStreetMap

## Ajouter un produit au lexique

Dans `js/rayons.js`, ajoutez le mot sur la ligne de la bonne famille, par exemple :
`verres_bar: verre, verres, verre a biere, ..., mon nouveau mot`

## Données

Commerces : © les contributeurs d'OpenStreetMap, licence ODbL. L'attribution doit rester visible sur le site.
