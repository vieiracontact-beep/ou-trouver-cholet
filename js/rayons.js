/* Où trouver à Cholet — rayons, types de commerces et lexique des produits.
   Les clés de type (ex. "shop=florist") viennent d'OpenStreetMap. */

// Types de commerces : clé OSM -> libellé affiché + rayon
window.TYPES = {
  "shop=supermarket": ["Supermarché / hypermarché", "alim"],
  "shop=convenience": ["Supérette / épicerie", "alim"],
  "shop=convenience;gas": ["Supérette (station)", "alim"],
  "shop=general": ["Bazar / magasin général", "maison"],
  "shop=frozen_food": ["Surgelés", "alim"],
  "shop=bakery": ["Boulangerie", "alim"],
  "shop=pastry": ["Pâtisserie", "alim"],
  "shop=butcher": ["Boucherie / charcuterie", "alim"],
  "shop=deli": ["Épicerie fine / traiteur", "alim"],
  "shop=cheese": ["Fromagerie", "alim"],
  "shop=seafood": ["Poissonnerie", "alim"],
  "shop=chocolate": ["Chocolaterie", "alim"],
  "shop=confectionery": ["Confiserie", "alim"],
  "shop=alcohol": ["Cave / boissons", "alim"],
  "shop=wine": ["Caviste", "alim"],
  "shop=farm": ["Vente à la ferme / producteur", "alim"],
  "shop=greengrocer": ["Primeur / fruits et légumes", "alim"],
  "amenity=marketplace": ["Marché", "alim"],

  "shop=clothes": ["Vêtements", "mode"],
  "shop=shoes": ["Chaussures", "mode"],
  "shop=fashion_accessories": ["Accessoires de mode", "mode"],
  "shop=leather": ["Maroquinerie", "mode"],
  "shop=bag": ["Sacs et bagagerie", "mode"],
  "shop=jewelry": ["Bijouterie", "mode"],
  "shop=watches": ["Horlogerie / montres", "mode"],
  "shop=second_hand": ["Dépôt-vente / occasion", "mode"],
  "shop=charity": ["Boutique solidaire", "mode"],
  "shop=fabric": ["Tissus", "mode"],
  "shop=sewing": ["Mercerie / couture", "mode"],
  "craft=dressmaker": ["Retouches / couturière", "services"],
  "shop=dry_cleaning": ["Pressing", "services"],
  "shop=laundry": ["Laverie", "services"],
  "craft=shoemaker": ["Cordonnerie", "services"],

  "shop=hairdresser": ["Coiffeur", "beaute"],
  "shop=beauty": ["Institut de beauté", "beaute"],
  "shop=cosmetics": ["Cosmétiques", "beaute"],
  "shop=perfumery": ["Parfumerie", "beaute"],
  "shop=hairdresser_supply": ["Produits pour coiffure", "beaute"],
  "shop=tattoo": ["Tatouage", "beaute"],
  "shop=optician": ["Opticien", "sante"],
  "shop=hearing_aids": ["Audioprothésiste", "sante"],
  "amenity=pharmacy": ["Pharmacie", "sante"],
  "shop=chemist": ["Droguerie / hygiène", "sante"],
  "shop=medical_supply": ["Matériel médical", "sante"],

  "shop=interior_decoration": ["Décoration", "maison"],
  "shop=furniture": ["Meubles", "maison"],
  "shop=bed": ["Literie", "maison"],
  "shop=kitchen": ["Cuisiniste", "maison"],
  "shop=variety_store": ["Bazar / déstockage", "maison"],
  "shop=gift": ["Cadeaux / souvenirs", "maison"],
  "shop=candles": ["Bougies", "maison"],
  "shop=florist": ["Fleuriste", "maison"],
  "shop=pet": ["Animalerie", "maison"],
  "shop=garden_centre": ["Jardinerie", "maison"],
  "shop=antiques": ["Antiquités / brocante", "maison"],
  "shop=collector": ["Objets de collection", "loisirs"],
  "shop=appliance": ["Électroménager", "tech"],
  "shop=fireplace": ["Cheminées / poêles", "bricolage"],
  "shop=swimming_pool": ["Piscines / spas", "bricolage"],
  "shop=flooring": ["Revêtements de sol", "bricolage"],

  "shop=doityourself": ["Magasin de bricolage", "bricolage"],
  "shop=hardware": ["Quincaillerie", "bricolage"],
  "shop=building_materials": ["Matériaux de construction", "bricolage"],
  "shop=tool_hire": ["Location d'outils", "bricolage"],
  "shop=glaziery": ["Vitrerie / miroiterie", "bricolage"],
  "shop=rental": ["Location de matériel", "bricolage"],
  "craft=builder": ["Entreprise du bâtiment", "bricolage"],
  "craft=window_construction": ["Fenêtres / menuiseries", "bricolage"],
  "craft=door_construction;window_construction": ["Portes et fenêtres", "bricolage"],
  "craft=metal_construction": ["Métallerie / serrurerie", "bricolage"],
  "craft=electrician": ["Électricien", "bricolage"],
  "craft=cleaning": ["Nettoyage", "services"],
  "craft=constructeur_maisons_individuelles": ["Constructeur de maisons", "bricolage"],

  "shop=mobile_phone": ["Téléphonie", "tech"],
  "shop=electronics": ["Électronique / high-tech", "tech"],
  "shop=computer": ["Informatique", "tech"],
  "craft=electronics_repair": ["Réparation électronique", "tech"],
  "shop=repair": ["Réparation", "tech"],
  "shop=video_games": ["Jeux vidéo", "loisirs"],
  "shop=photo": ["Photo", "tech"],
  "craft=photographer": ["Photographe", "services"],
  "shop=copyshop": ["Reprographie / impression", "services"],

  "shop=toys": ["Jouets", "loisirs"],
  "shop=games": ["Jeux de société", "loisirs"],
  "shop=baby_goods": ["Puériculture", "loisirs"],
  "shop=books": ["Librairie", "loisirs"],
  "shop=newsagent": ["Presse / tabac-presse", "loisirs"],
  "shop=stationery": ["Papeterie", "loisirs"],
  "shop=music": ["Musique / disques", "loisirs"],
  "shop=craft": ["Loisirs créatifs", "loisirs"],
  "shop=sports": ["Articles de sport", "loisirs"],
  "shop=bicycle": ["Vélos", "loisirs"],
  "shop=fishing": ["Pêche", "loisirs"],
  "shop=tobacco": ["Bureau de tabac", "loisirs"],
  "shop=e-cigarette": ["Cigarette électronique", "loisirs"],
  "shop=travel_agency": ["Agence de voyages", "services"],

  "shop=car": ["Concession automobile", "auto"],
  "shop=car_repair": ["Garage / entretien auto", "auto"],
  "shop=motorcycle": ["Motos / scooters", "auto"],
  "shop=car_parts": ["Pièces et accessoires auto", "auto"],
  "shop=caravan": ["Camping-cars / caravanes", "auto"],
  "amenity=fuel": ["Station-service", "auto"],
  "shop=gas": ["Bouteilles de gaz", "auto"],

  "shop=funeral_directors": ["Pompes funèbres", "services"],
  "shop=outpost": ["Point retrait", "services"],
  "shop=mall": ["Centre commercial", "maison"],
};

