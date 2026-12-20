/* Affiche « Ouvert / Fermé » en direct sur les pages statiques */
document.querySelectorAll(".etat-live[data-oh]").forEach(el => {
  const s = window.Horaires.statut(el.dataset.oh);
  if (!s.etat) return;
  el.textContent = s.texte;
  el.className = "etat " + (s.etat === "ouvert" && s.texte.startsWith("Ferme bientôt") ? "bientot" : s.etat);
});
