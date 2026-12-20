/* Génère les pages statiques du guide :
   - produits/<slug>.html  : « Où acheter … à Cholet ? » (une page par produit de produits-seo.js)
   - produits/index.html   : la liste de tous les produits
   - ouvert-le-dimanche.html
   - sitemap.xml
   Usage : node outils/generer-pages.js   (à relancer après chaque mise à jour des données ou du lexique) */
const fs = require("fs");
const path = require("path");

const RACINE = path.resolve(__dirname, "..");
const DOMAINE = process.env.DOMAINE || "https://ou-trouver-cholet.vercel.app"; // à remplacer par le nom de domaine définitif

global.window = {};
for (const f of ["js/rayons.js", "data/commerces.js", "js/horaires.js", "js/recherche.js"]) require(path.join(RACINE, f));
const { TYPES, FAMILLES, COMMERCES: C, Horaires, Recherche } = window;
const PRODUITS = require("./produits-seo.js");

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const slug = s => Recherche.normaliser(s).replace(/^(un|une|des|du|de la|de l|le|la|les) /, "").replace(/ /g, "-");
const sansArticle = s => s.replace(/^(un |une |des |du |de la |de l'|d')/i, "");
const libelle = k => (TYPES[k] || [k])[0];
const minus = s => s.charAt(0).toLowerCase() + s.slice(1);
const majus = s => s.charAt(0).toUpperCase() + s.slice(1);
const adresse = c => [c.adr, [c.cp, c.ville].filter(Boolean).join(" ")].filter(Boolean).join(", ");
const telLien = t => "tel:" + t.replace(/[^\d+]/g, "");

function joursResume(oh) {
  const s = oh && Horaires.semaineLisible(oh);
  if (!s) return "";
  const courts = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
  const groupes = [];
  s.forEach((j, i) => {
    const g = groupes[groupes.length - 1];
    if (g && g.heures === j.heures) g.fin = i; else groupes.push({ debut: i, fin: i, heures: j.heures });
  });
  return groupes.filter(g => g.heures !== "Fermé").map(g => (g.debut === g.fin ? courts[g.debut] : courts[g.debut] + "–" + courts[g.fin]) + " " + g.heures).join(" · ");
}
const ouvertDimanche = c => { const s = c.oh && Horaires.semaineLisible(c.oh); return s && s[6].heures !== "Fermé" ? s[6].heures : null; };

