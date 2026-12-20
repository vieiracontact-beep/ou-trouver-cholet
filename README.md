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

## Pages générées

Après toute modification des données (`data/commerces.js`) ou du lexique, relancez :

```
node outils/generer-pages.js
```

Cela régénère les 160+ pages `produits/`, `ouvert-le-dimanche.html`, `marches.html`, `fabrique-a-cholet.html`, `ouvert-maintenant.html`, `bons-plans.html`, `carte-cadeau.html`, `sitemap.xml` et `robots.txt`.
La liste des produits qui ont leur page est dans `outils/produits-seo.js`.
Le domaine utilisé dans le sitemap se règle avec la variable `DOMAINE` (par défaut https://ou-trouver-cholet.vercel.app, à remplacer quand le nom de domaine sera acheté).

## Base de données (Supabase, projet « ou-trouver-cholet », région Paris)

- `recherches` : recherches tapées (anonymes) → onglet « Recherches » de l'admin
- `evenements` : affichages, ouvertures de fiche, clics Appeler / Itinéraire / Site → rapport mensuel commerçant
- `bons_plans` : offres des commerçants, gérées depuis l'admin, affichées sur le site
- `interets_carte` : liste d'attente de la carte cadeau
- `admins` : e-mails autorisés à se connecter à `admin.html`

Le public peut seulement **ajouter** des lignes (recherches, clics, inscriptions) et **lire** les bons plans en cours. Tout le reste n'est lisible que par un administrateur connecté.

## Administration

`admin.html` (non référencée par Google). Première fois : tapez votre e-mail administrateur et un mot de passe, cliquez « Créer mon compte », confirmez l'e-mail reçu, puis connectez-vous.

## Tester la recherche

`outils/tests/` contient 524 recherches réalistes avec le type de commerce attendu. Pour tout vérifier après une modification du vocabulaire (`js/rayons.js`) :

    node outils/tests/tester.js . outils/tests/requetes.txt
    node outils/tests/tester.js . outils/tests/requetes2.txt
    node outils/tests/tester.js . outils/tests/requetes3.txt
