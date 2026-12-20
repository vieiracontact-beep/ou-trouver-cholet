/* Scripts des pages thématiques : ouvert maintenant, bons plans, carte cadeau, marchés */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const C = window.COMMERCES || [];
  const TYPES = window.TYPES || {};
  const libelle = k => (TYPES[k] || [k])[0];
  const adresse = c => [c.adr, [c.cp, c.ville].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const dateFr = d => new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

  // Ouvert maintenant
  if ($("#om-liste")) {
    let filtre = null;
    const dessiner = () => {
      const ouverts = C.map(c => ({ c, s: window.Horaires.statut(c.oh) })).filter(x => x.s.etat === "ouvert");
      const parRayon = {};
      ouverts.forEach(x => { const r = (TYPES[x.c.k] || [])[1] || "maison"; (parRayon[r] = parRayon[r] || []).push(x); });
      const heure = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
      $("#om-resume").textContent = ouverts.length
        ? `Il est ${heure} : ${ouverts.length} commerces de Cholet sont ouverts d'après leurs horaires.`
        : `Il est ${heure} : aucun commerce n'est ouvert d'après les horaires connus. Revenez plus tard ou consultez les horaires du dimanche.`;
      $("#om-filtres").innerHTML = `<a href="#" data-r="">Tous (${ouverts.length})</a>` + Object.entries(window.RAYONS).filter(([k]) => parRayon[k])
        .map(([k, r]) => `<a href="#" data-r="${k}">${esc(r.nom)} (${parRayon[k].length})</a>`).join("");
      $("#om-filtres").querySelectorAll("a").forEach(a => a.addEventListener("click", e => { e.preventDefault(); filtre = a.dataset.r || null; dessiner(); }));
      const liste = (filtre ? parRayon[filtre] || [] : ouverts).sort((a, b) => a.c.n.localeCompare(b.c.n, "fr"));
      $("#om-liste").innerHTML = liste.map(({ c, s }, i) => `<article class="commerce"><div class="numero"><span>${i + 1}</span></div>
        <h3>${esc(c.n)}</h3><div class="meta"><span class="type">${esc(libelle(c.k))}</span><span class="etat ${s.texte.startsWith("Ferme bientôt") ? "bientot" : "ouvert"}">${esc(s.texte)}</span></div>
        <div class="meta">${esc(adresse(c))}</div>
        <div class="actions">${c.tel ? `<a class="btn plein" href="tel:${c.tel.replace(/[^\d+]/g, "")}">Appeler · ${esc(c.tel)}</a>` : ""}
        <a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lon}" target="_blank" rel="noopener">Itinéraire</a></div></article>`).join("");
    };
    dessiner();
    setInterval(dessiner, 60000);
  }

  // Bons plans
  if ($("#bp-liste")) {
    window.Suivi.bonsPlans().then(liste => {
      const cartes = liste.map(p => {
        const c = C.find(x => x.id === p.commerce_id);
        if (!c) return "";
        return `<article class="plan"><p class="qui">${esc(c.n)} · ${esc(libelle(c.k))}</p><h3>${esc(p.titre)}</h3>
          ${p.texte ? `<p>${esc(p.texte)}</p>` : ""}<p class="quand">Jusqu'au ${dateFr(p.fin)} · ${esc(adresse(c))}</p>
          <div class="actions">${c.tel ? `<a class="btn plein" href="tel:${c.tel.replace(/[^\d+]/g, "")}">Appeler</a>` : ""}<a class="btn" href="./?fiche=${c.id}">Voir la fiche</a></div></article>`;
      }).join("");
      $("#bp-liste").innerHTML = cartes || `<div class="vide" style="grid-column:1/-1"><strong>Pas de bon plan en ce moment.</strong><p>Les offres des commerçants partenaires apparaîtront ici. Revenez bientôt !</p></div>`;
    });
  }

  // Carte cadeau
  const form = $("#cc-form");
  if (form) {
    form.querySelectorAll('input[name="profil"]').forEach(r => r.addEventListener("change", () => {
      $("#cc-commerce-l").hidden = form.profil.value !== "commercant";
    }));
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const d = { profil: form.profil.value, nom: $("#cc-nom").value.trim(), contact: $("#cc-contact").value.trim(), commerce: $("#cc-commerce").value.trim(), message: $("#cc-message").value.trim() };
      const retour = $("#cc-retour");
      if (d.nom.length < 2 || d.contact.length < 5) { retour.className = "message-err"; retour.textContent = "Indiquez votre nom et un e-mail ou un téléphone."; return; }
      const bouton = form.querySelector("button"); bouton.disabled = true;
      const ok = await window.Suivi.inscriptionCarte(d);
      bouton.disabled = false;
      if (ok) { form.reset(); $("#cc-commerce-l").hidden = true; retour.className = "message-ok"; retour.textContent = "Merci, c'est noté ! Vous serez prévenu au lancement de la carte cadeau Cholet."; }
      else { retour.className = "message-err"; retour.textContent = "L'inscription n'a pas pu être envoyée. Vérifiez votre connexion et réessayez."; }
    });
  }

  // Marchés : surligne les marchés du jour
  const tab = $("#tableau-marches");
  if (tab) {
    const jour = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"][new Date().getDay()];
    tab.querySelectorAll("tr[data-jours]").forEach(tr => {
      const j = tr.dataset.jours;
      const aujourdhui = j.startsWith(jour) || (j.startsWith("Du mardi au samedi") && ["Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"].includes(jour));
      if (aujourdhui) { tr.classList.add("aujourdhui"); tr.cells[1].textContent += " · aujourd'hui"; }
    });
  }
})();
