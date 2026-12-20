/* Moteur de recherche : "je recherche ..." -> types de commerces -> commerces de Cholet. */
(function () {
  const MOTS_VIDES = new Set(("je j recherche cherche chercher rechercher trouver trouve acheter achete veux voudrais besoin il faut " +
    "un une des du de d le la les l au aux a en pour avec sans sur dans mon ma mes ton ta tes son sa ses " +
    "quelque chose truc ou qui vend vendent cholet magasin magasins boutique boutiques ou est quel quelle " +
    "pas cher moins").split(/\s+/));

  const MAX_TYPES = 4;

  function normaliser(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/['’`\-_/.,;:!?()"«»]/g, " ").replace(/\s+/g, " ").trim();
  }

  function racine(m) {
    if (m.length > 4 && m.endsWith("eaux")) return m.slice(0, -1);
    if (m.length > 4 && m.endsWith("aux")) return m.slice(0, -3) + "al";
    if (m.length > 3 && (m.endsWith("s") || m.endsWith("x"))) return m.slice(0, -1);
    return m;
  }

  function mots(s) {
    const tous = normaliser(s).split(" ").filter(Boolean);
    const utiles = tous.filter(m => !MOTS_VIDES.has(m));
    return (utiles.length ? utiles : tous).map(racine);
  }

  function distance(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }

  function motProche(m, cible) {
    if (m === cible) return 1;
    const court = Math.min(m.length, cible.length), long = Math.max(m.length, cible.length);
    if (court >= 5 && court / long >= 0.75 && cible.startsWith(m)) return 0.85; // le mot tapé est le début du terme (« croq » → « croquettes »), pas l'inverse
    const tol = cible.length >= 8 ? 2 : cible.length >= 5 ? 1 : 0;
    // une faute de frappe garde en général la première lettre (évite « tapisserie » → « pâtisserie »)
    if (tol && m[0] === cible[0] && distance(m, cible) <= tol) return 0.75;
    return 0;
  }

  // Construction de l'index du lexique
  const ENTREES = [];
  for (const ligne of window.LEXIQUE.split("\n")) {
    const i = ligne.indexOf(":");
    if (i < 0) continue;
    const famille = ligne.slice(0, i).trim();
    if (!window.FAMILLES[famille]) continue;
    for (const terme of ligne.slice(i + 1).split(",")) {
      const t = terme.trim();
      if (!t) continue;
      ENTREES.push({ famille, terme: t, mots: mots(t) });
    }
  }
  // Les libellés de types de commerces sont aussi des termes (ex. "fleuriste")
  for (const [cle, [libelle]] of Object.entries(window.TYPES)) {
    for (const morceau of libelle.split("/")) {
      ENTREES.push({ type: cle, terme: morceau.trim(), mots: mots(morceau) });
    }
  }

  function scoreEntree(qMots, e) {
    if (!e.mots.length) return 0;
    let total = 0, trouves = 0;
    for (const em of e.mots) {
      let best = 0;
      for (const qm of qMots) best = Math.max(best, motProche(qm, em));
      if (best) trouves++;
      total += best;
    }
    if (!trouves) return 0;
    const couverture = trouves / e.mots.length;          // part du terme retrouvée dans la recherche
    const precision = Math.min(1, trouves / qMots.length); // part de la recherche expliquée par le terme
    if (couverture < 0.5) return 0;
    let s = (total / e.mots.length) * (0.6 + 0.4 * precision);
    if (couverture === 1) s += 0.15 * e.mots.length;      // bonus aux expressions complètes et longues
    return s;
  }

  function rechercher(requete, commerces) {
    const qMots = mots(requete);
    const resultat = { requete, compris: [], types: [], commerces: [], parNom: [], generaliste: false };
    if (!qMots.length) return resultat;

    // 1. Termes du lexique
    const scores = ENTREES.map(e => ({ e, s: scoreEntree(qMots, e) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
    const meilleur = scores.length ? scores[0].s : 0;
    const retenus = scores.filter(x => x.s >= meilleur * 0.8).slice(0, 6);
    const poidsType = {};
    const pourquoi = {};
    for (const { e, s } of retenus) {
      const liste = e.type ? [e.type] : window.FAMILLES[e.famille];
      liste.forEach((t, rang) => {
        const p = s * (1 - rang * 0.12);
        if (!poidsType[t] || p > poidsType[t]) { poidsType[t] = p; pourquoi[t] = e.terme; }
      });
      if (!resultat.compris.includes(e.terme)) resultat.compris.push(e.terme);
    }

    // 2. Nom ou enseigne du commerce
    const qNorm = normaliser(requete);
    for (const c of commerces) {
      const nom = normaliser(c.n), marque = normaliser(c.b || "");
      const ok = (qNorm.length >= 3 && (nom.includes(qNorm) || (marque && marque.includes(qNorm)))) ||
        (qMots.length && qMots.every(m => m.length >= 3 && mots(c.n + " " + (c.b || "")).some(nm => motProche(m, nm) >= 0.85)));
      if (ok) resultat.parNom.push(c);
    }

    // 3. Aucun terme reconnu : on propose les généralistes
    if (!Object.keys(poidsType).length && !resultat.parNom.length) {
      resultat.generaliste = true;
      ["shop=variety_store", "shop=supermarket", "shop=general", "shop=doityourself", "shop=mall"].forEach((t, i) => (poidsType[t] = 1 - i * 0.1));
    }

    // On ne garde que les types de commerces présents à Cholet, les plus pertinents, 4 au maximum
    const presents = new Set(commerces.map(c => c.k));
    const tries = Object.entries(poidsType).filter(([cle]) => presents.has(cle)).sort((a, b) => b[1] - a[1]);
    const meilleurPoids = tries.length ? tries[0][1] : 0;
    resultat.types = tries.filter(([, poids]) => poids >= meilleurPoids * 0.7).slice(0, MAX_TYPES)
      .map(([cle, poids]) => ({ cle, poids, libelle: (window.TYPES[cle] || [cle])[0], pourquoi: pourquoi[cle] }));

    const ordre = new Map(resultat.types.map((t, i) => [t.cle, i]));
    const dejaParNom = new Set(resultat.parNom.map(c => c.id));
    resultat.commerces = commerces.filter(c => ordre.has(c.k) && !dejaParNom.has(c.id));
    return resultat;
  }

  window.Recherche = { rechercher, normaliser };
})();
