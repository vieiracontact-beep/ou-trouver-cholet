/* Où trouver à Cholet — interface */
(function () {
  const C = window.COMMERCES || [];
  const $ = s => document.querySelector(s);
  const ic = window.ICONES;
  const PAR_PAGE = 20;
  const VERIF = { insee: "établissement actif au registre officiel des entreprises (INSEE), sans faillite au BODACC", site: "magasin présent sur le site officiel de l'enseigne", sante: "annuaire officiel des pharmacies (sante.fr)" };

  const etat = { res: null, typeActif: null, ouvert: false, position: null, visibles: PAR_PAGE, actif: null };
  let carte = null, calque = null, marqueurs = new Map();
  let plans = new Map(); // commerce_id -> bon plan en cours
  const suivi = window.Suivi || { recherche() {}, vues() {}, evenement() {}, bonsPlans: () => Promise.resolve([]) };

  function nav(url) { try { history.pushState({}, "", url); } catch (e) { /* aperçu sans URL */ } }
  function echapper(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function libelleType(k) { return (window.TYPES[k] || [k.split("=")[1] || k])[0]; }
  function adresse(c) { return [c.adr, [c.cp, c.ville].filter(Boolean).join(" ")].filter(Boolean).join(", "); }
  function telLien(t) { return "tel:" + t.replace(/[^\d+]/g, ""); }
  function itineraire(c) { return "https://www.google.com/maps/dir/?api=1&destination=" + c.lat + "," + c.lon; }
  function distanceKm(a, b) {
    const R = 6371, r = x => x * Math.PI / 180;
    const dLat = r(b[0] - a[0]), dLon = r(b[1] - a[1]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function statutDe(c) {
    if (!c.oh) return { etat: null, texte: "" };
    const s = window.Horaires.statut(c.oh);
    if (s.etat === "ouvert" && s.texte.startsWith("Ferme bientôt")) s.classe = "bientot";
    return s;
  }

  // Icônes déclarées dans le HTML
  function poserIcones(racine = document) {
    racine.querySelectorAll("[data-icone]").forEach(el => { el.outerHTML = ic(el.dataset.icone); });
  }

  // --- Accueil ---
  function compter(el, fin) {
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || fin < 2) return;
    const t0 = performance.now(), d = 900;
    const pas = t => { const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(fin * e); if (p < 1) requestAnimationFrame(pas); };
    requestAnimationFrame(pas);
  }

  function animerAccueil() {
    compter($("#maintenant .gros"), parseInt(($("#maintenant .gros") || {}).textContent, 10));
    document.querySelectorAll("#chiffres b").forEach(b => { const n = parseInt(b.textContent, 10); if (n < 10000) compter(b, n); });
    if (!("IntersectionObserver" in window)) return;
    document.documentElement.classList.add("js");
    const cibles = document.querySelectorAll(".section-tete, .rayons > *, .etape, .pro, .bandeau .conteneur > *");
    const obs = new IntersectionObserver(entrees => entrees.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vu"); obs.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    cibles.forEach(el => { el.classList.add("apparait"); const frere = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0; el.style.setProperty("--i", Math.min(frere, 6)); obs.observe(el); });
  }

  function initAccueil() {
    const sug = $("#suggestions");
    window.CONFIG.suggestions.forEach(s => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "puce"; b.textContent = s;
      b.addEventListener("click", () => lancer(s));
      sug.appendChild(b);
    });
    const nbTypes = new Set(C.map(c => c.k)).size;
    $("#chiffres").innerHTML = `<span><b>${C.length}</b> commerces référencés</span><span><b>${nbTypes}</b> types de boutiques</span><span><b>49300</b> Cholet</span>`;

    const rayons = $("#liste-rayons");
    for (const [cle, r] of Object.entries(window.RAYONS)) {
      const n = C.filter(c => (window.TYPES[c.k] || [])[1] === cle).length;
      if (!n) continue;
      const b = document.createElement("button");
      b.type = "button"; b.className = "rayon";
      b.innerHTML = `<span class="rayon-icone">${ic(r.icone)}</span><strong>${echapper(r.nom)}</strong><small>${n} commerce${n > 1 ? "s" : ""} · ex. ${echapper(r.exemple)}</small>`;
      b.addEventListener("click", () => lancerRayon(cle));
      rayons.appendChild(b);
    }

    $("#form-mini").addEventListener("submit", e => {
      e.preventDefault();
      const q = $("#q2").value.trim();
      if (q) lancer(q);
    });
    const ouverts = C.filter(c => statutDe(c).etat === "ouvert").length;
    $("#maintenant").innerHTML = (ouverts ? `<p class="gros">${ouverts}</p><p>${ouverts > 1 ? "commerces ouverts" : "commerce ouvert"} à Cholet en ce moment</p>` : `<p class="gros" style="font-size:34px">Tout est fermé</p><p>pour le moment à Cholet.</p>`) + `
      <a href="ouvert-maintenant.html">${ouverts ? "Voir les commerces ouverts" : "Voir qui ouvre en premier"} <span>→</span></a>
      <a href="ouvert-le-dimanche.html">Ouvert le dimanche <span>→</span></a>
      <a href="marches.html">Les marchés de la semaine <span>→</span></a>`;
    $("#form-recherche").addEventListener("submit", e => {
      e.preventDefault();
      const q = $("#q").value.trim();
      if (q) lancer(q);
    });
    $("#f-ouvert").addEventListener("click", () => { etat.ouvert = !etat.ouvert; $("#f-ouvert").setAttribute("aria-pressed", etat.ouvert); etat.visibles = PAR_PAGE; afficher(); });
    $("#f-proche").addEventListener("click", basculerProche);
    $("#f-carte").addEventListener("click", () => {
      const m = $("#carte-map"); const v = !m.classList.contains("visible");
      m.classList.toggle("visible", v); $("#f-carte").setAttribute("aria-pressed", v);
      if (carte) setTimeout(() => carte.invalidateSize(), 50);
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape") fermerFiche(); });
    window.addEventListener("popstate", lireURL);
  }

  function basculerProche() {
    const btn = $("#f-proche");
    if (etat.position) { etat.position = null; btn.setAttribute("aria-pressed", "false"); afficher(); return; }
    if (!navigator.geolocation) { messageLoc("La localisation n'est pas disponible sur cet appareil."); return; }
    btn.disabled = true; messageLoc("");
    navigator.geolocation.getCurrentPosition(p => {
      etat.position = [p.coords.latitude, p.coords.longitude];
      btn.disabled = false; btn.setAttribute("aria-pressed", "true"); afficher();
    }, () => { btn.disabled = false; messageLoc("Impossible de vous localiser. Autorisez la localisation pour ce site dans votre navigateur, puis réessayez."); }, { timeout: 10000 });
  }

  function messageLoc(t) { const m = $("#info-loc"); m.textContent = t; m.hidden = !t; }

  // --- Recherche ---
  function lancer(q, pousser = true) {
    $("#q").value = q; $("#q2").value = q;
    etat.res = window.Recherche.rechercher(q, C);
    etat.res.mode = "recherche";
    etat.typeActif = null; etat.visibles = PAR_PAGE;
    if (pousser) nav("?q=" + encodeURIComponent(q));
    document.title = q + " à Cholet — Où trouver à Cholet";
    afficher(true);
    suivi.recherche(q, etat.res, etat.res.parNom.length + etat.res.commerces.length);
  }

  function lancerRayon(cle, pousser = true) {
    const r = window.RAYONS[cle];
    const types = Object.entries(window.TYPES).filter(([, v]) => v[1] === cle).map(([k]) => k);
    const nb = k => C.filter(c => c.k === k).length;
    types.sort((a, b) => nb(b) - nb(a));
    etat.res = {
      mode: "rayon", rayon: r.nom, compris: [], parNom: [], generaliste: false,
      types: types.filter(nb).map((cle, i) => ({ cle, poids: 1 - i * 0.01, libelle: libelleType(cle) })),
      commerces: C.filter(c => types.includes(c.k)),
    };
    etat.typeActif = null; etat.visibles = PAR_PAGE; $("#q2").value = "";
    if (pousser) nav("?rayon=" + cle);
    document.title = r.nom + " à Cholet — Où trouver à Cholet";
    afficher(true);
  }

  function lireURL() {
    const p = new URLSearchParams(location.search);
    if (p.get("q")) lancer(p.get("q"), false);
    else if (p.get("rayon") && window.RAYONS[p.get("rayon")]) lancerRayon(p.get("rayon"), false);
    else { $("#resultats").hidden = true; etat.res = null; }
    if (p.get("fiche")) { const c = C.find(x => x.id === p.get("fiche")); if (c) ouvrirFiche(c, false); }
  }

  // Liste ordonnée des commerces à afficher
  function commercesTries() {
    const r = etat.res;
    const ordre = new Map(r.types.map((t, i) => [t.cle, i]));
    let liste = [...r.parNom, ...r.commerces];
    if (etat.typeActif) liste = liste.filter(c => c.k === etat.typeActif);
    const avecStatut = liste.map(c => ({ c, s: statutDe(c), d: etat.position ? distanceKm(etat.position, [c.lat, c.lon]) : null }));
    let res = avecStatut;
    if (etat.ouvert) res = res.filter(x => x.s.etat === "ouvert");
    const parNom = new Set(r.parNom.map(c => c.id));
    const completude = c => (c.oh ? 2 : 0) + (c.tel ? 1 : 0) + (c.adr ? 1 : 0) + (c.web ? 0.5 : 0);
    res.sort((a, b) => {
      if (etat.position) return a.d - b.d;
      const pa = parNom.has(a.c.id) ? -1 : ordre.get(a.c.k) ?? 99, pb = parNom.has(b.c.id) ? -1 : ordre.get(b.c.k) ?? 99;
      if (pa !== pb) return pa - pb;
      const oa = a.s.etat === "ouvert" ? 0 : 1, ob = b.s.etat === "ouvert" ? 0 : 1;
      if (oa !== ob) return oa - ob;
      return completude(b.c) - completude(a.c) || a.c.n.localeCompare(b.c.n, "fr");
    });
    return res;
  }

  function afficher(defiler) {
    const r = etat.res;
    if (!r) return;
    $("#resultats").hidden = false;
    const tous = commercesTries();
    const total = tous.length;

    // Titre
    if (r.mode === "rayon") {
      $("#res-titre").innerHTML = `${echapper(r.rayon)} : ${total} commerce${total > 1 ? "s" : ""} à Cholet`;
      $("#res-compris").textContent = "Tous les commerces de ce rayon, ouverts en premier.";
    } else {
      $("#res-titre").innerHTML = total
        ? `<q>${echapper(r.requete)}</q> : ${total} commerce${total > 1 ? "s" : ""} à Cholet`
        : `<q>${echapper(r.requete)}</q> : aucun commerce trouvé`;
      if (r.generaliste) $("#res-compris").textContent = "On ne connaît pas encore ce produit : voici les magasins généralistes de Cholet où il a des chances de se trouver. Essayez aussi un mot plus simple.";
      else {
        const types = r.types.slice(0, 4).map(t => t.libelle.toLowerCase());
        $("#res-compris").innerHTML = (r.parNom.length ? `${r.parNom.length} commerce${r.parNom.length > 1 ? "s" : ""} porte${r.parNom.length > 1 ? "nt" : ""} ce nom. ` : "") +
          (types.length ? `À chercher chez : ${echapper(types.join(", "))}. Les stocks ne sont pas connus : appelez avant de vous déplacer.` : "");
      }
    }

    // Filtres par type
    const comptes = {};
    for (const c of [...r.parNom, ...r.commerces]) comptes[c.k] = (comptes[c.k] || 0) + 1;
    const typesAff = r.types.filter(t => comptes[t.cle]);
    $("#types").innerHTML = typesAff.length > 1
      ? `<button class="type-btn" type="button" aria-pressed="${!etat.typeActif}" data-type="">Tous<b>${r.parNom.length + r.commerces.length}</b></button>` +
        typesAff.map(t => `<button class="type-btn" type="button" aria-pressed="${etat.typeActif === t.cle}" data-type="${t.cle}">${echapper(t.libelle)}<b>${comptes[t.cle]}</b></button>`).join("")
      : "";
    const tb = $("#types"); requestAnimationFrame(() => tb.classList.toggle("deborde", tb.scrollWidth > tb.clientWidth + 2));
    tb.onscroll = () => tb.classList.toggle("deborde", tb.scrollLeft + tb.clientWidth < tb.scrollWidth - 4);
    $("#types").querySelectorAll(".type-btn").forEach(b => b.addEventListener("click", () => { etat.typeActif = b.dataset.type || null; etat.visibles = PAR_PAGE; afficher(); }));

    // Liste
    const liste = $("#liste");
    const affiches = tous.slice(0, etat.visibles);
    if (!total) {
      liste.innerHTML = etat.ouvert
        ? `<div class="vide"><strong>Aucun de ces commerces n'est ouvert en ce moment.</strong><div class="puces-vide"><button type="button" id="vide-tous">Afficher aussi les commerces fermés</button></div></div>`
        : `<div class="vide"><strong>Aucun commerce trouvé pour ce mot.</strong><p>Essayez un mot plus simple ou plus général, par exemple « vaisselle » plutôt que « mug à motif ».</p><div class="puces-vide">${window.CONFIG.suggestions.slice(0, 4).map(x => `<button type="button" data-essai="${echapper(x)}">${echapper(x)}</button>`).join("")}<a href="#rayons">Parcourir les rayons</a></div></div>`;
      const tousBtn = $("#vide-tous");
      if (tousBtn) tousBtn.addEventListener("click", () => { etat.ouvert = false; $("#f-ouvert").setAttribute("aria-pressed", "false"); afficher(); });
      liste.querySelectorAll("[data-essai]").forEach(b => b.addEventListener("click", () => lancer(b.dataset.essai)));
    } else {
      let html = "", groupe = null, n = 0;
      const parNom = new Set(r.parNom.map(c => c.id));
      for (const { c, s, d } of affiches) {
        n++;
        const g = etat.position ? null : parNom.has(c.id) ? "Par nom" : c.k;
        if (!etat.position && g !== groupe) {
          groupe = g;
          const t = r.types.find(t => t.cle === g);
          html += `<p class="groupe-titre">${g === "Par nom" ? "Le nom correspond" : echapper(libelleType(g))}</p>`;
        }
        html += carteCommerce(c, s, n, d);
      }
      if (total > affiches.length) html += `<button class="btn plus" id="voir-plus" type="button">Voir ${Math.min(PAR_PAGE, total - affiches.length)} commerces de plus</button>`;
      liste.innerHTML = html;
      [...liste.children].forEach((el, i) => el.style.setProperty("--i", i));
      liste.querySelectorAll("[data-fiche]").forEach(b => b.addEventListener("click", () => ouvrirFiche(C.find(x => x.id === b.dataset.fiche))));
      liste.querySelectorAll(".commerce").forEach(el => {
        el.addEventListener("mouseenter", () => surligner(el.dataset.id));
        el.addEventListener("click", e => { if (e.target.closest("a, button")) return; ouvrirFiche(C.find(x => x.id === el.dataset.id)); });
      });
      const plus = $("#voir-plus");
      if (plus) plus.addEventListener("click", () => { etat.visibles += PAR_PAGE; afficher(); });
    }

    majCarte(affiches);
    suivi.vues(affiches.map(x => x.c.id));
    if (defiler) $("#resultats").scrollIntoView({ behavior: "smooth" });
  }

  function carteCommerce(c, s, n, d) {
    const etatHtml = s.etat ? `<span class="etat ${s.classe || s.etat}">${echapper(s.texte)}</span>` : "";
    const dist = d != null ? `<span>${d < 1 ? Math.round(d * 1000) + " m" : d.toFixed(1).replace(".", ",") + " km"}</span>` : "";
    return `<article class="commerce" data-id="${c.id}">
      <div class="numero"><span>${n}</span></div>
      <h3><button type="button" data-fiche="${c.id}">${echapper(c.n)}</button></h3>
      <div class="meta"><span class="type">${echapper(libelleType(c.k))}</span>${etatHtml}${dist}</div>
      <div class="meta">${c.adr ? echapper(adresse(c)) : "Cholet"}</div>
      ${plans.has(c.id) ? `<div class="meta"><span class="badge-plan">Bon plan : ${echapper(plans.get(c.id).titre)}</span></div>` : ""}
      <div class="actions">
        ${c.tel ? `<a class="btn plein" href="${telLien(c.tel)}" data-suivi="appel" data-id="${c.id}">${ic("phone")}Appeler</a>` : ""}
        <a class="btn" href="${itineraire(c)}" target="_blank" rel="noopener" data-suivi="itineraire" data-id="${c.id}">${ic("route")}Itinéraire</a>
        ${c.web ? `<a class="btn" href="${echapper(c.web)}" target="_blank" rel="noopener nofollow" data-suivi="site" data-id="${c.id}">${ic("globe")}Site</a>` : ""}
        <button class="btn" type="button" data-fiche="${c.id}">${ic("clock")}Voir la fiche</button>
      </div>
    </article>`;
  }

  // --- Carte ---
  function initCarte() {
    if (carte || !window.L) return;
    carte = L.map("carte", { scrollWheelZoom: false }).setView(window.CONFIG.centreCholet, 13);
    L.tileLayer("https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png", {
      maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(carte);
    calque = L.layerGroup().addTo(carte);
  }

  function majCarte(affiches) {
    initCarte();
    if (!carte) return;
    calque.clearLayers(); marqueurs.clear();
    const pts = [];
    affiches.forEach(({ c }, i) => {
      const m = L.marker([c.lat, c.lon], { icon: L.divIcon({ className: "", html: `<div class="epingle"><span>${i + 1}</span></div>`, iconSize: [30, 30], iconAnchor: [15, 30] }), title: c.n });
      m.on("click", () => { ouvrirFiche(c); });
      m.addTo(calque); marqueurs.set(c.id, m); pts.push([c.lat, c.lon]);
    });
    if (etat.position) {
      L.circleMarker(etat.position, { radius: 8, color: "#fff", weight: 3, fillColor: "#1f6feb", fillOpacity: 1 }).addTo(calque).bindTooltip("Vous êtes ici");
      pts.push(etat.position);
    }
    setTimeout(() => {
      carte.invalidateSize();
      if (pts.length) carte.fitBounds(pts, { padding: [36, 36], maxZoom: 16 });
    }, 60);
  }

  function surligner(id) {
    document.querySelectorAll(".commerce.actif").forEach(e => e.classList.remove("actif"));
    document.querySelectorAll(".epingle.actif").forEach(e => e.classList.remove("actif"));
    const el = document.querySelector(`.commerce[data-id="${id}"]`);
    if (el) el.classList.add("actif");
    const m = marqueurs.get(id);
    if (m && m.getElement()) { m.getElement().querySelector(".epingle").classList.add("actif"); m.setZIndexOffset(1000); }
  }

  // --- Fiche détaillée ---
  function ouvrirFiche(c, pousser = true) {
    if (!c) return;
    fermerFiche(false);
    const s = statutDe(c);
    const semaine = c.oh ? window.Horaires.semaineLisible(c.oh) : null;
    const auj = window.Horaires.jourIndex(new Date());
    const fond = document.createElement("div"); fond.className = "fiche-fond"; fond.addEventListener("click", () => fermerFiche());
    const f = document.createElement("div"); f.className = "fiche"; f.setAttribute("role", "dialog"); f.setAttribute("aria-modal", "true"); f.setAttribute("aria-labelledby", "fiche-nom");
    const mail = window.CONFIG.emailContact;
    const lienErreur = mail
      ? `<a href="mailto:${mail}?subject=${encodeURIComponent("Correction : " + c.n)}&body=${encodeURIComponent("Fiche : " + c.n + " (" + c.id + ")\nCe qui est faux :\n")}">Signaler une erreur</a>`
      : c.src === "sirene" || !/^[nwr]\d/.test(c.id) ? `<a href="commercants.html#corriger">Nous le signaler</a>` : `<a href="https://www.openstreetmap.org/${{ n: "node", w: "way", r: "relation" }[c.id[0]]}/${c.id.slice(1)}" target="_blank" rel="noopener">Corriger sur OpenStreetMap</a>`;
    f.innerHTML = `
      <div class="fiche-tete">
        <p>${echapper(libelleType(c.k))}</p>
        <h2 id="fiche-nom">${echapper(c.n)}</h2>
        <button class="fermer" type="button" aria-label="Fermer">${ic("x")}</button>
      </div>
      <div class="fiche-corps">
        ${s.etat ? `<p class="etat ${s.classe || s.etat}">${echapper(s.texte)}</p>` : ""}
        <div class="actions">
          ${c.tel ? `<a class="btn plein" href="${telLien(c.tel)}" data-suivi="appel" data-id="${c.id}">${ic("phone")}${echapper(c.tel)}</a>` : ""}
          <a class="btn" href="${itineraire(c)}" target="_blank" rel="noopener" data-suivi="itineraire" data-id="${c.id}">${ic("route")}Itinéraire</a>
          ${c.web ? `<a class="btn" href="${echapper(c.web)}" target="_blank" rel="noopener nofollow" data-suivi="site" data-id="${c.id}">${ic("globe")}Site web</a>` : ""}
        </div>
        ${plans.has(c.id) ? `<div class="plan"><p class="qui">Bon plan jusqu'au ${new Date(plans.get(c.id).fin + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</p><h3>${echapper(plans.get(c.id).titre)}</h3>${plans.get(c.id).texte ? `<p>${echapper(plans.get(c.id).texte)}</p>` : ""}</div>` : ""}
        <div class="bloc"><h3>Adresse</h3><p>${echapper(adresse(c) || "Cholet")}</p></div>
        ${VERIF[c.v] ? `<p class="verifie">${ic("check")}Existence vérifiée en décembre 2026 : ${VERIF[c.v]}</p>` : ""}
        ${c.src === "sirene" ? `<p class="signaler">Fiche issue du registre officiel des entreprises (INSEE) : horaires et téléphone pas encore renseignés. Vous êtes ce commerçant ? <a href="commercants.html">Complétez votre fiche</a>.</p>` : ""}
        <div class="bloc"><h3>Horaires</h3>
          ${semaine ? `<table class="horaires">${semaine.map((j, i) => `<tr class="${i === auj ? "aujourdhui" : ""}"><td>${j.jour}</td><td>${echapper(j.heures)}</td></tr>`).join("")}</table>`
            : c.oh ? `<p>${echapper(window.Horaires.traduireBrut(c.oh))}</p>` : `<p>Horaires non renseignés : appelez avant de vous déplacer.</p>`}
        </div>
        <p class="signaler">Une information est fausse ? ${lienErreur}. Vous êtes le commerçant ? <a href="commercants.html">Complétez votre fiche</a>.</p>
      </div>`;
    document.body.append(fond, f);
    f.querySelector(".fermer").addEventListener("click", () => fermerFiche());
    f.querySelector(".fermer").focus();
    etat.actif = c.id;
    surligner(c.id);
    suivi.evenement(c.id, "fiche");
    if (pousser) { const p = new URLSearchParams(location.search); p.set("fiche", c.id); nav("?" + p); }
  }

  function fermerFiche(majURL = true) {
    document.querySelectorAll(".fiche, .fiche-fond").forEach(e => e.remove());
    if (majURL && new URLSearchParams(location.search).has("fiche")) {
      const p = new URLSearchParams(location.search); p.delete("fiche");
      nav(p.toString() ? "?" + p : location.pathname);
    }
  }

  document.addEventListener("click", e => {
    const a = e.target.closest("a[data-suivi]");
    if (a) suivi.evenement(a.dataset.id, a.dataset.suivi);
  });

  function afficherPlansAccueil(liste) {
    const zone = $("#plans-accueil");
    if (!zone || !liste.length) return;
    const html = liste.slice(0, 6).map(p => {
      const c = C.find(x => x.id === p.commerce_id);
      if (!c) return "";
      return `<button type="button" class="plan" data-fiche="${c.id}" style="text-align:left;cursor:pointer;font:inherit;color:inherit">
        <p class="qui">${echapper(c.n)} · ${echapper(libelleType(c.k))}</p><h3>${echapper(p.titre)}</h3>
        <p class="quand">Jusqu'au ${new Date(p.fin + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</p></button>`;
    }).join("");
    if (!html) return;
    zone.querySelector(".plans").innerHTML = html;
    zone.hidden = false;
    zone.querySelectorAll("[data-fiche]").forEach(b => b.addEventListener("click", () => ouvrirFiche(C.find(x => x.id === b.dataset.fiche))));
  }

  document.addEventListener("DOMContentLoaded", () => {
    poserIcones();
    initAccueil();
    animerAccueil();
    lireURL();
    suivi.bonsPlans().then(liste => {
      plans = new Map(liste.map(p => [p.commerce_id, p]));
      afficherPlansAccueil(liste);
      if (liste.length && etat.res) afficher();
    });
  });
})();