function gabarit({ titre, description, canonique, corps, profondeur = 1, jsonld = [], scripts = [] }) {
  const r = "../".repeat(profondeur);
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(titre)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${DOMAINE}${canonique}">
  <meta name="theme-color" content="#c8102e">
  <meta property="og:title" content="${esc(titre)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:locale" content="fr_FR">
  <link rel="icon" href="${r}img/logo.svg" type="image/svg+xml">
  <link rel="preload" href="${r}fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${r}css/polices.css">
  <link rel="stylesheet" href="${r}css/style.css">
${jsonld.map(j => `  <script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n")}
</head>
<body>
  <header class="entete">
    <div class="conteneur">
      <a class="logo" href="/">
        <img src="${r}img/logo.svg" alt="" width="38" height="38">
        <span class="logo-texte"><small>Où trouver</small><strong>à <em>Cholet</em></strong></span>
      </a>
      <nav class="nav" aria-label="Menu principal">
        <a href="${r}ouvert-maintenant.html">Ouvert maintenant</a>
        <a href="${r}produits/">Produits</a>
        <a href="${r}bons-plans.html">Bons plans</a>
        <a class="cta" href="${r}"><span class="long">Rechercher un produit</span><span class="court">Rechercher</span></a>
      </nav>
    </div>
  </header>
  <main class="page trame">
    <div class="conteneur large">
${corps}
    </div>
  </main>
  <footer class="pied">
    <div class="conteneur">
      <div class="bas" style="border:0;padding:0">
        <span><a href="${r}">Accueil</a> · <a href="${r}produits/">Tous les produits</a> · <a href="${r}ouvert-le-dimanche.html">Ouvert le dimanche</a> · <a href="${r}marches.html">Marchés</a> · <a href="${r}fabrique-a-cholet.html">Fabriqué à Cholet</a> · <a href="${r}mentions-legales.html">Mentions légales</a></span>
        <span>Données : © contributeurs <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> (ODbL) et SIRENE (INSEE, Licence Ouverte), commerces vérifiés auprès de l'INSEE, du BODACC et de sante.fr · Site créé par ASAS Service</span>
      </div>
    </div>
  </footer>
  <script src="${r}js/horaires.js"></script>
  <script src="${r}js/etat-live.js"></script>
${scripts.map(x => `  <script src="${r}${x}"></script>`).join("\n")}
</body>
</html>
`;
}

function carteStatique(c, r, n) {
  const h = joursResume(c.oh);
  return `<article class="commerce" data-id="${c.id}">
        <div class="numero"><span>${n}</span></div>
        <h3>${esc(c.n)}</h3>
        <div class="meta"><span class="type">${esc(libelle(c.k))}</span>${c.oh ? `<span class="etat-live" data-oh="${esc(c.oh)}"></span>` : ""}</div>
        <div class="meta">${esc(adresse(c))}</div>
        ${h ? `<div class="meta">${esc(h)}</div>` : c.src === "sirene" ? `<div class="meta">Horaires non renseignés : appelez ou passez avant</div>` : ""}
        <div class="actions">
          ${c.tel ? `<a class="btn plein" href="${telLien(c.tel)}">Appeler · ${esc(c.tel)}</a>` : ""}
          <a class="btn" href="https://www.google.com/maps/dir/?api=1&amp;destination=${c.lat},${c.lon}" target="_blank" rel="noopener">Itinéraire</a>
          ${c.web ? `<a class="btn" href="${esc(c.web)}" target="_blank" rel="noopener nofollow">Site</a>` : ""}
        </div>
      </article>`;
}

function trier(liste, types) {
  const ordre = new Map(types.map((t, i) => [t.cle, i]));
  const comp = c => (c.oh ? 2 : 0) + (c.tel ? 1 : 0) + (c.web ? 0.5 : 0);
  return [...liste].sort((a, b) => (ordre.get(a.k) ?? 99) - (ordre.get(b.k) ?? 99) || comp(b) - comp(a) || a.n.localeCompare(b.n, "fr"));
}

// ---------- Pages produits ----------
fs.mkdirSync(path.join(RACINE, "produits"), { recursive: true });
for (const f of fs.readdirSync(path.join(RACINE, "produits"))) if (f.endsWith(".html")) fs.unlinkSync(path.join(RACINE, "produits", f));

const pages = [];
const problemes = [];
for (const p of PRODUITS) {
  const res = Recherche.rechercher(p.requete, C);
  const liste = trier([...res.parNom, ...res.commerces], res.types);
  if (res.generaliste || !liste.length) { problemes.push(p.affiche); continue; }
  pages.push({ ...p, slug: slug(p.affiche), res, liste });
}
// Pages voisines : mêmes types de commerces en tête
const voisins = p => pages.filter(q => q !== p && q.res.types[0] && p.res.types[0] && q.res.types[0].cle === p.res.types[0].cle).slice(0, 8);

for (const p of pages) {
  const nom = sansArticle(p.affiche);
  const types = p.res.types.filter(t => p.liste.some(c => c.k === t.cle)).slice(0, 4).map(t => minus(t.libelle));
  const dimanche = p.liste.filter(ouvertDimanche);
  const affiches = p.liste.slice(0, 30);
  const titre = `Où acheter ${p.affiche} à Cholet ? ${p.liste.length} adresse${p.liste.length > 1 ? "s" : ""}`;
  const description = `${majus(p.affiche)} à Cholet (49300) : ${p.liste.length} commerce${p.liste.length > 1 ? "s" : ""} où en trouver (${types.slice(0, 3).join(", ")}). Adresses, horaires, téléphone et itinéraire.`;
  const faq = [
    [`Où trouver ${p.affiche} à Cholet ?`, `On en trouve surtout chez : ${types.join(", ")}. ${p.liste.length} commerce${p.liste.length > 1 ? "s" : ""} de Cholet sont listés sur cette page, avec leurs horaires et leur téléphone.`],
    [`Peut-on acheter ${p.affiche} le dimanche à Cholet ?`, dimanche.length
      ? `Oui, ${dimanche.length} de ces commerces ouvrent le dimanche : ${dimanche.slice(0, 5).map(c => `${c.n} (${ouvertDimanche(c)})`).join(", ")}${dimanche.length > 5 ? "…" : ""}.`
      : `D'après les horaires connus, aucun de ces commerces n'ouvre le dimanche. Consultez la page « Ouvert le dimanche à Cholet ».`],
    [`Le produit est-il en stock ?`, `Le guide indique les commerces qui vendent ce type de produit, mais ne connaît pas leurs stocks. Appelez avant de vous déplacer.`],
  ];
  const corps = `      <nav class="fil" aria-label="Fil d'Ariane"><a href="../">Accueil</a> › <a href="./">Produits</a> › ${esc(majus(nom))}</nav>
      <h1>Où acheter ${esc(p.affiche)} à Cholet ?</h1>
      <p class="chapo">À Cholet, on trouve ${esc(p.affiche)} surtout chez : <strong>${esc(types.join(", "))}</strong>. Voici ${p.liste.length > affiches.length ? `les ${affiches.length} premiers des ${p.liste.length}` : `les ${p.liste.length}`} commerce${p.liste.length > 1 ? "s" : ""} à contacter.</p>
      <p><a class="btn plein" href="../?q=${encodeURIComponent(p.requete)}">Voir sur la carte et filtrer (ouvert maintenant, près de moi)</a></p>
      <h2 class="sr-only">Les commerces</h2>
      <div class="liste">
      ${affiches.map((c, i) => carteStatique(c, "../", i + 1)).join("\n      ")}
      </div>
      <h2>Questions fréquentes</h2>
      ${faq.map(([q, r]) => `<div class="carte-blanche"><h3>${esc(q)}</h3><p>${esc(r)}</p></div>`).join("\n      ")}
      ${voisins(p).length ? `<h2>Dans le même genre</h2>
      <p class="liens-produits">${voisins(p).map(q => `<a href="${q.slug}.html">${esc(majus(sansArticle(q.affiche)))}</a>`).join("")}</p>` : ""}`;
  const jsonld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: DOMAINE + "/" },
      { "@type": "ListItem", position: 2, name: "Produits", item: DOMAINE + "/produits/" },
      { "@type": "ListItem", position: 3, name: majus(nom) }] },
    { "@context": "https://schema.org", "@type": "ItemList", name: `Où acheter ${p.affiche} à Cholet`, itemListElement: affiches.slice(0, 10).map((c, i) => ({
      "@type": "ListItem", position: i + 1, item: { "@type": "LocalBusiness", name: c.n, address: { "@type": "PostalAddress", streetAddress: c.adr || "", postalCode: c.cp, addressLocality: c.ville, addressCountry: "FR" }, ...(c.tel ? { telephone: c.tel } : {}), geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lon } } })) },
  ];
  fs.writeFileSync(path.join(RACINE, "produits", p.slug + ".html"), gabarit({ titre, description, canonique: `/produits/${p.slug}`, corps, jsonld }));
}

