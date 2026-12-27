import React, { useEffect, useState, useRef } from "react";
import { useParams, NavLink } from "react-router-dom";
import axios from "axios";
import { linkBackend } from "../constants/LinkBackend";
import { getFormatLabel } from "../utils/formatLabels";
import createPaires from "../utils/CreatePaires";
import {
  Trophy,
  RefreshCw,
  Maximize2,
  Share2,
  SearchX,
  Search,
} from "lucide-react";
import ShareModal from "../components/ui/ShareModal";
import TeamSearch from "../components/publicComponents/TeamSearch";
import { getTeams } from "../utils/publicTeams";

const REFRESH_INTERVAL = 30000;
// Ordre d'affichage des groupes de la cascade
const GROUP_ORDER = ["A", "B", "B2", "C"];

const PublicTournament = () => {
  const { idTournament } = useParams();
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  // "live" : seulement les parties en cours (affichage télé), "all" : tout le déroulé avec les résultats
  const [view, setView] = useState("live");
  // Groupe affiché ("" = tous les groupes)
  const [groupFilter, setGroupFilter] = useState("");
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [shareModal, setShareModal] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const containerRef = useRef(null);
  // Devient true dès qu'un premier chargement a réussi (une erreur ensuite n'efface pas l'affichage)
  const loadedRef = useRef(false);

  const load = async () => {
    try {
      const res = await axios.get(linkBackend + "tournaments/" + idTournament);
      // On garde toutes les parties qui ont au moins une équipe, le filtre se fait à l'affichage
      const matches = res.data.matches
        ? res.data.matches.filter((m) => m.id_playerA)
        : [];
      setData({ ...res.data, matches });
      setNotFound(false);
      loadedRef.current = true;
      setLastRefresh(new Date());
    } catch {
      // Concours inexistant (ou serveur injoignable) au premier chargement
      if (!loadedRef.current) setNotFound(true);
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [idTournament]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  if (!data && notFound) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--color-bg)] via-[var(--color-bg-mid)] to-[var(--color-bg-dark)] flex items-center justify-center p-4">
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-8 shadow-2xl text-center max-w-sm w-full">
          <SearchX className="w-12 h-12 text-[var(--color-gray-light)] mx-auto mb-4" />
          <h1 className="text-lg font-semibold text-[var(--color-primary)] mb-2">
            Concours introuvable
          </h1>
          <p className="text-[var(--color-gray)] mb-6">
            Ce concours n'existe pas ou le serveur ne répond pas pour le moment.
          </p>
          <NavLink
            to="/suivre"
            className="block w-full h-12 leading-[3rem] bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white rounded-xl font-medium shadow-lg hover:from-[var(--color-primary-dark)] hover:to-[var(--color-primary)] transition-all duration-300"
          >
            Rechercher un concours
          </NavLink>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--color-bg)] via-[var(--color-bg-mid)] to-[var(--color-bg-dark)] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-[var(--color-border)] border-t-[var(--color-primary)] animate-spin mx-auto mb-4" />
          <p className="text-[var(--color-gray)]">Chargement du concours…</p>
        </div>
      </div>
    );
  }

  const formatTour = (t) => {
    if (t === 1) return "Finale";
    if (t === 0.5) return "Finale B vs B2";
    return `1/${t} de finale`;
  };

  // Parties pas encore terminées (end = 0 ou -1) : ce qui se joue en ce moment
  const liveMatches = (data.matches ?? []).filter(
    (m) => !m.end || m.end === -1,
  );

  // Groupes du concours (cascade : A, B, B2, C), y compris ceux déjà terminés
  const groupKey = (m) => m.groupe ?? "";
  const groupRank = (g) => {
    const i = GROUP_ORDER.indexOf(g);
    return i === -1 ? GROUP_ORDER.length : i;
  };
  const allGroups = [...new Set((data.matches ?? []).map(groupKey))].sort(
    (a, b) => groupRank(a) - groupRank(b),
  );
  // Un seul groupe (élimination directe, poules) : pas besoin d'en-tête de groupe
  const multiGroups = allGroups.length > 1;
  const visibleGroups =
    multiGroups && allGroups.includes(groupFilter) ? [groupFilter] : allGroups;

  const roundLabel = (r) =>
    r === 4
      ? "Phase finale"
      : data.style === "classement"
        ? `Poules — Tour ${r}`
        : `Round ${r}`;

  // Parties d'un ensemble, découpées par round (le plus récent en premier)
  // nested : true quand les rounds sont affichés à l'intérieur de la carte d'un groupe
  const renderRounds = (matches, nested) => {
    const { rounds, tours } = createPaires(matches);
    return [...rounds]
      .sort((a, b) => b - a)
      .map((r) => {
        // Dans un round : les parties en cours d'abord, puis les résultats
        const matchesForRound = matches
          .filter((m) => m.round === r)
          .sort((a, b) => (a.id_winner > 0) - (b.id_winner > 0));
        if (matchesForRound.length === 0) return null;
        const Title = nested ? "h3" : "h2";
        return (
          <div
            key={r}
            className={
              nested
                ? "pt-4 first:pt-0 border-t first:border-t-0 border-[var(--color-border)]"
                : "bg-white/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 shadow-xl"
            }
          >
            <Title
              className={
                nested
                  ? "text-sm font-semibold uppercase tracking-wide text-[var(--color-gray)] mb-3"
                  : "text-lg font-semibold text-[var(--color-primary)] mb-4"
              }
            >
              {roundLabel(r)}
            </Title>
            {/* Phase finale (r = 4) : groupée par tour */}
            {r === 4 ? (
              <div className="space-y-4">
                {[...tours]
                  .sort((a, b) => a - b)
                  .map((t) => {
                    const matchesForTour = matchesForRound.filter(
                      (m) => m.class === t,
                    );
                    if (matchesForTour.length === 0) return null;
                    return (
                      <div key={t}>
                        <p className="text-sm font-medium text-[var(--color-gray)] mb-2">
                          {formatTour(t)}
                        </p>
                        <div className="grid sm:grid-cols-2 gap-3">
                          {matchesForTour.map((m, i) => (
                            <MatchCard key={m.id ?? i} match={m} />
                          ))}
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {matchesForRound.map((m, i) => (
                  <MatchCard key={m.id ?? i} match={m} />
                ))}
              </div>
            )}
          </div>
        );
      });
  };

  // Une carte par groupe, avec ses rounds à l'intérieur
  const renderGroups = (matches) => {
    const blocks = visibleGroups.map((g) => {
      const groupMatches = matches.filter((m) => groupKey(m) === g);
      const winner = g ? data.vainqueurs?.[`vainqueur${g}`] : null;

      if (!multiGroups) {
        if (groupMatches.length === 0) return null;
        return (
          <div key={g || "unique"} className="space-y-6">
            {renderRounds(groupMatches, false)}
          </div>
        );
      }

      if (groupMatches.length === 0 && !winner) return null;
      // Round le plus avancé du groupe (toutes parties confondues)
      const currentRound = Math.max(
        ...(data.matches ?? [])
          .filter((m) => groupKey(m) === g)
          .map((m) => m.round),
      );
      const status =
        winner || data.res === 2
          ? "Groupe terminé"
          : `${roundLabel(currentRound)} en cours`;

      return (
        <section
          key={g}
          className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl overflow-hidden"
        >
          <header className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-[var(--color-border)] bg-white/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 shrink-0 rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-light)] text-white text-lg font-bold flex items-center justify-center shadow-md">
                {g}
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-[var(--color-primary)]">
                  Groupe {g}
                </h2>
                <p className="text-sm text-[var(--color-gray)]">{status}</p>
              </div>
            </div>
            {winner && (
              <div className="flex items-center gap-2 min-w-0 bg-[var(--color-gold)]/15 text-[var(--color-gold-dark)] rounded-full px-3 py-1.5 text-sm font-semibold">
                <Trophy className="w-4 h-4 shrink-0" />
                <span className="truncate">Vainqueur : {winner}</span>
              </div>
            )}
          </header>
          <div className="p-4 sm:p-6 space-y-4">
            {groupMatches.length > 0 ? (
              renderRounds(groupMatches, true)
            ) : (
              <p className="text-center text-[var(--color-gray)]">
                Toutes les parties de ce groupe sont jouées.
              </p>
            )}
          </div>
        </section>
      );
    });

    if (blocks.every((b) => b === null)) {
      return (
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-8 shadow-xl text-center text-[var(--color-gray)]">
          Aucune partie en cours pour le moment, les prochaines arrivent
          bientôt.
        </div>
      );
    }
    return blocks;
  };

  // Filtre par groupe (uniquement s'il y a plusieurs groupes)
  const groupFilterBar = multiGroups && (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="Filtrer par groupe"
    >
      {["", ...allGroups].map((g) => {
        const active =
          groupFilter === g || (!g && !allGroups.includes(groupFilter));
        return (
          <button
            key={g || "tous"}
            onClick={() => setGroupFilter(g)}
            aria-pressed={active}
            className={`h-10 px-4 rounded-full text-sm font-medium border transition-all duration-300 ${active ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white shadow-sm" : "bg-white/70 border-[var(--color-border)] text-[var(--color-primary)] hover:bg-white"}`}
          >
            {g ? `Groupe ${g}` : "Tous les groupes"}
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-gradient-to-br from-[var(--color-bg)] via-[var(--color-bg-mid)] to-[var(--color-bg-dark)]"
    >
      {shareModal && (
        <ShareModal
          tournament={{ id: idTournament, name: data.name }}
          onClose={() => setShareModal(false)}
        />
      )}

      {/* Header */}
      <div className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] px-6 py-5 shadow-xl">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 shrink-0 bg-[var(--color-gold)]/20 rounded-xl hidden sm:flex items-center justify-center">
              <Trophy className="w-7 h-7 text-[var(--color-gold)]" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-semibold text-white truncate">
                {data.name || `Concours #${idTournament}`}
              </h1>
              <p className="text-white/70 text-sm">
                {getFormatLabel(data.style)}
                {data.res === 0 && " · En attente de démarrage"}
                {data.res === 1 && " · En cours"}
                {data.res === 2 && " · Terminé"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-white/50 text-xs hidden sm:block">
              Mis à jour à{" "}
              {lastRefresh.toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            <button
              onClick={load}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="Rafraîchir"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShareModal(true)}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="Partager"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={toggleFullscreen}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="Plein écran"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-4 md:p-8">
        {/* Recherche d'une équipe pour suivre uniquement ses parties */}
        <div className="mb-6">
          <TeamSearch teams={getTeams(data)} idTournament={idTournament} />
        </div>
        {/* Concours pas encore commencé */}
        {data.res === 0 && (
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-8 shadow-xl text-center">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-8 h-8 text-orange-400" />
            </div>
            <h2 className="text-xl font-semibold text-[var(--color-primary)] mb-2">
              Le concours n'a pas encore démarré
            </h2>
            <p className="text-[var(--color-gray)]">
              {data.results?.filter((p) => p.valider === 1).length ?? 0}{" "}
              équipe(s) inscrite(s)
            </p>
          </div>
        )}

        {/* Concours terminé : vainqueur puis tout le déroulé */}
        {data.res === 2 && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-2xl p-10 shadow-xl text-center text-white">
              <div className="w-20 h-20 bg-[var(--color-gold)]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-12 h-12 text-[var(--color-gold)]" />
              </div>
              <p className="text-[var(--color-gold)] text-sm font-medium mb-2">
                Vainqueur du concours
              </p>
              <h2 className="text-4xl font-bold">{data.vainqueur}</h2>
            </div>
            {groupFilterBar}
            {renderGroups(data.matches)}
          </div>
        )}

        {/* Concours en cours */}
        {data.res === 1 && (
          <div className="space-y-6">
            {/* Choix de la vue : parties en cours ou tout le déroulé */}
            <div
              className="flex rounded-xl bg-white/70 p-1 shadow-sm max-w-md"
              role="tablist"
            >
              {[
                { key: "live", label: "En ce moment" },
                { key: "all", label: "Tout le déroulé" },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  role="tab"
                  aria-selected={view === key}
                  onClick={() => setView(key)}
                  className={`flex-1 py-2.5 rounded-lg font-medium transition-all duration-300 ${view === key ? "bg-[var(--color-primary)] text-white shadow-sm" : "text-[var(--color-gray)] hover:text-[var(--color-primary)]"}`}
                >
                  {label}
                </button>
              ))}
            </div>

            {groupFilterBar}
            {renderGroups(view === "live" ? liveMatches : data.matches)}
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center space-y-2">
          <NavLink
            to="/suivre"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-primary)] hover:underline"
          >
            <Search className="w-4 h-4" />
            Rechercher un autre concours
          </NavLink>
          <p className="text-xs text-[var(--color-gray-light)]">
            <NavLink
              to="/"
              className="hover:text-[var(--color-primary)] transition-colors"
            >
              PétanqueManager
            </NavLink>
            {" · "}Rafraîchissement automatique toutes les 30 secondes
          </p>
        </div>
      </div>
    </div>
  );
};

const MatchCard = ({ match }) => {
  const hasResult = match.id_winner > 0;
  const aWon = hasResult && match.id_winner === match.id_playerA;
  const bWon = hasResult && match.id_winner === match.id_playerB;

  return (
    <div
      className={`min-w-0 rounded-xl border p-3 ${hasResult ? "border-[var(--color-border)] bg-[var(--color-bg-mid)]" : "border-[var(--color-gold)]/30 bg-[var(--color-gold)]/5"}`}
    >
      {match.barrage === 1 && (
        <span className="text-xs text-orange-500 font-medium mb-2 block">
          Barrage
        </span>
      )}
      <div className="flex items-center gap-2">
        {/* Équipe A */}
        <div
          className={`flex-1 min-w-0 text-center py-2 px-2 sm:px-3 rounded-lg ${aWon ? "bg-[var(--color-primary)] text-white" : "bg-white text-[var(--color-primary)]"}`}
        >
          <p
            className={`font-semibold text-sm truncate ${aWon ? "text-white" : ""}`}
          >
            {match.pseudo_A}
          </p>
          {hasResult && (
            <p
              className={`text-xs font-bold ${aWon ? "text-[var(--color-gold)]" : "opacity-60"}`}
            >
              {match.score_A ?? "—"}
            </p>
          )}
        </div>

        <span className="text-xs font-bold text-[var(--color-gray-light)] flex-shrink-0">
          VS
        </span>

        {/* Équipe B */}
        <div
          className={`flex-1 min-w-0 text-center py-2 px-2 sm:px-3 rounded-lg ${bWon ? "bg-[var(--color-primary)] text-white" : "bg-white text-[var(--color-primary)]"}`}
        >
          <p
            className={`font-semibold text-sm truncate ${bWon ? "text-white" : ""}`}
          >
            {match.id_playerB ? match.pseudo_B : "À déterminer"}
          </p>
          {hasResult && (
            <p
              className={`text-xs font-bold ${bWon ? "text-[var(--color-gold)]" : "opacity-60"}`}
            >
              {match.score_B ?? "—"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicTournament;
