import React, { useEffect, useRef, useState } from "react";
import { NavLink, useSearchParams } from "react-router-dom";
import axios from "axios";
import { Search, ChevronRight, Users, SearchX } from "lucide-react";
import { linkBackend } from "../constants/LinkBackend";
import { getFormatLabel, getFormatIcon } from "../utils/formatLabels";
import { PublicHeader, PublicFooter } from "../components/ui/PublicLayout";

// Page publique (sans compte) : on tape le nom d'un concours pour suivre son déroulé

const STATUS = {
  0: {
    label: "Pas encore commencé",
    className: "bg-orange-50 text-orange-600 border-orange-200",
  },
  1: {
    label: "En cours",
    className: "bg-green-50 text-green-700 border-green-200",
  },
  2: {
    label: "Terminé",
    className:
      "bg-[var(--color-bg-mid)] text-[var(--color-gray)] border-[var(--color-border)]",
  },
};

const FollowTournament = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  // Dernière réponse reçue, avec la recherche à laquelle elle correspond
  const [response, setResponse] = useState({
    q: null,
    results: [],
    error: false,
  });
  const inputRef = useRef(null);

  const q = query.trim();
  const isValid = q.length >= 2 || /^\d+$/.test(q);
  // idle : rien tapé, loading : en attente de la réponse, done : résultats reçus, error : backend injoignable
  const state = !isValid
    ? "idle"
    : response.q !== q
      ? "loading"
      : response.error
        ? "error"
        : "done";
  const results = response.results;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Recherche en direct, 300 ms après la dernière frappe
  useEffect(() => {
    // On garde la recherche dans l'URL pour que le bouton "retour" ramène aux résultats
    setSearchParams(q ? { q } : {}, { replace: true });
    if (!isValid) return;
    let cancelled = false;
    const timeout = setTimeout(async () => {
      try {
        const res = await axios.get(
          linkBackend + "tournaments/search-public/" + encodeURIComponent(q),
        );
        if (!cancelled)
          setResponse({
            q,
            results: Array.isArray(res.data) ? res.data : [],
            error: false,
          });
      } catch {
        if (!cancelled) setResponse({ q, results: [], error: true });
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [q, isValid, setSearchParams]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[var(--color-bg)] via-[var(--color-bg-mid)] to-[var(--color-bg-dark)] text-[var(--color-primary)]">
      <PublicHeader />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 md:px-8 py-10 md:py-16">
        <h1 className="text-3xl md:text-4xl font-light mb-3">
          Suivre un <span className="font-semibold">concours</span>
        </h1>
        <p className="text-lg text-[var(--color-gray)] mb-8">
          Pas besoin de compte : tapez le nom du concours pour voir les parties
          et les résultats en direct.
        </p>

        <form
          onSubmit={(e) => e.preventDefault()}
          role="search"
          className="relative mb-8"
        >
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-[var(--color-gray-light)] pointer-events-none" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nom du concours (ex : Concours du 14 juillet)"
            aria-label="Nom ou numéro du concours"
            className="w-full h-16 pl-14 pr-5 text-lg bg-white rounded-2xl border border-[var(--color-border)] shadow-lg outline-none focus:border-[var(--color-primary-light)] focus:ring-4 focus:ring-[var(--color-primary-light)]/15 transition-all"
          />
        </form>

        {state === "idle" && (
          <p className="text-center text-[var(--color-gray)]">
            Tapez au moins 2 lettres, ou le numéro du concours.
          </p>
        )}

        {state === "loading" && (
          <div
            className="flex justify-center py-8"
            aria-label="Recherche en cours"
          >
            <div className="w-10 h-10 rounded-full border-4 border-[var(--color-border)] border-t-[var(--color-primary)] animate-spin" />
          </div>
        )}

        {state === "error" && (
          <div className="bg-white/80 rounded-2xl p-6 text-center shadow-sm">
            <p className="font-medium mb-1">La recherche n'a pas abouti</p>
            <p className="text-[var(--color-gray)]">
              Le serveur met parfois quelques secondes à répondre. Réessayez
              dans un instant.
            </p>
          </div>
        )}

        {state === "done" && results.length === 0 && (
          <div className="bg-white/80 rounded-2xl p-8 text-center shadow-sm">
            <SearchX className="w-10 h-10 text-[var(--color-gray-light)] mx-auto mb-3" />
            <p className="font-medium mb-1">Aucun concours trouvé</p>
            <p className="text-[var(--color-gray)]">
              Vérifiez l'orthographe, ou demandez le nom exact à l'organisateur.
            </p>
          </div>
        )}

        {state === "done" && results.length > 0 && (
          <ul className="space-y-3">
            {results.map((t) => {
              const Icon = getFormatIcon(t.style);
              const status = STATUS[t.start] ?? STATUS[0];
              return (
                <li key={t.id}>
                  <NavLink
                    to={`/public/${t.id}`}
                    className="flex items-center gap-4 bg-white rounded-2xl p-5 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 group"
                  >
                    <div className="w-12 h-12 shrink-0 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-xl flex items-center justify-center shadow-md">
                      <Icon className="w-6 h-6 text-[var(--color-gold)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-lg font-semibold truncate">{t.name}</p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-1 text-sm text-[var(--color-gray)]">
                        <span
                          className={`border rounded-full px-2.5 py-0.5 text-xs font-medium ${status.className}`}
                        >
                          {status.label}
                        </span>
                        <span>{getFormatLabel(t.style)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {t.nb_joueurs} équipe{t.nb_joueurs > 1 ? "s" : ""}
                        </span>
                        <span className="text-[var(--color-gray-light)]">
                          n°{t.id}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-6 h-6 shrink-0 text-[var(--color-gray-light)] group-hover:text-[var(--color-primary)] group-hover:translate-x-1 transition-all" />
                  </NavLink>
                </li>
              );
            })}
          </ul>
        )}
      </main>

      <PublicFooter />
    </div>
  );
};

export default FollowTournament;
