/* Administration : recherches, bons plans, rapport commerçant, inscriptions carte cadeau */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const C = window.COMMERCES || [];
  const libelle = k => (window.TYPES[k] || [k])[0];
  const sb = window.supabase.createClient(window.CONFIG.supabaseUrl, window.CONFIG.supabaseCle);
  const dateFr = d => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
  const isoJour = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };

  // Liste des commerces pour la saisie : « Nom — type — adresse »
  const etiquette = c => `${c.n} — ${libelle(c.k)}${c.adr ? " — " + c.adr : ""}`;
  const parEtiquette = new Map(C.map(c => [etiquette(c), c]));
  $("#liste-commerces").innerHTML = C.map(c => `<option value="${esc(etiquette(c))}"></option>`).join("");
  const trouverCommerce = v => parEtiquette.get(v) || C.find(c => c.n.toLowerCase() === v.trim().toLowerCase());

  function message(el, ok, texte) { el.className = ok ? "message-ok" : "message-err"; el.textContent = texte; }

  // --- Connexion ---
  async function demarrer() {
    const { data } = await sb.auth.getSession();
    if (data.session) ouvrirAdmin(); else { $("#ecran-connexion").hidden = false; $("#ecran-admin").hidden = true; $("#deconnexion").hidden = true; }
  }
  $("#f-connexion").addEventListener("submit", async e => {
    e.preventDefault();
    const { error } = await sb.auth.signInWithPassword({ email: $("#c-email").value.trim(), password: $("#c-mdp").value });
    if (error) return message($("#c-retour"), false, "Connexion impossible : vérifiez l'e-mail et le mot de passe (et que l'e-mail a bien été confirmé).");
    ouvrirAdmin();
  });
  $("#b-creer").addEventListener("click", async () => {
    const email = $("#c-email").value.trim(), mdp = $("#c-mdp").value;
    if (!email || mdp.length < 8) return message($("#c-retour"), false, "Indiquez votre e-mail et un mot de passe d'au moins 8 caractères.");
    const { error } = await sb.auth.signUp({ email, password: mdp, options: { emailRedirectTo: location.href } });
    if (error) return message($("#c-retour"), false, "Création impossible : " + error.message);
    message($("#c-retour"), true, "Compte créé. Ouvrez l'e-mail de confirmation reçu, puis revenez vous connecter.");
  });
  $("#b-oubli").addEventListener("click", async () => {
    const email = $("#c-email").value.trim();
    if (!email) return message($("#c-retour"), false, "Indiquez d'abord votre e-mail.");
    await sb.auth.resetPasswordForEmail(email, { redirectTo: location.href });
    message($("#c-retour"), true, "Si ce compte existe, un e-mail de réinitialisation vient d'être envoyé.");
  });
  $("#deconnexion").addEventListener("click", async e => { e.preventDefault(); await sb.auth.signOut(); location.reload(); });

  let adminOuvert = false;
  async function ouvrirAdmin() {
    if (adminOuvert) return;
    adminOuvert = true;
    // Vérifie que le compte est bien administrateur (la liste n'est lisible que par les admins)
    const { data: admins } = await sb.from("admins").select("email");
    if (!admins || !admins.length) {
      $("#ecran-connexion").hidden = false;
      adminOuvert = false;
      message($("#c-retour"), false, "Ce compte n'a pas les droits d'administration.");
      await sb.auth.signOut();
      return;
    }
    $("#ecran-connexion").hidden = true; $("#ecran-admin").hidden = false; $("#deconnexion").hidden = false;
    chargerRecherches(); chargerPlans(); chargerCarte();
    const m = new Date(); m.setMonth(m.getMonth() - 1);
    $("#ra-mois").value = m.toISOString().slice(0, 7);
    $("#p-debut").value = isoJour(new Date());
    const f = new Date(); f.setDate(f.getDate() + 14); $("#p-fin").value = isoJour(f);
  }

  // --- Onglets ---
  document.querySelectorAll("[data-onglet]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("[data-onglet]").forEach(x => x.setAttribute("aria-selected", x === b));
    document.querySelectorAll("[data-panneau]").forEach(p => (p.hidden = p.dataset.panneau !== b.dataset.onglet));
  }));

  // --- Recherches ---
  async function chargerRecherches() {
    const depuis = new Date(Date.now() - 30 * 864e5).toISOString();
    const { data, error } = await sb.from("recherches").select("q,nb_resultats,generaliste,cree_le").gte("cree_le", depuis).order("cree_le", { ascending: false }).limit(5000);
    if (error) { $("#r-chiffres").innerHTML = `<p class="message-err">Lecture impossible : ${esc(error.message)}</p>`; return; }
    const total = data.length, sans = data.filter(r => r.generaliste || r.nb_resultats === 0);
    $("#r-chiffres").innerHTML = `<div class="chiffre"><b>${total}</b><span>recherches en 30 jours</span></div>
      <div class="chiffre"><b>${sans.length}</b><span>sans bon résultat</span></div>
      <div class="chiffre"><b>${total ? Math.round((1 - sans.length / total) * 100) : 0} %</b><span>de recherches comprises</span></div>`;
    const grouper = rows => {
      const m = new Map();
      rows.forEach(r => { const g = m.get(r.q) || { q: r.q, n: 0, der: r.cree_le, res: r.nb_resultats }; g.n++; if (r.cree_le > g.der) g.der = r.cree_le; m.set(r.q, g); });
      return [...m.values()].sort((a, b) => b.n - a.n);
    };
    $("#r-sans").innerHTML = grouper(sans).slice(0, 100).map(g => `<tr><td>${esc(g.q)}</td><td>${g.n}</td><td>${dateFr(g.der)}</td></tr>`).join("") || `<tr><td colspan="3">Aucune pour l'instant.</td></tr>`;
    $("#r-top").innerHTML = grouper(data).slice(0, 50).map(g => `<tr><td>${esc(g.q)}</td><td>${g.n}</td><td>${g.res} commerces</td></tr>`).join("") || `<tr><td colspan="3">Aucune recherche pour l'instant.</td></tr>`;
  }

  // --- Bons plans ---
  async function chargerPlans() {
    const { data } = await sb.from("bons_plans").select("*").order("fin", { ascending: false });
    const auj = isoJour(new Date());
    $("#p-liste").innerHTML = (data || []).map(p => {
      const c = C.find(x => x.id === p.commerce_id);
      const enCours = p.actif && p.debut <= auj && p.fin >= auj;
      return `<div class="plan"><div class="ligne-plan"><div>
        <p class="qui">${esc(c ? c.n : p.commerce_id)} · ${enCours ? "en ligne" : p.fin < auj ? "terminé" : p.actif ? "programmé" : "désactivé"}</p>
        <h3>${esc(p.titre)}</h3><p class="quand">Du ${dateFr(p.debut)} au ${dateFr(p.fin)}</p></div>
        <div class="actions"><button class="btn" data-basculer="${p.id}" data-actif="${p.actif}">${p.actif ? "Désactiver" : "Réactiver"}</button>
        <button class="btn" data-supprimer="${p.id}">Supprimer</button></div></div></div>`;
    }).join("") || "<p>Aucun bon plan pour l'instant.</p>";
    $("#p-liste").querySelectorAll("[data-basculer]").forEach(b => b.addEventListener("click", async () => {
      await sb.from("bons_plans").update({ actif: b.dataset.actif !== "true" }).eq("id", b.dataset.basculer); chargerPlans();
    }));
    $("#p-liste").querySelectorAll("[data-supprimer]").forEach(b => b.addEventListener("click", async () => {
      if (b.dataset.confirme !== "1") { b.dataset.confirme = "1"; b.textContent = "Confirmer la suppression"; return; }
      await sb.from("bons_plans").delete().eq("id", b.dataset.supprimer); chargerPlans();
    }));
  }
  $("#f-plan").addEventListener("submit", async e => {
    e.preventDefault();
    const c = trouverCommerce($("#p-commerce").value);
    if (!c) return message($("#p-retour"), false, "Commerce introuvable : choisissez-le dans la liste proposée.");
    const ligne = { commerce_id: c.id, titre: $("#p-titre").value.trim(), texte: $("#p-texte").value.trim(), debut: $("#p-debut").value, fin: $("#p-fin").value };
    if (ligne.fin < ligne.debut) return message($("#p-retour"), false, "La date de fin doit être après la date de début.");
    const { error } = await sb.from("bons_plans").insert(ligne);
    if (error) return message($("#p-retour"), false, "Enregistrement impossible : " + error.message);
    message($("#p-retour"), true, `Bon plan publié pour ${c.n}.`);
    $("#p-titre").value = ""; $("#p-texte").value = "";
    chargerPlans();
  });

  // --- Rapport commerçant ---
  $("#f-rapport").addEventListener("submit", async e => {
    e.preventDefault();
    const c = trouverCommerce($("#ra-commerce").value);
    const zone = $("#ra-resultat");
    if (!c) { zone.innerHTML = `<p class="message-err">Commerce introuvable : choisissez-le dans la liste proposée.</p>`; return; }
    const [a, m] = $("#ra-mois").value.split("-").map(Number);
    const debut = new Date(a, m - 1, 1).toISOString(), fin = new Date(a, m, 1).toISOString();
    zone.innerHTML = "<p>Calcul en cours…</p>";
    const compter = async (table, filtre) => {
      let q = sb.from(table).select("id", { count: "exact", head: true }).gte("cree_le", debut).lt("cree_le", fin);
      q = filtre(q);
      const { count } = await q; return count || 0;
    };
    const [recherches, vues, fiches, appels, itin, sites] = await Promise.all([
      compter("recherches", q => q.contains("types", [c.k])),
      ...["vue", "fiche", "appel", "itineraire", "site"].map(t => compter("evenements", q => q.eq("commerce_id", c.id).eq("type", t))),
    ]);
    const nomMois = new Date(a, m - 1, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
    const contacts = appels + itin + sites;
    const texte = `Bonjour,\n\nVoici le bilan de ${c.n} sur Où trouver à Cholet pour ${nomMois} :\n` +
      `- ${recherches} recherches de produits que vous vendez (${libelle(c.k).toLowerCase()})\n- votre commerce a été affiché ${vues} fois dans les résultats\n- votre fiche a été ouverte ${fiches} fois\n` +
      `- ${appels} appels, ${itin} demandes d'itinéraire et ${sites} visites de votre site\n\nÀ bientôt,\nOù trouver à Cholet`;
    zone.innerHTML = `<div class="rapport" id="rapport">
      <p class="sources">Rapport mensuel · ${esc(nomMois)}</p>
      <h2>${esc(c.n)}</h2>
      <p><span class="grand">${recherches}</span><br>personnes ont cherché un produit que vous vendez sur Où trouver à Cholet.</p>
      <div class="chiffres-admin">
        <div class="chiffre"><b>${vues}</b><span>affichages dans les résultats</span></div>
        <div class="chiffre"><b>${fiches}</b><span>ouvertures de votre fiche</span></div>
        <div class="chiffre"><b>${contacts}</b><span>contacts (appels, itinéraires, site)</span></div>
      </div>
      <p>Détail des contacts : ${appels} appel${appels > 1 ? "s" : ""}, ${itin} itinéraire${itin > 1 ? "s" : ""}, ${sites} visite${sites > 1 ? "s" : ""} du site.</p>
      <p class="sources">Chiffres anonymes mesurés sur le site Où trouver à Cholet. Les appels comptent les clics sur le bouton « Appeler ».</p>
    </div>
    <div class="actions no-print" style="margin-top:14px">
      <button class="btn plein" type="button" id="ra-imprimer">Imprimer ou enregistrer en PDF</button>
      <button class="btn" type="button" id="ra-copier">Copier le texte pour un e-mail</button>
      <span id="ra-copie" aria-live="polite"></span>
    </div>`;
    $("#ra-imprimer").addEventListener("click", () => window.print());
    $("#ra-copier").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(texte); $("#ra-copie").textContent = "Texte copié."; } catch { $("#ra-copie").textContent = "Copie impossible : sélectionnez le texte du rapport."; }
    });
  });

  // --- Carte cadeau ---
  async function chargerCarte() {
    const { data } = await sb.from("interets_carte").select("*").order("cree_le", { ascending: false }).limit(1000);
    const rows = data || [];
    $("#cc-chiffres").innerHTML = `<div class="chiffre"><b>${rows.filter(r => r.profil === "commercant").length}</b><span>commerçants intéressés</span></div>
      <div class="chiffre"><b>${rows.filter(r => r.profil === "habitant").length}</b><span>habitants intéressés</span></div>`;
    $("#cc-liste").innerHTML = rows.map(r => `<tr><td>${r.profil === "commercant" ? "Commerçant" : "Habitant"}</td><td>${esc(r.nom)}</td><td>${esc(r.contact)}</td>
      <td>${esc(r.commerce)}${r.message ? `<br><small>${esc(r.message)}</small>` : ""}</td><td>${dateFr(r.cree_le)}</td></tr>`).join("") || `<tr><td colspan="5">Aucune inscription pour l'instant.</td></tr>`;
  }

  sb.auth.onAuthStateChange(async ev => {
    if (ev === "PASSWORD_RECOVERY") {
      const mdp = window.prompt("Choisissez un nouveau mot de passe (8 caractères minimum) :");
      if (mdp && mdp.length >= 8) {
        const { error } = await sb.auth.updateUser({ password: mdp });
        alert(error ? "Changement impossible : " + error.message : "Mot de passe modifié.");
      }
    }
    if (ev === "SIGNED_IN") ouvrirAdmin();
  });
  demarrer();
})();