// Rayons affichés sur l'accueil
window.RAYONS = {
  alim: { nom: "Alimentation", icone: "basket", exemple: "du fromage de chèvre" },
  maison: { nom: "Maison & déco", icone: "lamp", exemple: "un verre à bière" },
  mode: { nom: "Mode & accessoires", icone: "shirt", exemple: "une ceinture" },
  beaute: { nom: "Beauté & coiffure", icone: "sparkles", exemple: "un parfum" },
  sante: { nom: "Santé & optique", icone: "glasses", exemple: "des lentilles" },
  bricolage: { nom: "Bricolage & travaux", icone: "hammer", exemple: "une perceuse" },
  tech: { nom: "High-tech & réparation", icone: "smartphone", exemple: "une coque de téléphone" },
  loisirs: { nom: "Loisirs, jeux & sport", icone: "gamepad-2", exemple: "un jeu de société" },
  auto: { nom: "Auto & moto", icone: "car", exemple: "une batterie de voiture" },
  services: { nom: "Services", icone: "scissors", exemple: "une retouche de pantalon" },
};

/* Familles : un besoin -> les types de commerces qui y répondent, du plus probable au moins probable. */
window.FAMILLES = {
  courses: ["shop=supermarket", "shop=convenience", "shop=general", "shop=convenience;gas", "amenity=marketplace"],
  surgeles: ["shop=frozen_food", "shop=supermarket"],
  pain: ["shop=bakery", "shop=pastry", "shop=supermarket", "shop=convenience"],
  patisserie: ["shop=pastry", "shop=bakery", "shop=chocolate"],
  viande: ["shop=butcher", "shop=deli", "shop=supermarket", "amenity=marketplace"],
  traiteur: ["shop=deli", "shop=butcher", "shop=pastry", "shop=supermarket"],
  fromage: ["shop=cheese", "shop=deli", "amenity=marketplace", "shop=supermarket"],
  poisson: ["shop=seafood", "amenity=marketplace", "shop=supermarket"],
  chocolat: ["shop=chocolate", "shop=confectionery", "shop=pastry", "shop=supermarket"],
  bonbons: ["shop=confectionery", "shop=chocolate", "shop=variety_store", "shop=supermarket", "shop=newsagent"],
  alcool: ["shop=wine", "shop=alcohol", "shop=deli", "shop=supermarket"],
  biere: ["shop=alcohol", "shop=wine", "shop=supermarket", "shop=convenience"],
  fruits: ["shop=greengrocer", "amenity=marketplace", "shop=farm", "shop=supermarket"],
  local: ["shop=farm", "amenity=marketplace", "shop=deli", "shop=cheese"],
  bio: ["shop=supermarket", "shop=farm", "shop=greengrocer", "shop=deli"],
  epicerie_fine: ["shop=deli", "shop=wine", "shop=chocolate", "shop=cheese"],
  boissons: ["shop=supermarket", "shop=convenience", "shop=alcohol"],

  arts_table: ["shop=interior_decoration", "shop=variety_store", "shop=gift", "shop=general", "shop=supermarket"],
  verres_bar: ["shop=interior_decoration", "shop=variety_store", "shop=alcohol", "shop=wine", "shop=gift", "shop=supermarket"],
  cuisine_ustensiles: ["shop=variety_store", "shop=interior_decoration", "shop=general", "shop=supermarket", "shop=doityourself"],
  deco: ["shop=interior_decoration", "shop=gift", "shop=candles", "shop=variety_store", "shop=furniture", "shop=florist"],
  linge_maison: ["shop=interior_decoration", "shop=bed", "shop=fabric", "shop=variety_store", "shop=supermarket"],
  meubles: ["shop=furniture", "shop=interior_decoration", "shop=bed", "shop=antiques", "shop=second_hand", "shop=charity"],
  literie: ["shop=bed", "shop=furniture"],
  cuisine_equipee: ["shop=kitchen", "shop=doityourself", "shop=furniture"],
  electromenager: ["shop=appliance", "shop=electronics", "shop=kitchen", "shop=supermarket"],
  cadeaux: ["shop=gift", "shop=interior_decoration", "shop=chocolate", "shop=florist", "shop=jewelry", "shop=books", "shop=candles", "shop=toys"],
  bougies: ["shop=candles", "shop=interior_decoration", "shop=gift", "shop=variety_store"],
  fleurs: ["shop=florist", "shop=garden_centre", "shop=supermarket"],
  jardin: ["shop=garden_centre", "shop=doityourself", "shop=hardware", "shop=florist"],
  animaux: ["shop=pet", "shop=garden_centre", "shop=supermarket", "shop=farm"],
  veterinaire: ["amenity=veterinary"],
  fete: ["shop=variety_store", "shop=gift", "shop=general", "shop=toys", "shop=supermarket", "shop=pastry"],
  deguisement: ["shop=toys", "shop=variety_store", "shop=gift", "shop=general"],
  menage: ["shop=supermarket", "shop=chemist", "shop=variety_store", "shop=doityourself", "shop=convenience"],
  hygiene: ["shop=chemist", "amenity=pharmacy", "shop=supermarket", "shop=cosmetics"],
  occasion: ["shop=second_hand", "shop=charity", "shop=antiques", "shop=collector"],
  antiquites: ["shop=antiques", "shop=collector", "shop=second_hand"],

  bricolage: ["shop=doityourself", "shop=hardware", "shop=building_materials"],
  outillage: ["shop=hardware", "shop=doityourself", "shop=tool_hire", "shop=building_materials"],
  materiaux: ["shop=building_materials", "shop=doityourself", "craft=builder"],
  peinture: ["shop=doityourself", "shop=hardware", "shop=building_materials", "shop=interior_decoration"],
  sol: ["shop=flooring", "shop=doityourself", "shop=building_materials"],
  plomberie: ["shop=doityourself", "shop=hardware", "shop=building_materials"],
  electricite: ["shop=doityourself", "shop=hardware", "craft=electrician", "shop=electronics"],
  vitre: ["shop=glaziery", "craft=window_construction", "craft=door_construction;window_construction", "shop=doityourself"],
  fenetres: ["craft=window_construction", "craft=door_construction;window_construction", "shop=glaziery", "shop=doityourself"],
  serrurerie: ["craft=metal_construction", "shop=hardware", "craft=shoemaker", "shop=doityourself"],
  chauffage: ["shop=fireplace", "shop=doityourself", "shop=building_materials"],
  piscine: ["shop=swimming_pool", "shop=garden_centre", "shop=doityourself"],
  location: ["shop=rental", "shop=car_rental", "shop=tool_hire", "shop=doityourself"],
  travaux: ["craft=builder", "craft=window_construction", "craft=electrician", "craft=metal_construction", "craft=constructeur_maisons_individuelles"],

  vetements: ["shop=clothes", "shop=second_hand", "shop=charity", "shop=supermarket"],
  vetements_ceremonie: ["shop=clothes", "craft=dressmaker"],
  lingerie: ["shop=clothes", "shop=supermarket"],
  vetements_enfant: ["shop=clothes", "shop=baby_goods", "shop=second_hand", "shop=charity"],
  vetements_sport: ["shop=sports", "shop=clothes", "shop=shoes"],
  chaussures: ["shop=shoes", "shop=sports", "shop=clothes", "craft=shoemaker"],
  accessoires: ["shop=fashion_accessories", "shop=clothes", "shop=leather", "shop=bag", "shop=jewelry"],
  maroquinerie: ["shop=leather", "shop=bag", "shop=fashion_accessories"],
  bagages: ["shop=bag", "shop=leather", "shop=variety_store", "shop=supermarket"],
  bijoux: ["shop=jewelry", "shop=watches", "shop=fashion_accessories", "shop=gift"],
  montres: ["shop=watches", "shop=jewelry"],
  couture: ["shop=sewing", "shop=fabric", "shop=craft"],
  tissu: ["shop=fabric", "shop=sewing", "shop=interior_decoration"],
  tapisserie: ["shop=interior_decoration", "shop=doityourself", "shop=fabric", "shop=furniture"],
  retouche: ["craft=dressmaker", "shop=sewing", "shop=dry_cleaning"],
  cordonnerie: ["craft=shoemaker", "shop=shoes"],
  cles: ["craft=shoemaker", "shop=hardware", "craft=metal_construction", "shop=doityourself"],
  pressing: ["shop=dry_cleaning", "shop=laundry"],

  coiffure: ["shop=hairdresser", "shop=hairdresser_supply"],
  produits_coiffure: ["shop=hairdresser_supply", "shop=hairdresser", "shop=cosmetics", "shop=chemist"],
  beaute: ["shop=beauty", "shop=cosmetics", "shop=perfumery"],
  maquillage: ["shop=cosmetics", "shop=perfumery", "shop=chemist", "shop=supermarket"],
  parfum: ["shop=perfumery", "shop=cosmetics"],
  tatouage: ["shop=tattoo"],
  pharmacie: ["amenity=pharmacy", "shop=chemist", "shop=medical_supply"],
  materiel_medical: ["shop=medical_supply", "amenity=pharmacy"],
  optique: ["shop=optician"],
  audition: ["shop=hearing_aids", "amenity=pharmacy"],

  telephone: ["shop=mobile_phone", "shop=electronics", "craft=electronics_repair", "shop=computer"],
  reparation_tel: ["craft=electronics_repair", "shop=mobile_phone", "shop=repair", "shop=computer"],
  informatique: ["shop=computer", "shop=electronics", "craft=electronics_repair"],
  hifi: ["shop=electronics", "shop=music", "shop=computer"],
  photo: ["shop=photo", "craft=photographer", "shop=electronics", "shop=copyshop"],
  impression: ["shop=copyshop", "shop=photo", "shop=stationery"],
  jeux_video: ["shop=video_games", "shop=electronics", "shop=games", "shop=second_hand"],
  piles: ["shop=supermarket", "shop=electronics", "shop=hardware", "shop=doityourself", "shop=watches"],
  reparation: ["shop=repair", "craft=electronics_repair", "shop=appliance"],

  jouets: ["shop=toys", "shop=games", "shop=variety_store", "shop=baby_goods", "shop=supermarket"],
  jeux_societe: ["shop=games", "shop=toys", "shop=books"],
  bebe: ["shop=baby_goods", "shop=toys", "amenity=pharmacy", "shop=clothes"],
  livres: ["shop=books", "shop=newsagent", "shop=stationery", "shop=second_hand"],
  presse: ["shop=newsagent", "shop=tobacco", "shop=books"],
  papeterie: ["shop=stationery", "shop=books", "shop=newsagent", "shop=copyshop", "shop=supermarket"],
  loisirs_creatifs: ["shop=craft", "shop=books", "shop=stationery", "shop=fabric", "shop=sewing"],
  musique: ["shop=music", "shop=electronics", "shop=books"],
  collection: ["shop=collector", "shop=antiques", "shop=games", "shop=books"],
  sport: ["shop=sports", "shop=bicycle", "shop=shoes", "shop=fishing"],
  velo: ["shop=bicycle", "shop=sports"],
  peche: ["shop=fishing", "shop=sports"],
  tabac: ["shop=tobacco", "shop=newsagent"],
  vape: ["shop=e-cigarette", "shop=tobacco"],
  voyage: ["shop=travel_agency"],

  voiture: ["shop=car", "shop=car_repair"],
  entretien_auto: ["shop=car_repair", "shop=car_parts", "shop=car", "amenity=fuel"],
  pieces_auto: ["shop=car_parts", "shop=car_repair"],
  carburant: ["amenity=fuel", "shop=convenience;gas", "shop=supermarket"],
  gaz: ["shop=gas", "amenity=fuel", "shop=supermarket", "shop=doityourself"],
  moto: ["shop=motorcycle", "shop=car_repair"],
  camping_car: ["shop=caravan"],

  funeraire: ["shop=funeral_directors", "shop=florist"],
  colis: ["shop=outpost", "shop=newsagent", "shop=tobacco", "shop=convenience"],
};

