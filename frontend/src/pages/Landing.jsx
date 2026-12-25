import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Trophy,
  LogIn,
  ArrowRight,
  Shuffle,
  QrCode,
  Tv,
  FileText,
  Smartphone,
  UserPlus,
  ChevronDown,
  Users,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { FORMAT_ICONS } from "../utils/formatLabels";

// Page de présentation affichée sur "/" quand on n'est pas connecté

const FORMATS = [
  {
    style: "arbre",
    title: "Élimination directe",
    text: "Le grand classique : l'équipe qui perd est éliminée, celle qui gagne continue jusqu'à la finale.",
  },
  {
    style: "cascade",
    title: "Cascade",
    text: "Personne ne rentre chez soi après une partie : les perdants sont repêchés dans d'autres concours (A, B, C…).",
  },
  {
    style: "classement",
    title: "Poules + Finale",
    text: "Chaque équipe joue 3 parties, puis les meilleures se retrouvent dans un tableau final.",
  },
];

const FEATURES = [
  {
    icon: Shuffle,
    title: "Tirage au sort automatique",
    text: "Fini les papiers dans le chapeau : les parties sont tirées en un clic, sans erreur.",
  },
  {
    icon: QrCode,
    title: "Inscription par QR code",
    text: "Affichez le QR code à la buvette, les joueurs le scannent et rejoignent le concours.",
  },
  {
    icon: Tv,
    title: "Affichage sur grand écran",
    text: "Branchez une télé : le tableau se met à jour tout seul, tout le monde suit les résultats.",
  },
  {
    icon: FileText,
    title: "Export PDF",
    text: "Imprimez les résultats ou gardez une trace de chaque concours en un clic.",
  },
  {
    icon: UserPlus,
    title: "Inscriptions sur place",
    text: "Une équipe arrive sans téléphone ? Vous l'inscrivez vous-même en tapant son nom.",
  },
  {
    icon: Smartphone,
    title: "Rien à installer",
    text: "Ça marche dans le navigateur, sur ordinateur, tablette ou téléphone.",
  },
];

const STEPS = [
  {
    icon: Trophy,
    title: "Je crée mon concours",
    text: "Un nom, un format, et c'est prêt.",
  },
  {
    icon: Users,
    title: "J'inscris les équipes",
    text: "Par QR code, par lien, ou directement à la table de marque.",
  },
  {
    icon: PlayCircle,
    title: "Je lance les parties",
    text: "Le tirage est fait, il n'y a plus qu'à noter les vainqueurs.",
  },
];

const FAQ = [
  {
    q: "Faut-il être à l'aise avec l'informatique ?",
    a: "Non. PétanqueManager a été pensé pour les bénévoles des comités : de gros boutons, des mots simples, et le logiciel s'occupe des calculs à votre place.",
  },
  {
    q: "Mes joueurs doivent-ils créer un compte ?",
    a: "Ce n'est pas obligatoire. Vous pouvez inscrire les équipes vous-même. Les joueurs qui ont un compte peuvent en plus suivre leurs parties sur leur téléphone.",
  },
  {
    q: "Faut-il installer une application ?",
    a: "Non, tout se passe sur ce site, depuis n'importe quel ordinateur, tablette ou téléphone connecté à internet.",
  },
  {
    q: "Que deviennent mes données ?",
    a: "Elles servent uniquement au fonctionnement des concours. Vous pouvez supprimer votre compte à tout moment depuis votre profil.",
  },
];

// Aperçu illustratif d'un concours en cours (données fictives)
const PREVIEW_MATCHES = [
  { a: "Dupont / Martin", b: "Garcia / Roux", sa: 13, sb: 8 },
  { a: "Bernard / Petit", b: "Moreau / Faure", sa: 11, sb: 13 },
  { a: "Lefèvre / Blanc", b: "Girard / Bonnet", sa: null, sb: null },
];

const primaryBtn =
  "inline-flex items-center justify-center gap-2 h-14 px-7 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white text-lg rounded-xl font-medium shadow-lg hover:from-[var(--color-primary-dark)] hover:to-[var(--color-primary)] transition-all duration-300";

