import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { Search, ChevronRight } from "lucide-react";
import { normalize } from "../../utils/publicTeams";

// Barre "Trouver mon équipe" de la page publique d'un concours : on tape le nom (ou le numéro)
// et chaque équipe trouvée mène à sa page de suivi /public/:idTournament/equipe/:numero
const MAX_RESULTS = 8;

const TeamSearch = ({ teams, idTournament }) => {
  const [query, setQuery] = useState("");
  const q = normalize(query);

  const results = q
    ? teams
        .filter(
          (t) => normalize(t.pseudo).includes(q) || String(t.numero) === q,
        )
        .slice(0, MAX_RESULTS)
    : [];

  if (teams.length === 0) return null;

  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-4 sm:p-5 shadow-xl">
      <label
        htmlFor="team-search"
        className="block text-lg font-semibold text-[var(--color-primary)] mb-1"
      >
        Trouver mon équipe
      </label>
      <p className="text-sm text-[var(--color-gray)] mb-3">
        Tapez le nom de votre équipe pour suivre uniquement vos parties.
      </p>
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-gray-light)] pointer-events-none" />
        <input
          id="team-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nom de l'équipe ou numéro"
          autoComplete="off"
          className="w-full h-14 pl-12 pr-4 text-lg bg-white rounded-xl border border-[var(--color-border)] outline-none focus:border-[var(--color-primary-light)] focus:ring-4 focus:ring-[var(--color-primary-light)]/15 transition-all"
        />
      </div>

      {q && results.length === 0 && (
        <p className="mt-3 text-center text-[var(--color-gray)]">
          Aucune équipe trouvée pour « {query.trim()} »
        </p>
      )}

      {results.length > 0 && (
        <ul className="mt-3 space-y-2">
          {results.map((t) => (
            <li key={t.numero}>
              <NavLink
                to={`/public/${idTournament}/equipe/${t.numero}`}
                className="flex items-center gap-3 p-3 rounded-xl border border-[var(--color-border)] bg-white hover:border-[var(--color-primary-light)] hover:shadow-md transition-all duration-300 group"
              >
                <span className="w-10 h-10 shrink-0 rounded-lg bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-light)] text-white font-bold flex items-center justify-center">
                  {t.numero}
                </span>
                <span className="flex-1 min-w-0 font-semibold text-[var(--color-primary)] truncate">
                  {t.pseudo}
                </span>
                <span className="shrink-0 inline-flex items-center gap-1 text-sm font-medium text-[var(--color-primary-light)]">
                  <span className="hidden sm:inline">Suivre cette équipe</span>
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TeamSearch;
