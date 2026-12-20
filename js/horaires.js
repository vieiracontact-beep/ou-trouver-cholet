/* Lecture simple des horaires au format OpenStreetMap (ex. "Mo-Fr 09:00-12:00,14:00-19:00; Sa 09:00-18:00").
   Couvre les cas courants ; sinon on affiche le texte traduit, sans statut « ouvert/fermé ». */
(function () {
  const JOURS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const NOMS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  const COURTS = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];

  function joursDe(spec) {
    const set = new Set();
    for (const part of spec.split(",")) {
      const m = part.trim().match(/^(Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*-\s*(Mo|Tu|We|Th|Fr|Sa|Su))?$/);
      if (!m) return null;
      const a = JOURS.indexOf(m[1]);
      const b = m[2] ? JOURS.indexOf(m[2]) : a;
      for (let i = a; ; i = (i + 1) % 7) { set.add(i); if (i === b) break; }
    }
    return set;
  }

  function plages(spec) {
    const out = [];
    for (const p of spec.split(",")) {
      const m = p.trim().match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\+?$/);
      if (!m) return null;
      let fin = +m[3] * 60 + +m[4];
      const debut = +m[1] * 60 + +m[2];
      if (fin <= debut) fin += 24 * 60;
      out.push([debut, fin]);
    }
    return out;
  }

  // Retourne un tableau de 7 jours (lundi=0), chaque jour = liste de [début, fin] en minutes, ou null si illisible.
  function analyser(oh) {
    if (!oh) return null;
    const txt = oh.trim();
    if (txt === "24/7") return Array.from({ length: 7 }, () => [[0, 1440]]);
    const semaine = Array.from({ length: 7 }, () => []);
    let lu = false;
    // Règles séparées par « ; » (remplacent) ou par « , » avant un nouveau jour (s'ajoutent).
    const regles = [];
    for (const r of txt.split(";")) r.split(/(?<=\d),\s*(?=(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*-\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))?\s+\d)/)
      .forEach((x, i) => regles.push([x, i > 0]));
    for (let [regle, ajout] of regles) {
      regle = regle.trim();
      if (!regle) continue;
      if (/^PH\b/.test(regle) || /^SH\b/.test(regle)) continue; // jours fériés / vacances : ignorés
      if (/^\d{4}\b/.test(regle) || /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/.test(regle)) continue; // exceptions datées : ignorées
      regle = regle.replace(/,\s*PH\b/g, "");
      const m = regle.match(/^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*-\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))?\s*,?\s*)+)\s+(.+)$/);
      let jours, heures;
      if (m) { jours = joursDe(m[1].replace(/,\s*$/, "")); heures = m[2].trim(); }
      else if (/^\d/.test(regle)) { jours = new Set([0, 1, 2, 3, 4, 5, 6]); heures = regle; }
      else return null;
      if (!jours) return null;
      if (/^(off|closed)$/i.test(heures)) { jours.forEach(j => (semaine[j] = [])); lu = true; continue; }
      const p = plages(heures);
      if (!p) return null;
      jours.forEach(j => (semaine[j] = ajout ? semaine[j].concat(p).sort((a, b) => a[0] - b[0]) : p));
      lu = true;
    }
    return lu ? semaine : null;
  }

  function hhmm(min) {
    min = min % 1440;
    const h = Math.floor(min / 60), m = min % 60;
    return h + "h" + (m ? String(m).padStart(2, "0") : "");
  }

  function jourIndex(d) { return (d.getDay() + 6) % 7; }

  // { etat: "ouvert"|"ferme"|null, texte }
  function statut(oh, maintenant = new Date()) {
    const s = analyser(oh);
    if (!s) return { etat: null, texte: "" };
    const j = jourIndex(maintenant);
    const min = maintenant.getHours() * 60 + maintenant.getMinutes();
    // Plage de la veille qui déborde après minuit
    const veille = s[(j + 6) % 7].find(([a, b]) => b > 1440 && min < b - 1440);
    if (veille) return { etat: "ouvert", texte: "Ouvert · ferme à " + hhmm(veille[1]) };
    const enCours = s[j].find(([a, b]) => min >= a && min < b);
    if (enCours) {
      const reste = enCours[1] - min;
      return { etat: "ouvert", texte: reste <= 45 ? "Ferme bientôt · " + hhmm(enCours[1]) : "Ouvert · ferme à " + hhmm(enCours[1]) };
    }
    const prochaineAujourdhui = s[j].find(([a]) => a > min);
    if (prochaineAujourdhui) return { etat: "ferme", texte: "Fermé · ouvre à " + hhmm(prochaineAujourdhui[0]) };
    for (let k = 1; k <= 7; k++) {
      const jj = (j + k) % 7;
      if (s[jj].length) {
        const quand = k === 1 ? "demain" : COURTS[jj];
        return { etat: "ferme", texte: "Fermé · ouvre " + quand + " à " + hhmm(s[jj][0][0]) };
      }
    }
    return { etat: "ferme", texte: "Fermé" };
  }

  // Tableau lisible des horaires de la semaine
  function semaineLisible(oh) {
    const s = analyser(oh);
    if (!s) return null;
    return s.map((pl, i) => ({ jour: NOMS[i], heures: pl.length ? pl.map(([a, b]) => hhmm(a) + " – " + hhmm(b)).join(", ") : "Fermé" }));
  }

  function traduireBrut(oh) {
    return oh
      .replace(/\bMo\b/g, "lun.").replace(/\bTu\b/g, "mar.").replace(/\bWe\b/g, "mer.").replace(/\bTh\b/g, "jeu.")
      .replace(/\bFr\b/g, "ven.").replace(/\bSa\b/g, "sam.").replace(/\bSu\b/g, "dim.")
      .replace(/\bPH\b/g, "jours fériés").replace(/\boff\b/g, "fermé").replace(/;/g, " ·");
  }

  window.Horaires = { statut, semaineLisible, traduireBrut, jourIndex };
})();
