// Outils pour le suivi public par équipe (sans compte)

// Liste des équipes d'un concours { numero, pseudo }, triée par numéro.
// Avant le début : équipes acceptées ; ensuite : équipes présentes dans les parties.
export const getTeams = (data) => {
  const teams = new Map();
  if (!data) return [];
  if (data.res === 0) {
    (data.results ?? [])
      .filter((p) => p.valider == 1 && p.numero)
      .forEach((p) => teams.set(Number(p.numero), p.pseudo));
  } else {
    (data.matches ?? []).forEach((m) => {
      if (m.id_playerA) teams.set(Number(m.id_playerA), m.pseudo_A);
      if (m.id_playerB) teams.set(Number(m.id_playerB), m.pseudo_B);
    });
  }
  return [...teams]
    .map(([numero, pseudo]) => ({ numero, pseudo }))
    .sort((a, b) => a.numero - b.numero);
};

// Texte sans accents ni majuscules, pour une recherche tolérante
export const normalize = (text) =>
  String(text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// Libellé lisible de l'étape d'une partie (round, tour de phase finale) selon le format
export const getStageLabel = (style, match) => {
  const round = Number(match.round);
  const tour = Number(match.class);
  if (style === "arbre") {
    if (tour === 1) return "Finale";
    return tour ? `1/${tour} de finale` : "";
  }
  if (round === 4) {
    if (tour === 1) return "Finale du groupe";
    if (tour === 0.5) return "Finale B / B2";
    return tour ? `1/${tour} de finale` : "Phase finale";
  }
  return style === "classement" ? `Poules — Tour ${round}` : `Round ${round}`;
};