// Index des produits, rangés par rayon du premier type de commerce
const parRayon = {};
for (const p of pages) {
  const r = (TYPES[p.res.types[0].cle] || [])[1] || "maison";
  (parRayon[r] = parRayon[r] || []).push(p);
}
const corpsIndex = `      <nav class="fil" aria-label="Fil d'Ariane"><a href="../">Accueil</a> › Produits</nav>
      <h1>Où acheter à Cholet : ${pages.length} produits</h1>
      <p class="chapo">Choisissez un produit pour voir les commerces de Cholet qui le vendent. Vous ne le trouvez pas ? <a href="../">Tapez-le dans la recherche</a>.</p>
      ${Object.entries(window.RAYONS).filter(([k]) => parRayon[k]).map(([k, r]) => `<h2>${esc(r.nom)}</h2>
      <p class="liens-produits">${parRayon[k].map(p => `<a href="${p.slug}.html">${esc(majus(sansArticle(p.affiche)))}</a>`).join("")}</p>`).join("\n      ")}`;
fs.writeFileSync(path.join(RACINE, "produits", "index.html"), gabarit({
  titre: `Où acheter à Cholet : ${pages.length} produits et les commerces qui les vendent`,
  description: "La liste des produits du guide Où trouver à Cholet : pour chacun, les commerces de Cholet qui le vendent, avec adresses, horaires et téléphone.",
  canonique: "/produits/", corps: corpsIndex,
}));

