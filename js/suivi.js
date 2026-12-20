/* Envoi anonyme des recherches et des clics à la base, et lecture des bons plans.
   Aucune donnée personnelle : ni adresse IP stockée, ni compte, ni cookie. */
window.Suivi = (function () {
  const cfg = window.CONFIG || {};
  const actif = !!(cfg.supabaseUrl && cfg.supabaseCle);
  const entetes = { apikey: cfg.supabaseCle, "Content-Type": "application/json", Prefer: "return=minimal" };

  function envoyer(table, lignes) {
    if (!actif || !lignes || (Array.isArray(lignes) && !lignes.length)) return Promise.resolve(false);
    return fetch(cfg.supabaseUrl + "/rest/v1/" + table, { method: "POST", headers: entetes, body: JSON.stringify(lignes), keepalive: true })
      .then(r => r.ok).catch(() => false);
  }

  let derniere = "";
  function recherche(q, res, nb) {
    const cle = (q || "").trim().toLowerCase().slice(0, 120);
    if (!cle || cle === derniere) return;
    derniere = cle;
    envoyer("recherches", { q: cle, nb_resultats: nb, generaliste: !!res.generaliste, types: (res.types || []).slice(0, 12).map(t => t.cle) });
  }

  const dejaVus = new Set();
  function vues(ids) {
    const nouveaux = ids.filter(id => !dejaVus.has(id));
    nouveaux.forEach(id => dejaVus.add(id));
    envoyer("evenements", nouveaux.map(id => ({ commerce_id: id, type: "vue" })));
  }
  function evenement(id, type) { envoyer("evenements", { commerce_id: id, type }); }

  let plans = null;
  function bonsPlans() {
    if (!actif) return Promise.resolve([]);
    if (!plans) plans = fetch(cfg.supabaseUrl + "/rest/v1/bons_plans?select=id,commerce_id,titre,texte,debut,fin&order=fin.asc", { headers: { apikey: cfg.supabaseCle } })
      .then(r => (r.ok ? r.json() : [])).catch(() => []);
    return plans;
  }

  function inscriptionCarte(donnees) { return envoyer("interets_carte", donnees); }

  return { recherche, vues, evenement, bonsPlans, inscriptionCarte, actif };
})();
