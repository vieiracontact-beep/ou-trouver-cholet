/* Produits qui ont leur propre page « Où acheter … à Cholet ? ».
   Format : "article + nom affiché" | recherche envoyée au moteur (facultatif, sinon le nom). */
module.exports = `
un verre à bière
des verres à vin
une flûte à champagne
de la vaisselle
une poêle
une cocotte
des ustensiles de cuisine
un mug personnalisé
de la décoration
des coussins
des rideaux
un tapis
un miroir
une lampe
un cadre photo
une bougie parfumée
du linge de maison
une housse de couette
un matelas
un canapé
des meubles
une cuisine équipée
un lave-linge|lave linge
un aspirateur
une machine à café
un cadeau de naissance
un cadeau d'anniversaire|cadeau anniversaire
un souvenir de Cholet
un mouchoir de Cholet
un bouquet de fleurs
une plante d'intérieur
des fleurs pour un deuil|fleurs deuil
du terreau
des graines de potager|graines
un sapin de Noël
des croquettes pour chien|croquettes chien
des croquettes pour chat|croquettes chat
un aquarium
des ballons hélium|ballons helium
un déguisement
de la décoration d'anniversaire|decoration anniversaire
des produits ménagers
une perceuse
des outils
de la peinture
du parquet
du carrelage
un robinet
des ampoules
une vitre sur mesure|vitre
un volet roulant
un double de clé|double de cle
un serrurier|serrure
un poêle à granulés|poele a granules
des produits pour piscine|produits piscine
une remorque en location|location remorque
des vêtements
un costume de mariage
une robe de soirée
un jean
des vêtements grande taille|vetements grande taille
de la lingerie
des vêtements pour enfant|vetements enfant
un maillot de bain
des chaussures
des baskets
des chaussures de sécurité|chaussures de securite
un sac à main
une ceinture
une valise
des bijoux
une alliance
une pile de montre
une montre
une retouche de pantalon|retouche pantalon
un cordonnier
un pressing
de la mercerie
du tissu
de la laine
un coiffeur
un barbier
une manucure
du maquillage
un parfum
un tatouage
des lunettes de vue
des lunettes de soleil
des lentilles de contact
un appareil auditif
une pharmacie
du matériel médical|materiel medical
un smartphone
une coque de téléphone|coque de telephone
une réparation d'écran de téléphone|reparation ecran
un chargeur de téléphone|chargeur telephone
un ordinateur portable
des cartouches d'encre|cartouches d encre
une télévision
une console de jeux|console
des jeux vidéo
des cartes Pokémon|cartes pokemon
un photographe
des photos d'identité|photos d identite
des photocopies
un jouet
des Lego|lego
un jeu de société
une poussette
un siège auto
des livres
des mangas
une BD|bd
un journal
des fournitures scolaires
de la papeterie
du matériel de loisirs créatifs|loisirs creatifs
une guitare
des vinyles
un vélo
un vélo électrique
une trottinette
des articles de sport
une raquette de padel
du matériel de camping|camping
une canne à pêche
des cigarettes électroniques|cigarette electronique
du tabac
une agence de voyages|agence de voyage
une voiture d'occasion|voiture d occasion
des pneus
une batterie de voiture
un contrôle technique|controle technique
une vidange
une station essence|station service
une bouteille de gaz
un scooter
un casque moto
du pain
des croissants
un gâteau d'anniversaire|gateau d anniversaire
une galette des rois
une bûche de Noël|buche de noel
des macarons
du chocolat
des bonbons
de la viande
un traiteur
du foie gras
du fromage
du poisson
des huîtres
des fruits et légumes
des produits locaux
des produits bio
du vin
du champagne
de la bière artisanale
des produits sans gluten
des produits halal
une épicerie fine
un point relais colis|point relais
des pompes funèbres
`.trim().split("\n").map(l => { const [affiche, req] = l.split("|"); return { affiche: affiche.trim(), requete: (req || affiche).trim() }; });