// ---------- Ouvert le dimanche ----------
const dim = C.filter(ouvertDimanche);
const dimParType = {};
for (const c of dim) (dimParType[c.k] = dimParType[c.k] || []).push(c);
const typesDim = Object.keys(dimParType).sort((a, b) => dimParType[b].length - dimParType[a].length);
let n = 0;
const corpsDim = `      <nav class="fil" aria-label="Fil d'Ariane"><a href="./">Accueil</a> › Ouvert le dimanche</nav>
      <h1>Commerces ouverts le dimanche à Cholet</h1>
      <p class="chapo">${dim.length} commerces de Cholet ouvrent le dimanche, d'après leurs horaires habituels. Les jours fériés et les fêtes peuvent changer les horaires : appelez en cas de doute.</p>
      <p class="liens-produits">${typesDim.map(k => `<a href="#${k.replace(/[=;]/g, "-")}">${esc(libelle(k))} (${dimParType[k].length})</a>`).join("")}</p>
      ${typesDim.map(k => `<h2 id="${k.replace(/[=;]/g, "-")}">${esc(libelle(k))}</h2>
      <div class="liste">${dimParType[k].sort((a, b) => a.n.localeCompare(b.n, "fr")).map(c => carteStatique(c, "", ++n).replace('<div class="meta">' + esc(joursResume(c.oh)) + "</div>", `<div class="meta"><strong>Dimanche : ${esc(ouvertDimanche(c))}</strong></div>`)).join("\n")}</div>`).join("\n      ")}`;
fs.writeFileSync(path.join(RACINE, "ouvert-le-dimanche.html"), gabarit({
  titre: `Ouvert le dimanche à Cholet : ${dim.length} commerces`,
  description: `Boulangeries, supermarchés, fleuristes… ${dim.length} commerces de Cholet ouverts le dimanche, avec leurs horaires du dimanche, adresse et téléphone.`,
  canonique: "/ouvert-le-dimanche", corps: corpsDim, profondeur: 0,
}));

// ---------- Sitemap ----------
const urls = ["/", "/produits/", "/ouvert-le-dimanche", "/ouvert-maintenant", "/marches", "/fabrique-a-cholet", "/bons-plans", "/carte-cadeau", "/commercants",
  ...pages.map(p => `/produits/${p.slug}`)];