/* Lexique : "famille: produit, produit, ..." (sans accents ni majuscules nécessaires). */
window.LEXIQUE = `
courses: courses, epicerie, alimentation, nourriture, lait, oeuf, oeufs, beurre, farine, sucre, sel, poivre, huile, vinaigre, pates, riz, conserve, cafe, the, tisane, cereales, confiture, miel, yaourt, creme fraiche, jambon, pizza, biscuits, gateaux secs, chips, eau, soda, jus de fruit, pain de mie, produits sans gluten, sans gluten, halal, produits halal, casher, epices, aliments du monde, produits asiatiques, produits africains, produits portugais, couches, lessive, essuie tout, papier toilette, sacs poubelle, aluminium, film alimentaire, nourriture bebe, petit pot, glace, glaces, glacon, glacons, charbon de bois, allume feu, produits polonais, produits turcs, produits orientaux, produits du monde, epicerie du monde, produits antillais, levure, levure chimique, levure boulangere
surgeles: surgeles, surgele, legumes surgeles, poisson pane, frites surgelees, picard
pain: pain, baguette, croissant, pain au chocolat, chocolatine, viennoiserie, viennoiseries, brioche, pain complet, pain de campagne, sandwich, galette des rois, fouace
patisserie: gateau, gateau d anniversaire, gateau personnalise, patisserie, patisseries, tarte, eclair, macaron, macarons, entremet, buche, buche de noel, piece montee, wedding cake, cupcake, number cake
viande: viande, boeuf, steak, cote de boeuf, entrecote, poulet, volaille, dinde, agneau, gigot, porc, saucisse, saucisses, merguez, chipolata, charcuterie, rillettes, rillauds, pate, terrine, boudin, gibier, viande hachee, barbecue, colis viande
traiteur: traiteur, plat cuisine, plats cuisines, buffet, plateau repas, repas de fete, foie gras, saumon fume, plateau apero, petits fours, verrines, paella, couscous a emporter
fromage: fromage, fromages, chevre, comte, camembert, raclette, fondue, plateau de fromage, beurre fermier, cremerie
poisson: poisson, poissons, fruits de mer, huitres, huitre, moules, crevettes, saumon, cabillaud, crabe, homard, langoustine, coquilles saint jacques, plateau de fruits de mer
chocolat: chocolat, chocolats, truffes, praline, pralines, ballotin, oeufs de paques, moulage chocolat, chocolat de noel, calendrier de l avent
bonbons: bonbon, bonbons, confiserie, sucette, guimauve, dragees, nougat, caramel, berlingot, reglisse, sucre d orge, kinder
alcool: vin, vins, champagne, cremant, whisky, rhum, vodka, gin, cognac, armagnac, porto, liqueur, aperitif, spiritueux, cidre, pommeau, calvados, muscadet, anjou, coteaux du layon, vin d anjou, bouteille de vin, cave a vin, coffret vin, sake, absinthe, pastis
biere: biere, bieres, biere artisanale, fut de biere, pack de biere, biere belge, ipa, coffret biere
fruits: fruits, legumes, fruits et legumes, pommes, poires, oranges, bananes, tomates, salade, pommes de terre, carottes, champignons, fraises, cerises, primeur, panier de legumes
bio: bio, produits bio, magasin bio, epicerie bio, legumes bio, fruits bio, vrac, produits en vrac, sans gluten, vegan, biocoop
local: produits locaux, produit local, vente directe, producteur, ferme, fermier, oeufs fermiers, miel local, jus de pomme, volaille fermiere, panier paysan, amap
epicerie_fine: epicerie fine, panier garni, coffret gourmand, the en vrac, cafe en grains, huile d olive, sel de guerande, caviar, truffe, produits italiens, produits espagnols, conserves fines, foie gras
boissons: boisson, boissons, eau gazeuse, sirop, jus, soda, coca, energy drink, boisson energisante, lait vegetal

arts_table: vaisselle, assiette, assiettes, bol, bols, tasse, tasses, mug, mugs, couverts, fourchette, couteau, cuillere, plat, saladier, theiere, cafetiere, nappe, serviette de table, sets de table, plateau, carafe, pichet, arts de la table, service a cafe, service de table, porcelaine, faience, ramequin, sucrier, beurrier, dessous de plat, coquetier
verres_bar: verre, verres, verre a biere, verres a biere, verre a vin, verres a vin, flute, flutes, flute a champagne, chope, chopes, pinte, pintes, verre a whisky, verre a cocktail, shaker, decapsuleur, tire bouchon, seau a champagne, seau a glace, cave a biere, tireuse a biere, carafe a decanter, verre gravé, verre personnalise
cuisine_ustensiles: poele, poeles, casserole, casseroles, faitout, cocotte, wok, ustensiles de cuisine, ustensile, spatule, louche, fouet, planche a decouper, couteau de cuisine, moule a gateau, moule, plat a four, rouleau a patisserie, passoire, rape, eplucheur, boite de conservation, tupperware, gourde, thermos, lunch box, boite a pain, torchon, tablier, minuteur, balance de cuisine, mandoline
deco: decoration, deco, coussin, coussins, rideau, rideaux, voilage, tapis, miroir, cadre, cadre photo, horloge, pendule, vase, plante artificielle, fleurs artificielles, lampe, lampes, luminaire, suspension, abat jour, guirlande, guirlande lumineuse, bougeoir, photophore, tableau, affiche, poster, objet deco, statue, figurine deco, boite deco, panier, corbeille, plaid, tapis de bain, rideau de douche, decoration de noel, sapin artificiel, boule de noel, boules de noel, creche, decoration murale, sticker, papier peint
linge_maison: linge de maison, drap, draps, housse de couette, couette, oreiller, oreillers, traversin, parure de lit, linge de lit, serviette de bain, serviettes de bain, drap de bain, peignoir, plaid, couverture, torchons, nappe, alese, linge de toilette
meubles: meuble, meubles, canape, fauteuil, table, chaise, chaises, armoire, commode, buffet, bibliotheque, etagere, etageres, meuble tv, bureau, table basse, banc, tabouret, dressing, rangement, meuble de salle de bain, lit, lit enfant, table de chevet, vaisselier, salon de jardin, meuble d entree, porte manteau, ikea
literie: matelas, sommier, lit, literie, oreiller, couette, surmatelas, tete de lit, lit coffre, canape lit, clic clac, futon
cuisine_equipee: cuisine, cuisine equipee, cuisine amenagee, plan de travail, meuble de cuisine, credence, evier, hotte, ilot central, cuisiniste
electromenager: electromenager, frigo, refrigerateur, congelateur, lave linge, machine a laver, seche linge, lave vaisselle, four, micro ondes, plaque de cuisson, cuisiniere, aspirateur, robot aspirateur, cafetiere, machine a cafe, expresso, bouilloire, grille pain, mixeur, blender, robot de cuisine, friteuse, airfryer, friteuse sans huile, fer a repasser, centrale vapeur, seche cheveux, lisseur, climatiseur, ventilateur, radiateur, chauffage d appoint, appareil a raclette, crepiere, gaufrier, plancha, extracteur de jus, yaourtiere, sac aspirateur, filtre, pese personne, balance, balance de cuisine
cadeaux: cadeau, cadeaux, idee cadeau, cadeau de naissance, cadeau anniversaire, cadeau de noel, cadeau fete des meres, cadeau fete des peres, cadeau saint valentin, cadeau personnalise, carte cadeau, bon cadeau, souvenir, souvenirs, souvenir de cholet, coffret cadeau, panier cadeau, porte cles, objet personnalise, gravure, cadeau mariage, liste de mariage, cadeau maitresse, cadeau retraite, mouchoir, mouchoir de cholet, mouchoir rouge, mouchoir rouge de cholet, produit de cholet, souvenir du choletais
bougies: bougie, bougies, bougie parfumee, encens, diffuseur, parfum d interieur, fondant parfume, brule parfum, huile essentielle, bougie d anniversaire
fleurs: fleur, fleurs, bouquet, bouquets, rose, roses, bouquet de fleurs, composition florale, plante, plantes, plante verte, orchidee, cactus, plante d interieur, fleurs de mariage, bouquet de mariee, couronne, gerbe, fleurs deuil, livraison de fleurs, muguet
jardin: jardin, jardinage, graines, semences, terreau, engrais, pot de fleur, jardiniere, arrosoir, tuyau d arrosage, tondeuse, taille haie, debroussailleuse, rateau, pelle, beche, secateur, brouette, arbuste, arbre fruitier, haie, gazon, potager, plants de legumes, serre, compost, composteur, salon de jardin, parasol, barbecue, plancha, hamac, bassin, fontaine, cloture, grillage, abri de jardin, bois de chauffage, granules, pellets, sapin de noel, sel de deneigement
veterinaire: veterinaire, veto, clinique veterinaire, vaccin chien, vaccin chat
animaux: animalerie, animaux, chien, chat, croquettes, croquettes chien, croquettes chat, croquettes sans cereales, patee, litiere, litiere chat, laisse, collier, harnais, gamelle, panier pour chien, arbre a chat, griffoir, jouet pour chien, jouet pour chat, aquarium, poisson rouge, oiseau, cage, graines oiseaux, lapin, hamster, rongeur, foin, nac, reptile, terrarium, anti puces, vermifuge, friandise chien, cheval, sellerie, tapis pour chien, coussin pour chien, toiletteur, toilettage, toiletteur chien, toilettage chien
deguisement: deguisement, deguisements, deguisement enfant, deguisement adulte, costume de deguisement, deguisement carnaval, deguisement halloween, masque de carnaval, perruque, maquillage enfant, panoplie
fete: fete, anniversaire, decoration anniversaire, ballon, ballons, ballon helium, ballons helium, guirlande, confettis, cotillons, carnaval, halloween, deco halloween, nappe jetable, gobelets, assiettes en carton, vaisselle jetable, bougie anniversaire, pinata, feux d artifice, serpentins, deco mariage, arche de ballons, enterrement de vie de garcon, evjf, evg
menage: produits menagers, menage, lessive, liquide vaisselle, eponge, eponges, balai, serpillere, seau, aspirateur balai, desinfectant, javel, vinaigre blanc, gants de menage, sac poubelle, poubelle, desodorisant, anti calcaire, savon noir, bicarbonate, plumeau, chiffon microfibre, produit vaisselle, produit menager, cintre, cintres
hygiene: savon, gel douche, shampoing, dentifrice, brosse a dents, deodorant, rasoir, lames de rasoir, mousse a raser, coton, cotons tiges, protections hygieniques, serviettes hygieniques, tampons, mouchoirs en papier, creme solaire, creme hydratante, gel hydroalcoolique, preservatifs, couches adulte, boite de mouchoirs, papier mouchoir, kleenex
occasion: occasion, seconde main, vetements d occasion, meuble d occasion, depot vente, friperie, vintage, brocante, troc, objet d occasion, easy cash, cash converters, rachat, achat vente occasion, dépôt vente
antiquites: antiquite, antiquites, meuble ancien, objet ancien, brocante, horloge ancienne, vaisselle ancienne, tableau ancien, argenterie, bibelot, curiosite

bricolage: bricolage, magasin de bricolage, outil, outils, quincaillerie, vis, clou, clous, cheville, chevilles, colle, scotch, ruban adhesif, silicone, mastic, joint, equerre, charniere, poignee, crochet, etagere murale, ampoule, ampoules, rallonge, multiprise, cadenas, chaine, corde, bache, sangle, echelle, escabeau, etabli, boite a outils, boite aux lettres, boites aux lettres
outillage: perceuse, visseuse, perforateur, scie, scie circulaire, ponceuse, meuleuse, disqueuse, marteau, tournevis, cle a molette, pince, niveau, metre, mètre ruban, cutter, foret, embout, compresseur, nettoyeur haute pression, karcher, groupe electrogene, poste a souder, decapeur thermique, agrafeuse, pistolet a colle, outil electroportatif
materiaux: ciment, beton, sable, gravier, parpaing, brique, placo, plaque de platre, isolant, laine de verre, bois, planche, poutre, contreplaque, osb, tuile, tuiles, gouttiere, carrelage, mortier, enduit, chaux, ferraillage, treillis
peinture: peinture, pinceau, rouleau, vernis, lasure, lasure bois, enduit de rebouchage, white spirit, bache de protection, ruban de masquage, peinture murale, peinture exterieure, bombe de peinture, teinte
sol: parquet, sol, revetement de sol, lino, linoleum, moquette, sol vinyle, stratifie, plinthe, sous couche, carrelage, faience, lame pvc
plomberie: plomberie, robinet, mitigeur, tuyau, raccord, siphon, chasse d eau, wc, toilettes, lavabo, douche, pomme de douche, colonne de douche, baignoire, chauffe eau, ballon d eau chaude, joint plomberie, debouche canalisation, flexible
electricite: electricite, cable electrique, interrupteur, prise electrique, disjoncteur, tableau electrique, gaine, domino, wago, spot, led, ruban led, detecteur de fumee, sonnette, interphone, camera de surveillance, alarme, eclairage exterieur, projecteur led
vitre: vitre, vitrage, verre sur mesure, miroir sur mesure, double vitrage, carreau casse, vitre cassee, plexiglas, credence en verre, paroi de douche, verre trempe
fenetres: fenetre, fenetres, porte, portes, porte d entree, baie vitree, volet, volets, volet roulant, store, stores, portail, porte de garage, veranda, menuiserie, pergola, moustiquaire
serrurerie: serrure, serrurier, cylindre, verrou, barillet, porte blindee, coffre fort, grille de defense, rampe, garde corps, ferronnerie
chauffage: poele, poele a bois, poele a granules, cheminee, insert, chauffage, pompe a chaleur, granules, pellets, conduit de cheminee, ramonage, bois de chauffage, buche
piscine: piscine, spa, jacuzzi, produits piscine, chlore, robot piscine, bache piscine, liner, pompe piscine, filtre piscine, bouee, sauna
location: location, louer, location outil, location materiel, location remorque, remorque, location mini pelle, mini pelle, location echafaudage, echafaudage, location betonniere, betonniere, location nettoyeur, location vaisselle, location tente, tente de reception, location voiture, location utilitaire, location camion, louer une voiture, louer un camion
travaux: travaux, renovation, maconnerie, macon, artisan, entreprise du batiment, construction maison, extension, toiture, couvreur, charpente, isolation, electricien, plombier, terrassement, ravalement, facade

vetements: vetement, vetements, pantalon, jean, jeans, chemise, t shirt, tee shirt, pull, sweat, hoodie, veste, manteau, doudoune, blouson, robe, jupe, short, legging, costume, tailleur, gilet, polo, pyjama, chaussettes, collants, echarpe, bonnet, gants, casquette, chapeau, ceinture, cravate, noeud papillon, maillot de bain, vetement femme, vetement homme, grande taille, grandes tailles, vetements grande taille, pret a porter, mode, imperméable, parka, trench, vetements de travail, tenue de travail, blouse, blouse de travail, uniforme, bleu de travail, combinaison de travail
vetements_ceremonie: costume de mariage, robe de mariee, robe de soiree, tenue de ceremonie, costume homme, smoking, robe de cocktail, tenue de bapteme, robe de communion
lingerie: lingerie, soutien gorge, culotte, slip, boxer, caleçon, sous vetements, nuisette, body, collant, bas, maillot de bain
vetements_enfant: vetements enfant, vetements bebe, body bebe, grenouillere, pyjama enfant, manteau enfant, mode enfantine, vetements fille, vetements garcon, tenue de ceremonie enfant
vetements_sport: survetement, jogging, legging de sport, brassiere, short de sport, maillot de foot, maillot, tenue de sport, kimono, combinaison de ski, vetement de ski, veste de pluie, coupe vent
chaussures: chaussure, chaussures, basket, baskets, sneakers, bottes, bottines, escarpins, sandales, tongs, mocassins, derbies, chaussons, pantoufles, chaussures de securite, chaussures de randonnee, chaussures de running, chaussures enfant, semelles, lacets, cirage, grande pointure, grandes pointures, petite pointure
accessoires: accessoire, accessoires, sac a main, foulard, echarpe, chapeau, bonnet, gants, ceinture, lunettes de soleil, parapluie, barrette, chouchou, bijoux fantaisie, porte monnaie, bretelles
maroquinerie: maroquinerie, portefeuille, porte monnaie, sac en cuir, sacoche, cartable, porte document, ceinture en cuir, porte cartes
bagages: valise, valises, bagage, sac de voyage, sac a dos, trolley, cadenas valise, etiquette bagage
bijoux: bijou, bijoux, bague, bagues, alliance, alliances, bague de fiancailles, collier, bracelet, boucles d oreilles, pendentif, chaine en or, gourmette, medaille, medaille de bapteme, piercing, bijoux en or, bijoux en argent, rachat d or, gravure bijou
montres: montre, montres, pile de montre, bracelet de montre, changement de pile, reparation montre, horloger, horlogerie, reveil, pendule
couture: mercerie, fil, fils, aiguille, aiguilles, bouton, boutons, fermeture eclair, fermeture a glissiere, ruban, elastique, laine, tricot, crochet, patron, machine a coudre, ecusson, biais, dentelle
tissu: tissu, tissus, coupon, toile, coton, lin, velours, tissu d ameublement, simili cuir, polaire, wax, tissu au metre
tapisserie: tapisserie, tapisseries, tapissier, tapissiere, tapissier decorateur, papier peint, papiers peints, revetement mural, toile de jouy, tenture, refection de fauteuil, refaire un fauteuil, garnissage, frise murale
retouche: retouche, retouches, ourlet, ourlets, retouche pantalon, raccourcir pantalon, couturiere, couturier, reparation vetement, changer fermeture eclair, ajuster robe, retouche robe de mariee
cordonnerie: cordonnier, cordonnerie, ressemelage, talon, reparation chaussures, reparation sac, entretien cuir
cles: cle, cles, double de cle, double de cles, copie de cle, cle minute, cle de voiture, badge, badge immeuble, bip portail, telecommande portail, plaque gravee, tampon encreur, gravure plaque
pressing: pressing, nettoyage a sec, laverie, lavomatic, repassage, nettoyage couette, nettoyage costume, blanchisserie, teinturerie

coiffure: coiffeur, coiffeuse, coupe de cheveux, coiffure, barbier, barbe, brushing, coloration, meches, balayage, coupe enfant, coiffure de mariage, extensions, tresses, defrisage
produits_coiffure: produits capillaires, shampoing professionnel, masque cheveux, coloration cheveux, teinture cheveux, tondeuse cheveux, lisseur, fer a boucler, peigne, brosse a cheveux, perruque, extensions cheveux
beaute: institut, institut de beaute, esthetique, estheticienne, epilation, soin du visage, manucure, pedicure, ongles, vernis a ongles, pose d ongles, faux ongles, massage, spa, soin du corps, extension de cils, maquillage mariage, bronzage, uv
maquillage: maquillage, mascara, rouge a levres, fond de teint, palette, eyeliner, poudre, blush, vernis, demaquillant, creme visage, serum, cosmetique, cosmetiques, soin peau
parfum: parfum, parfums, eau de toilette, eau de parfum, coffret parfum, parfum homme, parfum femme, echantillon parfum, after shave
tatouage: tatouage, tatoueur, tattoo, piercing, detatouage
pharmacie: pharmacie, medicament, medicaments, ordonnance, doliprane, paracetamol, test de grossesse, test covid, autotest, pansement, pansements, thermometre, tensiometre, bas de contention, attelle, genouillere, lait bebe, lait infantile, biberon, tetine, creme solaire, anti moustique, trousse de secours, vaccin, homeopathie, complement alimentaire, vitamines, pilulier, masque chirurgical, masque ffp2, masques, farmacie, pharmacy, pharma
materiel_medical: materiel medical, location materiel medical, fauteuil roulant, deambulateur, bequilles, lit medicalise, orthopedie, semelles orthopediques, bas de contention, attelle, genouillere, minerve, coussin anti escarre
optique: lunettes, lunettes de vue, opticien, monture, verres correcteurs, lentilles, lentilles de contact, produit lentilles, lunettes de soleil, lunettes de soleil a la vue, etui a lunettes, cordon lunettes, examen de vue
audition: appareil auditif, appareils auditifs, audioprothesiste, test auditif, bouchons d oreille, protection auditive, piles appareil auditif

telephone: telephone, smartphone, portable, iphone, samsung, xiaomi, coque, coque de telephone, coque iphone, verre trempe, protection ecran, chargeur, chargeur telephone, cable usb, cable lightning, cable usb c, batterie externe, ecouteurs, airpods, kit mains libres, carte sim, forfait, box internet, support telephone voiture
reparation_tel: reparation telephone, reparation ecran, ecran casse, changer ecran, remplacement batterie, reparation iphone, reparation tablette, reparation console, desoxydation, telephone tombe dans l eau, deblocage
informatique: ordinateur, ordinateur portable, pc, pc portable, pc gamer, mac, macbook, tablette, ipad, clavier, souris, ecran pc, moniteur, imprimante, cartouche, cartouches, cartouches d encre, toner, cle usb, disque dur, ssd, carte memoire, carte sd, routeur, repeteur wifi, webcam, casque gamer, reparation ordinateur, depannage informatique, logiciel, antivirus, tapis de souris, tapis souris, souris sans fil, cable hdmi
hifi: television, tele, tv, televiseur, enceinte, enceinte bluetooth, barre de son, casque audio, home cinema, ampli, platine vinyle, radio, videoprojecteur, antenne, decodeur, montre connectee, drone, camera sport
photo: appareil photo, photo, photos, tirage photo, impression photo, photo d identite, photos d identite, developpement photo, album photo, objectif, cadre photo, photographe, shooting photo, photo de mariage, numerisation
impression: impression, imprimer, photocopie, photocopies, reliure, plastification, impression document, flyers, cartes de visite, affiche, banderole, faire part, impression memoire, scanner document, tampon
jeux_video: jeux video, jeu video, console, playstation, ps5, xbox, nintendo, switch, manette, jeu ps5, jeu switch, retrogaming, carte cadeau playstation, pokemon, cartes pokemon, cartes a collectionner
piles: pile, piles, pile bouton, piles rechargeables, batterie, pile lr6, pile aa, pile aaa, ampoule
reparation: reparation, reparer, reparateur, depannage, reparation electromenager, reparation machine a laver, reparation velo, reparation aspirateur, reparation tv

jouets: jouet, jouets, jeu, jeux, peluche, peluches, poupee, poupees, lego, playmobil, voiture telecommandee, puzzle, puzzles, jeu de construction, jeu educatif, jouet en bois, figurine, figurines, deguisement enfant, cadeau enfant, trottinette, draisienne, pistolet a eau, slime, jouet bebe, jeux d exterieur, toboggan, balancoire, trampoline, kapla, montessori, tapis d eveil, tapis de jeu, barbie, hot wheels
jeux_societe: jeu de societe, jeux de societe, jeu de cartes, jeux de cartes, cartes a jouer, jeu de role, jeu de plateau, monopoly, uno, scrabble, echecs, jeu d echecs, dames, belote, tarot, poker, jeton de poker, des, warhammer, magic, puzzle adulte, escape game boite
bebe: puericulture, poussette, siege auto, lit bebe, berceau, transat, chaise haute, porte bebe, baignoire bebe, table a langer, sac a langer, babyphone, tetine, biberon, gigoteuse, turbulette, liste de naissance, couches lavables, parc bebe, rehausseur, doudou, doudous, peluche bebe, tapis d eveil, mobile bebe
livres: livre, livres, roman, romans, bd, bande dessinee, bandes dessinees, manga, mangas, livre enfant, album jeunesse, livre de cuisine, livre scolaire, manuel scolaire, dictionnaire, guide touristique, livre d occasion, comics, livre audio, cahier de vacances, livre sur cholet, livre histoire locale
presse: journal, journaux, magazine, magazines, presse, ouest france, courrier de l ouest, quotidien, hebdomadaire, revue, jeu a gratter, loto, euromillions, fdj, pmu, carte postale, cartes postales, timbre, timbres, recharge telephone, paysafecard
papeterie: papeterie, cahier, cahiers, stylo, stylos, crayon, crayons, feutre, feutres, classeur, trousse, cartable, agenda, calendrier, carnet, bloc note, post it, enveloppe, enveloppes, carte de voeux, carte anniversaire, papier cadeau, ruban cadeau, fournitures scolaires, fourniture scolaire, regle, compas, calculatrice, colle baton, papier, ramette, papier a lettre, encre, stylo plume
loisirs_creatifs: loisirs creatifs, peinture acrylique, aquarelle, toile a peindre, chevalet, pinceaux, perles, pate fimo, pate a modeler, scrapbooking, broderie, diamond painting, kit creatif, papier origami, carterie, laine a tricoter, macrame, bougie a faire soi meme
musique: instrument, instruments, guitare, guitare electrique, piano, clavier, batterie, ukulele, violon, cordes de guitare, partition, partitions, micro, disque, vinyle, vinyles, cd, cd musique, dvd, blu ray, harmonica, flute a bec
collection: collection, timbres de collection, monnaie de collection, pieces de collection, cartes de collection, figurine de collection, miniature, maquette, modelisme, train electrique
sport: sport, articles de sport, ballon de foot, ballon de basket, raquette, raquette de tennis, raquette de padel, padel, tennis de table, ping pong, halteres, tapis de yoga, yoga, musculation, velo d appartement, tapis de course, gants de boxe, boxe, protege tibia, crampons, chaussures de foot, protege dents, sac de sport, gourde sport, maillot cholet basket, randonnee, camping, tente, sac de couchage, matelas gonflable, lampe frontale, ski, combinaison neoprene, natation, lunettes de natation, bonnet de bain, trottinette electrique, skate, roller, patins, petanque, boules de petanque, flechettes, babyfoot, billard, equitation, bombe equitation, tapis de sol sport, kettlebell, skateboard, rollers, tir a l arc, arc, fleches, badminton, volant, frisbee
velo: velo, velos, vtt, velo electrique, vae, velo enfant, velo de route, casque velo, antivol, chambre a air, pneu velo, reparation velo, revision velo, siege velo enfant, sacoche velo, eclairage velo, pompe velo, trottinette electrique
peche: peche, canne a peche, moulinet, appats, hamecon, leurre, leurres, permis de peche, carte de peche, waders, epuisette
tabac: tabac, cigarette, cigarettes, cigare, cigares, tabac a rouler, feuilles a rouler, briquet, briquets, pipe, chicha, recharge briquet, jeu a gratter, mandat cash, recharge telephone, compte nickel
vape: cigarette electronique, vape, vapoteuse, e liquide, eliquide, liquide cigarette electronique, resistance vape, puff, cbd
voyage: voyage, voyages, agence de voyage, sejour, croisiere, billet d avion, vacances, circuit, club vacances, voyage organise, week end, location vacances

voiture: voiture, voitures, voiture neuve, voiture d occasion, vehicule, concession, concessionnaire, acheter une voiture, voiture electrique, utilitaire, leasing
entretien_auto: garage, vidange, pneus, pneu, pneus neige, montage pneus, batterie voiture, batterie de voiture, freins, plaquettes de frein, controle technique, carrosserie, carrossier, pare brise, essuie glace, essuie glaces, ampoule voiture, liquide de refroidissement, huile moteur, lave glace, revision voiture, climatisation voiture, diagnostic auto, depannage auto, embrayage, distribution, echappement, attelage
pieces_auto: pieces auto, piece auto, accessoires auto, autoradio, tapis de voiture, housse de siege, pieces detachees auto, feu arriere, retroviseur, balais essuie glace
carburant: essence, gasoil, diesel, carburant, sans plomb, e85, gpl, superethanol, adblue, station service, station essence, lavage voiture, aspirateur voiture, gonflage pneu
gaz: bouteille de gaz, gaz, butane, propane, recharge gaz, bouteille de gaz camping, cartouche gaz
moto: moto, motos, scooter, scooters, casque moto, blouson moto, gants moto, equipement moto, entretien scooter, pieces moto, quad, mobylette, cyclomoteur
camping_car: camping car, camping cars, caravane, caravanes, van amenage, fourgon amenage, accessoires camping car

funeraire: pompes funebres, obseques, funerailles, cercueil, urne, plaque funeraire, monument funeraire, contrat obseques, fleurs funeraires, gerbe deuil
colis: colis, retrait colis, point relais, relais colis, mondial relay, chronopost, envoyer un colis, envoi colis, retirer un colis, amazon locker
`;
