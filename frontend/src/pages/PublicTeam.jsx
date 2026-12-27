import React, { useEffect, useRef, useState } from "react";
import { useParams, NavLink } from "react-router-dom";
import axios from "axios";
import {
  ChevronLeft,
  RefreshCw,
  Swords,
  Clock,
  Trophy,
  Flag,
  CheckCircle,
  SearchX,
} from "lucide-react";
import { linkBackend } from "../constants/LinkBackend";
import { getFormatLabel } from "../utils/formatLabels";
import { getTeams, getStageLabel } from "../utils/publicTeams";

// Page publique (sans compte) de suivi d'une équipe : /public/:idTournament/equipe/:numero
const REFRESH_INTERVAL = 30000;

const PublicTeam = () => {
  const { idTournament, numero } = useParams();
  const num = Number(numero);
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  // Devient true dès qu'un premier chargement a réussi (une erreur ensuite n'efface pas l'affichage)
  const loadedRef = useRef(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(
          linkBackend + "tournaments/" + idTournament,
        );
        setData(res.data);
        setNotFound(false);
        loadedRef.current = true;
        setLastRefresh(new Date());
      } catch {
        if (!loadedRef.current) setNotFound(true);
      }
    };
    load();
    const interval = setInterval(load, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [idTournament]);

  const team = data ? getTeams(data).find((t) => t.numero === num) : null;

  // Concours ou équipe introuvable
  if (notFound || (data && !team)) {
    return (
      <Page>
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-8 shadow-xl text-center">
          <SearchX className="w-12 h-12 text-[var(--color-gray-light)] mx-auto mb-4" />
          <h1 className="text-lg font-semibold text-[var(--color-primary)] mb-2">
            Équipe introuvable
          </h1>
          <p className="text-[var(--color-gray)] mb-6">
            {notFound
              ? "Ce concours n'existe pas ou le serveur ne répond pas pour le moment."
              : `Aucune équipe n°${numero} dans ce concours.`}
          </p>
          <NavLink
            to={notFound ? "/suivre" : `/public/${idTournament}`}
            className="inline-flex items-center justify-center h-12 px-6 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white rounded-xl font-medium shadow-lg hover:from-[var(--color-primary-dark)] hover:to-[var(--color-primary)] transition-all duration-300"
          >
            {notFound ? "Rechercher un concours" : "Voir tout le concours"}
          </NavLink>
        </div>
      </Page>
    );
  }

  if (!data) {
    return (
      <Page>
        <div className="flex flex-col items-center py-16">
          <div className="w-12 h-12 rounded-full border-4 border-[var(--color-border)] border-t-[var(--color-primary)] animate-spin mb-4" />
          <p className="text-[var(--color-gray)]">
            Chargement de votre équipe…
          </p>
        </div>
      </Page>
    );
  }

  // Parties de l'équipe
  const isMine = (m) =>
    Number(m.id_playerA) === num || Number(m.id_playerB) === num;
  const teamMatches = (data.matches ?? []).filter(isMine);
  const opponentOf = (m) =>
    Number(m.id_playerA) === num
      ? {
          numero: m.id_playerB,
          pseudo: m.pseudo_B,
          myScore: m.score_A,
          oppScore: m.score_B,
        }
      : {
          numero: m.id_playerA,
          pseudo: m.pseudo_A,
          myScore: m.score_B,
          oppScore: m.score_A,
        };

  // Parties pas encore jouées : la plus proche d'abord (round croissant, puis tour de finale le plus large)
  const pending = teamMatches
    .filter((m) => !m.end || m.end === -1)
    .sort((a, b) => a.round - b.round || b.class - a.class);
  const current = pending[0];
  // Parties jouées : la plus récente d'abord
  const played = teamMatches
    .filter((m) => m.end == 1 && m.id_winner > 0)
    .sort((a, b) => b.round - a.round || a.class - b.class);

  const groupWon = Object.entries(data.vainqueurs ?? {}).find(
    ([, v]) => v && v === team.pseudo,
  );
  const wonTournament = data.res === 2 && data.vainqueur === team.pseudo;

  return (
    <Page
      tournamentName={data.name}
      idTournament={idTournament}
      lastRefresh={lastRefresh}
    >
      {/* Identité de l'équipe */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-light)] text-white text-2xl font-bold flex items-center justify-center shadow-lg">
          {team.numero}
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-semibold text-[var(--color-primary)] break-words">
            {team.pseudo}
          </h1>
          <p className="text-[var(--color-gray)]">
            Équipe n°{team.numero} · {getFormatLabel(data.style)}
          </p>
        </div>
      </div>

      {/* Situation actuelle */}
      <Situation
        data={data}
        current={current}
        opponent={current ? opponentOf(current) : null}
        groupWon={groupWon}
        wonTournament={wonTournament}
      />

      {/* Parties suivantes déjà connues (poules) */}
      {pending.length > 1 && (
        <section className="bg-white/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 shadow-xl">
          <h2 className="text-lg font-semibold text-[var(--color-primary)] mb-3">
            Parties à venir
          </h2>
          <ul className="divide-y divide-[var(--color-border)]">
            {pending.slice(1).map((m, i) => {
              const opp = opponentOf(m);
              return (
                <li
                  key={m.id ?? i}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <span className="text-sm text-[var(--color-gray)] shrink-0">
                    {getStageLabel(data.style, m)}
                  </span>
                  <span className="font-medium text-[var(--color-primary)] truncate">
                    contre {opp.numero ? opp.pseudo : "à déterminer"}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Historique des parties jouées */}
      <section className="bg-white/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-[var(--color-primary)] mb-3">
          Vos parties jouées
        </h2>
        {played.length === 0 ? (
          <p className="text-[var(--color-gray)]">
            Aucune partie jouée pour le moment.
          </p>
        ) : (
          <ul className="space-y-2">
            {played.map((m, i) => {
              const opp = opponentOf(m);
              const won = Number(m.id_winner) === num;
              return (
                <li
                  key={m.id ?? i}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[var(--color-bg-mid)]"
                >
                  <span
                    className={`shrink-0 w-20 text-center text-xs font-bold uppercase rounded-full py-1 ${won ? "bg-green-100 text-green-700" : "bg-red-50 text-red-500"}`}
                  >
                    {won ? "Gagnée" : "Perdue"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[var(--color-primary)] truncate">
                      contre {opp.pseudo}
                    </p>
                    <p className="text-xs text-[var(--color-gray)]">
                      {getStageLabel(data.style, m)}
                      {m.groupe ? ` · Groupe ${m.groupe}` : ""}
                    </p>
                  </div>
                  {opp.myScore != null && opp.oppScore != null && (
                    <span className="shrink-0 font-bold tabular-nums text-[var(--color-primary)]">
                      {opp.myScore} – {opp.oppScore}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="text-center text-sm text-[var(--color-gray)]">
        Gardez cette page dans vos favoris pour suivre votre équipe à tout
        moment.
      </p>
    </Page>
  );
};

// Carte principale : où en est l'équipe en une phrase
const Situation = ({ data, current, opponent, groupWon, wonTournament }) => {
  let icon = Clock;
  let tone = "bg-white/80 text-[var(--color-primary)]";
  let title;
  let detail = null;

  if (wonTournament) {
    icon = Trophy;
    tone =
      "bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white";
    title = "Vainqueurs du concours !";
    detail = "Bravo, félicitations à toute l'équipe.";
  } else if (data.res === 0) {
    icon = CheckCircle;
    title = "Inscription validée";
    detail = "Le concours n'a pas encore commencé, revenez ici au lancement.";
  } else if (current && current.end === -1) {
    title = "Prochaine partie";
    detail = `Contre ${opponent.numero ? opponent.pseudo : "une équipe à déterminer"}, quand le tour en cours sera terminé.`;
  } else if (current && opponent.numero) {
    icon = Swords;
    tone =
      "bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white";
    title = "À vous de jouer !";
    detail = (
      <>
        Contre <span className="font-semibold">{opponent.pseudo}</span>
        <span className="opacity-75"> (équipe n°{opponent.numero})</span>
      </>
    );
  } else if (current) {
    title = "En attente de votre adversaire";
    detail =
      "Votre prochain adversaire sera connu à la fin d'une autre partie.";
  } else if (groupWon) {
    icon = Trophy;
    tone =
      "bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white";
    title = `Vainqueurs du groupe ${groupWon[0].replace("vainqueur", "")} !`;
    detail = "Bravo, félicitations à toute l'équipe.";
  } else if (data.res === 2) {
    icon = Flag;
    title = "Le concours est terminé";
    detail = "Merci d'avoir participé !";
  } else {
    icon = Flag;
    title = "Votre parcours est terminé";
    detail = "Merci d'avoir joué ! Vous pouvez suivre la suite du concours.";
  }

  const Icon = icon;
  return (
    <section className={`rounded-2xl p-5 sm:p-6 shadow-xl ${tone}`}>
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 shrink-0 rounded-xl bg-[var(--color-gold)]/20 flex items-center justify-center">
          <Icon className="w-6 h-6 text-[var(--color-gold)]" />
        </div>
        <div className="min-w-0">
          <p className="text-2xl font-semibold">{title}</p>
          {detail && <p className="mt-1 text-lg opacity-90">{detail}</p>}
          {current && data.res !== 0 && (
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full px-3 py-1 bg-[var(--color-gold)]/20 font-medium">
                {getStageLabel(data.style, current)}
              </span>
              {current.groupe && (
                <span className="rounded-full px-3 py-1 bg-[var(--color-gold)]/20 font-medium">
                  Groupe {current.groupe}
                </span>
              )}
              {current.barrage === 1 && (
                <span className="rounded-full px-3 py-1 bg-orange-100 text-orange-600 font-medium">
                  Barrage
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

// Cadre commun : en-tête avec retour vers le concours
const Page = ({ children, tournamentName, idTournament, lastRefresh }) => (
  <div className="min-h-screen bg-gradient-to-br from-[var(--color-bg)] via-[var(--color-bg-mid)] to-[var(--color-bg-dark)]">
    <header className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] shadow-xl">
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-3">
        {idTournament ? (
          <NavLink
            to={`/public/${idTournament}`}
            className="flex items-center gap-2 min-w-0 text-white hover:opacity-80 transition-opacity"
          >
            <ChevronLeft className="w-5 h-5 shrink-0" />
            <span className="min-w-0">
              <span className="block text-xs text-white/70">
                Tout le concours
              </span>
              <span className="block font-semibold truncate">
                {tournamentName}
              </span>
            </span>
          </NavLink>
        ) : (
          <span className="font-semibold text-white">PétanqueManager</span>
        )}
        {lastRefresh && (
          <button
            onClick={() => window.location.reload()}
            className="shrink-0 flex items-center gap-2 h-10 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm transition-colors"
            title="Rafraîchir"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">
              {lastRefresh.toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </button>
        )}
      </div>
    </header>
    <main className="max-w-3xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-6">
      {children}
    </main>
  </div>
);

export default PublicTeam;