const auj = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(RACINE, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${DOMAINE}${u}</loc><lastmod>${auj}</lastmod></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(RACINE, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${DOMAINE}/sitemap.xml\n`);

console.log(`${pages.length} pages produits, ${dim.length} commerces ouverts le dimanche.`);
if (problemes.length) console.log("Produits ignorés (non reconnus) :", problemes.join(" ; "));

// ---------- Pages thématiques ----------
const DYN = ["js/config.js", "js/rayons.js", "data/commerces.js", "js/suivi.js", "js/pages.js"];
const listeType = (filtre, depart = 0) => C.filter(filtre).sort((a, b) => a.n.localeCompare(b.n, "fr")).map((c, i) => carteStatique(c, "", depart + i + 1)).join("\n");

// Marchés
const MARCHES = [
  ["Marché du samedi (centre-ville)", "Samedi matin", "Place du 8 mai 1945. Le grand marché alimentaire et vestimentaire de Cholet, de 7h à 13h30 environ."],
  ["Les Halles de Cholet", "Du mardi au samedi", "Place du 8 mai 1945. Un petit village gourmand de commerçants : produits frais et spécialités."],
  ["Marché des Roches", "Mardi", "Quartier des Roches."],
  ["Marché des Turbaudières", "Mardi", "Quartier des Turbaudières."],
  ["Marché du Puy Saint-Bonnet", "Mercredi", "Le Puy Saint-Bonnet."],
  ["Marché du Sacré-Cœur", "Jeudi", "Quartier du Sacré-Cœur."],
  ["Marché Jean Monnet", "Jeudi", "Quartier Jean Monnet."],
];
const JOURS_ORDRE = ["Mardi", "Mercredi", "Jeudi", "Samedi"];
const corpsMarches = `      <nav class="fil" aria-label="Fil d'Ariane"><a href="./">Accueil</a> › Marchés</nav>
      <h1>Les marchés de Cholet</h1>
      <p class="chapo">Il y a un marché à Cholet presque tous les jours de la semaine. Le plus grand a lieu le samedi matin, place du 8 mai 1945, à côté des Halles ouvertes du mardi au samedi.</p>
      <table class="tableau" id="tableau-marches">
        <thead><tr><th>Marché</th><th>Quand</th><th>Où</th></tr></thead>
        <tbody>
        ${MARCHES.map(([n, q, o]) => `<tr data-jours="${esc(q)}"><td><strong>${esc(n)}</strong></td><td>${esc(q)}</td><td>${esc(o)}</td></tr>`).join("\n        ")}
        </tbody>
      </table>
      <p class="sources">Jours et lieux : <a href="https://www.ot-cholet.fr" target="_blank" rel="noopener">Office de tourisme du Choletais</a>. Les horaires peuvent changer (jours fériés, travaux, météo) : vérifiez auprès de l'Office de tourisme, 14 avenue Maudet.</p>
      <div class="encadre-rouge">
        <h2>En décembre : le marché de Noël</h2>
        <p>Chaque année, la place Travot accueille le marché de Noël : chalets, artisans, gourmandises et animations pendant environ trois semaines.</p>
      </div>
      <h2>Producteurs et vente directe</h2>
      <p>Envie d'acheter local entre deux marchés ? Ces adresses vendent en direct ou proposent des produits du coin.</p>
      <div class="liste">${listeType(c => ["shop=farm", "amenity=marketplace", "shop=cheese"].includes(c.k))}</div>
      <p><a class="btn plein" href="produits/produits-locaux.html">Tous les commerces de produits locaux</a></p>`;
fs.writeFileSync(path.join(RACINE, "marches.html"), gabarit({
  titre: "Les marchés de Cholet : jours, lieux et halles", profondeur: 0, canonique: "/marches",
  description: "Quel jour est le marché à Cholet ? Marché du samedi place du 8 mai 1945, Halles du mardi au samedi, marchés de quartier : jours et lieux.",
  corps: corpsMarches, scripts: ["js/pages.js"],
}));

// Fabriqué à Cholet
const corpsFab = `      <nav class="fil" aria-label="Fil d'Ariane"><a href="./">Accueil</a> › Fabriqué à Cholet</nav>
      <h1>Fabriqué à Cholet</h1>
      <p class="chapo">Cholet s'est construite sur le textile. Son emblème, le mouchoir rouge et blanc, se trouve encore en ville, et la région reste connue pour la mode enfantine. Voici où retrouver ce savoir-faire et les produits du coin.</p>

      <div class="encadre-rouge avec-photo">
        <figure class="photo-mouchoir"><img src="img/mouchoir-cholet.webp" width="720" height="708" loading="lazy" alt="Le mouchoir rouge de Cholet, avec ses larges bandes blanches tissées et le blason de la ville"><figcaption>Photo : Valenting01, <a href="https://commons.wikimedia.org/wiki/File:Mouchoir_de_Cholet_2.jpg" target="_blank" rel="noopener">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" target="_blank" rel="noopener">CC BY-SA 4.0</a> (détourée).</figcaption></figure>
        <h2>Le mouchoir rouge de Cholet</h2>
        <p>Selon la tradition, pendant les guerres de Vendée, Henri de La Rochejaquelein portait des mouchoirs blancs de Cholet pour être reconnu de ses hommes ; l'un d'eux, utilisé pour panser une blessure, devint rouge de sang. Vers 1900, la chanson de Théodore Botrel, « Le Mouchoir rouge de Cholet », en a fait l'emblème de la ville. Le drapeau de Cholet reprend d'ailleurs le rouge et le blanc du mouchoir.</p>
      </div>

      <h2>Où acheter un vrai mouchoir de Cholet ?</h2>
      <div class="liste">
        <article class="commerce"><div class="numero"><span>1</span></div><h3>Boutique de l'Office de tourisme du Choletais</h3><div class="meta"><span class="type">Souvenirs et produits du Choletais</span></div><div class="meta">14 avenue Maudet, 49300 Cholet</div><div class="meta">Le mouchoir rouge et blanc sous toutes ses formes, y compris en version gourmande.</div><div class="actions"><a class="btn plein" href="tel:+33241498000">Appeler · 02 41 49 80 00</a><a class="btn" href="https://www.ot-cholet.fr" target="_blank" rel="noopener">Site</a></div></article>
        <article class="commerce"><div class="numero"><span>2</span></div><h3>Musée du Textile et de la Mode</h3><div class="meta"><span class="type">Musée</span></div><div class="meta">Rue du Docteur Roux, 49300 Cholet</div><div class="meta">Installé dans une ancienne blanchisserie de 1881. Un métier à tisser y fabrique encore le mouchoir de Cholet.</div><div class="actions"><a class="btn plein" href="tel:+33272772250">Appeler · 02 72 77 22 50</a><a class="btn" href="https://www.google.com/maps/dir/?api=1&amp;destination=47.06831,-0.89743" target="_blank" rel="noopener">Itinéraire</a></div></article>
      </div>

      <h2>Cholet, capitale de la mode enfantine</h2>
      <p>Le Musée du Textile et de la Mode est le seul musée français spécialisé dans la mode enfantine. Ses expositions racontent comment les ateliers du Choletais ont habillé des générations d'enfants.</p>
      <p><a class="btn" href="produits/vetements-pour-enfant.html">Où acheter des vêtements pour enfant à Cholet</a></p>

      <h2>Les produits du coin</h2>
      <p>Producteurs, fromagers, épiceries fines et cavistes : les adresses pour remplir son panier de produits locaux.</p>
      <div class="liste">${listeType(c => ["shop=farm", "shop=cheese", "shop=deli", "shop=wine"].includes(c.k), 2)}</div>
      <p class="liens-produits"><a href="produits/produits-locaux.html">Produits locaux</a><a href="produits/fromage.html">Fromage</a><a href="produits/vin.html">Vin</a><a href="marches.html">Les marchés</a><a href="produits/souvenir-de-cholet.html">Souvenirs de Cholet</a></p>

      <h2>Sources</h2>
      <ul class="sources">
        <li><a href="https://en.ot-cholet.fr/textile-traditions.html" target="_blank" rel="noopener">Office de tourisme du Choletais : traditions textiles</a></li>
        <li><a href="https://crwflags.com/fotw/flags/fr-49-ch.html" target="_blank" rel="noopener">Flags of the World : le drapeau de Cholet</a></li>
        <li><a href="https://www.enpaysdelaloire.com/selon-mes-envies/villes-et-tourisme-urbain/l-etonnant-musee-du-textile-de-cholet" target="_blank" rel="noopener">En Pays de la Loire : le Musée du Textile de Cholet</a></li>
        <li><a href="https://acceslibre.beta.gouv.fr/app/49-cholet/a/musee/erp/mairie-4122/" target="_blank" rel="noopener">Acceslibre : Musée du Textile et de la Mode</a></li>
      </ul>`;
fs.writeFileSync(path.join(RACINE, "fabrique-a-cholet.html"), gabarit({
  titre: "Fabriqué à Cholet : le mouchoir rouge, la mode enfantine et les produits du coin", profondeur: 0, canonique: "/fabrique-a-cholet",
  description: "Où acheter un vrai mouchoir de Cholet, l'histoire du mouchoir rouge, la mode enfantine et les adresses de produits locaux à Cholet.",
  corps: corpsFab,
}));

// Ouvert maintenant (calculé dans le navigateur)
fs.writeFileSync(path.join(RACINE, "ouvert-maintenant.html"), gabarit({
  titre: "Ouvert maintenant à Cholet : les commerces ouverts en ce moment", profondeur: 0, canonique: "/ouvert-maintenant",
  description: "Quels commerces sont ouverts en ce moment à Cholet ? La liste mise à jour à la minute, d'après les horaires des boutiques.",
  corps: `      <nav class="fil" aria-label="Fil d'Ariane"><a href="./">Accueil</a> › Ouvert maintenant</nav>
      <h1>Ouvert maintenant à Cholet</h1>
      <p class="chapo" id="om-resume">Calcul des commerces ouverts…</p>
      <div class="liens-produits" id="om-filtres"></div>
      <h2 class="sr-only">Les commerces</h2>
      <div class="liste" id="om-liste"></div>
      <p class="sources">D'après les horaires habituels des commerces. Les jours fériés et les fermetures exceptionnelles ne sont pas pris en compte : appelez en cas de doute. Voir aussi <a href="ouvert-le-dimanche.html">les commerces ouverts le dimanche</a>.</p>`,
  scripts: DYN,
}));

