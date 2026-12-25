import React from "react";
import { NavLink } from "react-router-dom";
import { Trophy, LogIn, Search } from "lucide-react";

// En-tête et pied de page des pages accessibles sans compte (présentation, suivre un concours)

export const PublicHeader = () => (
  <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-[var(--color-border)] shadow-sm">
    <div className="max-w-6xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-3">
      <NavLink to="/" className="flex items-center gap-2 sm:gap-3 min-w-0">
        <div className="w-10 h-10 shrink-0 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-xl flex items-center justify-center shadow-md">
          <Trophy className="w-5 h-5 text-[var(--color-gold)]" />
        </div>
        <span className="text-lg sm:text-xl font-light truncate text-[var(--color-primary)]">
          Pétanque<span className="font-semibold">Manager</span>
        </span>
      </NavLink>
      <div className="flex items-center gap-2 shrink-0">
        <NavLink
          to="/suivre"
          className="hidden md:inline-flex items-center gap-2 h-11 px-4 rounded-xl font-medium text-[var(--color-primary)] hover:bg-[var(--color-bg-mid)] transition-all duration-300"
        >
          <Search className="w-5 h-5" />
          Suivre un concours
        </NavLink>
        <NavLink
          to="/Login"
          className="inline-flex items-center gap-2 h-11 px-3 sm:px-5 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white rounded-xl font-medium shadow-md hover:from-[var(--color-primary-dark)] hover:to-[var(--color-primary)] transition-all duration-300"
        >
          <LogIn className="w-5 h-5" />
          <span className="sm:hidden">Connexion</span>
          <span className="hidden sm:inline">Se connecter</span>
        </NavLink>
      </div>
    </div>
  </header>
);

const footerLink = "hover:text-[var(--color-primary)] transition-colors";

export const PublicFooter = () => (
  <footer className="border-t border-[var(--color-border)] bg-white/50">
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 flex flex-col sm:flex-row gap-4 items-center justify-between text-sm text-[var(--color-gray)]">
      <p>© {new Date().getFullYear()} PétanqueManager</p>
      <nav className="flex flex-wrap gap-4 justify-center">
        <NavLink to="/suivre" className={footerLink}>
          Suivre un concours
        </NavLink>
        <NavLink to="/mentions-legales" className={footerLink}>
          Mentions légales
        </NavLink>
        <NavLink to="/confidentialite" className={footerLink}>
          Confidentialité
        </NavLink>
        <NavLink to="/cgu" className={footerLink}>
          CGU
        </NavLink>
        <a href="mailto:mathonregis28@gmail.com" className={footerLink}>
          Contact
        </a>
      </nav>
    </div>
  </footer>
);