const Landing = () => {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[var(--color-bg)] via-[var(--color-bg-mid)] to-[var(--color-bg-dark)] text-[var(--color-primary)]">
      {/* En-tête : logo à gauche, connexion à droite */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-[var(--color-border)] shadow-sm">
        <div className="max-w-6xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-3">
          <a href="#top" className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-xl flex items-center justify-center shadow-md">
              <Trophy className="w-5 h-5 text-[var(--color-gold)]" />
            </div>
            <span className="text-lg sm:text-xl font-light truncate">
              Pétanque<span className="font-semibold">Manager</span>
            </span>
          </a>
          <NavLink
            to="/Login"
            className="shrink-0 inline-flex items-center gap-2 h-11 px-3 sm:px-5 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white rounded-xl font-medium shadow-md hover:from-[var(--color-primary-dark)] hover:to-[var(--color-primary)] transition-all duration-300"
          >
            <LogIn className="w-5 h-5" />
            <span className="sm:hidden">Connexion</span>
            <span className="hidden sm:inline">Se connecter</span>
          </NavLink>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Accroche */}
        <section className="max-w-6xl mx-auto px-4 md:px-8 pt-12 md:pt-20 pb-16 md:pb-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-gold-dark)] bg-white/70 border border-[var(--color-gold)]/30 rounded-full px-4 py-1.5 mb-6">
              <Sparkles className="w-4 h-4" />
              Pour les comités des fêtes et les clubs
            </p>
            <h1 className="text-4xl md:text-5xl font-light leading-tight mb-6">
              Organisez vos concours de pétanque{" "}
              <span className="font-semibold">sans prise de tête</span>
            </h1>
            <p className="text-lg md:text-xl text-[var(--color-gray)] leading-relaxed mb-8 max-w-xl">
              Inscriptions, tirage au sort, résultats et classement :
              PétanqueManager s'occupe de tout, vous profitez du concours.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <NavLink to="/Login?tab=inscription" className={primaryBtn}>
                Créer mon compte
                <ArrowRight className="w-5 h-5" />
              </NavLink>
              <a
                href="#comment"
                className="inline-flex items-center justify-center h-14 px-7 text-lg rounded-xl font-medium bg-white/80 border border-[var(--color-border)] hover:bg-white hover:shadow-md transition-all duration-300"
              >
                Comment ça marche ?
              </a>
            </div>
          </div>

          {/* Aperçu d'un concours */}
          <div className="relative" aria-hidden="true">
            <div className="absolute -top-6 -right-6 w-40 h-40 bg-[var(--color-gold)]/20 rounded-full blur-2xl" />
            <div className="absolute -bottom-8 -left-6 w-48 h-48 bg-[var(--color-primary-light)]/15 rounded-full blur-2xl" />
            <div className="relative bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] px-6 py-5 text-white">
                <p className="text-[var(--color-gold)] text-sm font-medium">
                  Cascade · Partie 2
                </p>
                <p className="text-xl font-semibold">Concours du 14 juillet</p>
              </div>
              <ul className="divide-y divide-[var(--color-border)]">
                {PREVIEW_MATCHES.map((m) => {
                  const done = m.sa !== null;
                  const aWins = done && m.sa > m.sb;
                  return (
                    <li key={m.a} className="px-6 py-4 flex items-center gap-4">
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <p
                          className={`truncate ${aWins ? "font-semibold" : "text-[var(--color-gray)]"}`}
                        >
                          {m.a}
                        </p>
                        <p
                          className={`truncate ${done && !aWins ? "font-semibold" : "text-[var(--color-gray)]"}`}
                        >
                          {m.b}
                        </p>
                      </div>
                      {done ? (
                        <div className="text-right space-y-1.5 tabular-nums">
                          <p
                            className={
                              aWins
                                ? "font-semibold text-[var(--color-gold-dark)]"
                                : "text-[var(--color-gray-light)]"
                            }
                          >
                            {m.sa}
                          </p>
                          <p
                            className={
                              !aWins
                                ? "font-semibold text-[var(--color-gold-dark)]"
                                : "text-[var(--color-gray-light)]"
                            }
                          >
                            {m.sb}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-[var(--color-primary-light)] bg-[var(--color-bg-mid)] rounded-full px-3 py-1">
                          En cours
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* Formats de concours */}
        <section className="bg-white/60 border-y border-[var(--color-border)]">
          <div className="max-w-6xl mx-auto px-4 md:px-8 py-16 md:py-20">
            <h2 className="text-3xl font-light text-center mb-3">
              Les formats que vous connaissez
            </h2>
            <p className="text-lg text-[var(--color-gray)] text-center mb-12 max-w-2xl mx-auto">
              Choisissez le format de votre concours, l'application gère le
              déroulement à votre place.
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              {FORMATS.map(({ style, title, text }) => {
                const Icon = FORMAT_ICONS[style];
                return (
                  <div
                    key={style}
                    className="bg-white rounded-2xl p-7 shadow-lg"
                  >
                    <div className="w-14 h-14 bg-gradient-to-br from-[var(--color-gold)] to-[var(--color-gold-dark)] rounded-2xl flex items-center justify-center mb-5 shadow-md">
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{title}</h3>
                    <p className="text-[var(--color-gray)] leading-relaxed">
                      {text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Points forts */}
        <section className="max-w-6xl mx-auto px-4 md:px-8 py-16 md:py-20">
          <h2 className="text-3xl font-light text-center mb-12">
            Tout ce qu'il faut pour le jour J
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {FEATURES.map(({ icon, title, text }) => {
              const Icon = icon;
              return (
                <div key={title} className="flex gap-4">
                  <div className="w-12 h-12 shrink-0 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-xl flex items-center justify-center shadow-md">
                    <Icon className="w-6 h-6 text-[var(--color-gold)]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-1">{title}</h3>
                    <p className="text-[var(--color-gray)] leading-relaxed">
                      {text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Comment ça marche */}
        <section
          id="comment"
          className="scroll-mt-20 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white"
        >
          <div className="max-w-6xl mx-auto px-4 md:px-8 py-16 md:py-20">
            <h2 className="text-3xl font-light text-center mb-12">
              Comment ça marche ?
            </h2>
            <ol className="grid md:grid-cols-3 gap-8">
              {STEPS.map(({ icon, title, text }, i) => {
                const Icon = icon;
                return (
                  <li key={title} className="text-center">
                    <div className="relative inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl mb-5">
                      <Icon className="w-8 h-8 text-[var(--color-gold)]" />
                      <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[var(--color-gold)] text-[var(--color-primary-dark)] text-sm font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{title}</h3>
                    <p className="text-white/75 text-lg">{text}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Questions fréquentes */}
        <section className="max-w-3xl mx-auto px-4 md:px-8 py-16 md:py-20">
          <h2 className="text-3xl font-light text-center mb-10">
            Questions fréquentes
          </h2>
          <div className="space-y-3">
            {FAQ.map(({ q, a }, i) => {
              const open = openFaq === i;
              return (
                <div
                  key={q}
                  className="bg-white/80 rounded-2xl shadow-sm overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(open ? null : i)}
                    aria-expanded={open}
                    className="w-full flex items-center justify-between gap-4 text-left px-6 py-5 text-lg font-medium hover:bg-white transition-colors"
                  >
                    {q}
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[var(--color-gray)] transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                    />
                  </button>
                  {open && (
                    <p className="px-6 pb-5 text-[var(--color-gray)] leading-relaxed">
                      {a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Appel final */}
        <section className="max-w-6xl mx-auto px-4 md:px-8 pb-16 md:pb-20">
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
            <h2 className="text-3xl font-light mb-3">
              Prêt pour votre prochain concours ?
            </h2>
            <p className="text-lg text-[var(--color-gray)] mb-8">
              Créez votre compte en une minute et préparez votre premier
              concours.
            </p>
            <NavLink to="/Login?tab=inscription" className={primaryBtn}>
              Créer mon compte
              <ArrowRight className="w-5 h-5" />
            </NavLink>
          </div>
        </section>
      </main>

      {/* Pied de page légal */}
      <footer className="border-t border-[var(--color-border)] bg-white/50">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 flex flex-col sm:flex-row gap-4 items-center justify-between text-sm text-[var(--color-gray)]">
          <p>© {new Date().getFullYear()} PétanqueManager</p>
          <nav className="flex flex-wrap gap-4 justify-center">
            <NavLink
              to="/mentions-legales"
              className="hover:text-[var(--color-primary)] transition-colors"
            >
              Mentions légales
            </NavLink>
            <NavLink
              to="/confidentialite"
              className="hover:text-[var(--color-primary)] transition-colors"
            >
              Confidentialité
            </NavLink>
            <NavLink
              to="/cgu"
              className="hover:text-[var(--color-primary)] transition-colors"
            >
              CGU
            </NavLink>
            <a
              href="mailto:mathonregis28@gmail.com"
              className="hover:text-[var(--color-primary)] transition-colors"
            >
              Contact
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