// Bons plans (lus dans la base)
fs.writeFileSync(path.join(RACINE, "bons-plans.html"), gabarit({
  titre: "Bons plans à Cholet : promos et nouveautés des commerçants", profondeur: 0, canonique: "/bons-plans",
  description: "Les promotions, nouveautés et offres du moment des commerçants de Cholet, mises à jour chaque semaine.",
  corps: `      <nav class="fil" aria-label="Fil d'Ariane"><a href="./">Accueil</a> › Bons plans</nav>
      <h1>Les bons plans des commerçants de Cholet</h1>
      <p class="chapo">Promotions, nouveautés, événements en boutique : ce que proposent en ce moment les commerces partenaires du guide.</p>
      <div class="plans" id="bp-liste"><p>Chargement des bons plans…</p></div>
      <div class="carte-blanche">
        <h3>Vous êtes commerçant ?</h3>
        <p>Publiez vos offres ici et dans les résultats de recherche avec la mise en avant. <a href="commercants.html">Voir l'espace commerçants</a></p>
      </div>`,
  scripts: DYN,
}));

// Carte cadeau Cholet
fs.writeFileSync(path.join(RACINE, "carte-cadeau.html"), gabarit({
  titre: "Carte cadeau Cholet : offrez la ville", profondeur: 0, canonique: "/carte-cadeau",
  description: "Bientôt une carte cadeau à dépenser chez les commerçants indépendants de Cholet. Inscrivez-vous pour être prévenu ou pour faire partie des commerces partenaires.",
  corps: `      <nav class="fil" aria-label="Fil d'Ariane"><a href="./">Accueil</a> › Carte cadeau Cholet</nav>
      <h1>La carte cadeau Cholet arrive bientôt</h1>
      <p class="chapo">Une seule carte à offrir, à dépenser chez les commerçants indépendants de Cholet : la fleuriste, le caviste, la librairie, le coiffeur… L'argent reste en ville.</p>
      <div class="rayons" style="margin:22px 0">
        <div class="rayon"><strong>Pour offrir</strong><small>Un cadeau qui fait plaisir à coup sûr, et qui fait vivre le commerce local.</small></div>
        <div class="rayon"><strong>Pour les entreprises</strong><small>Une idée pour les cadeaux d'équipe, de fin d'année ou de départ.</small></div>
        <div class="rayon"><strong>Pour les commerçants</strong><small>De nouveaux clients envoyés vers votre boutique par la carte.</small></div>
      </div>
      <h2>Être prévenu du lancement</h2>
      <form class="formulaire" id="cc-form" novalidate>
        <div class="choix" role="radiogroup" aria-label="Vous êtes">
          <label><input type="radio" name="profil" value="habitant" checked> Je veux offrir ou recevoir la carte</label>
          <label><input type="radio" name="profil" value="commercant"> Je suis commerçant et je veux l'accepter</label>
        </div>
        <label>Votre nom<input id="cc-nom" name="nom" required maxlength="80" autocomplete="name"></label>
        <label>E-mail ou téléphone<input id="cc-contact" name="contact" required maxlength="120" autocomplete="email"></label>
        <label id="cc-commerce-l" hidden>Nom du commerce<input id="cc-commerce" name="commerce" maxlength="120"></label>
        <label>Un message (facultatif)<textarea id="cc-message" name="message" maxlength="600"></textarea></label>
        <p class="sources">Vos coordonnées servent uniquement à vous prévenir du lancement de la carte. Elles ne sont ni revendues ni partagées.</p>
        <button class="btn plein" type="submit">Je m'inscris</button>
        <div id="cc-retour" aria-live="polite"></div>
      </form>`,
  scripts: DYN,
}));
console.log("Pages thématiques écrites.");
