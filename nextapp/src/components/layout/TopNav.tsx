'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useAuth } from '@/lib/auth/useAuth';

/**
 * Górny pasek nawigacji dla panelu UŻYTKOWNIKA.
 * Odwzorowanie obrazka 2: logo | przycisk centralny | linki | ikony.
 */
export const TopNav = () => {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-city-secondary border-b border-city-border flex items-center px-6 gap-4 shrink-0">

      {/* Logo + nazwa — lewa strona */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="w-8 h-8 bg-city-accent rounded-lg flex items-center justify-center">
          <span className="text-white text-sm">🛡</span>
        </div>
        <span className="text-white font-bold text-sm tracking-wide uppercase">
          Strażnik Estetyki Miasta
        </span>
      </div>

      {/* Środkowa sekcja — przycisk + linki */}
      <nav className="flex items-center gap-6 mx-auto">
        <Link
          href="/report"
          className="px-5 py-2 bg-city-orange hover:bg-orange-500 text-white text-sm font-semibold rounded-full transition-colors duration-200"
        >
          Zgłoś Incydent
        </Link>

        <Link
          href="/report/history"
          className={`text-sm transition-colors duration-200 ${
            pathname === '/report/history'
              ? 'text-white font-medium'
              : 'text-secondary hover:text-white'
          }`}
        >
          Historia Zgłoszeń
        </Link>

        <Link
          href="/dashboard/analyze"
          className={`text-sm transition-colors duration-200 ${
            pathname === '/dashboard/analyze'
              ? 'text-white font-medium'
              : 'text-secondary hover:text-white'
          }`}
        >
          Analiza Zdjęcia
        </Link>
      </nav>

      {/* Prawa sekcja — ikony i avatar */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Powiadomienia z badge */}
        <button className="relative p-2 text-secondary hover:text-white transition-colors">
          <BellIcon />
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
            3
          </span>
        </button>

        {/* Dzwonek alertów */}
        <button className="p-2 text-secondary hover:text-white transition-colors">
          <AlertIcon />
        </button>

        {/* Avatar użytkownika */}
        <button
          onClick={logout}
          title="Wyloguj się"
          className="w-8 h-8 rounded-full bg-city-accent flex items-center justify-center text-white text-sm font-semibold hover:opacity-80 transition-opacity"
        >
          {user?.name?.charAt(0) ?? 'U'}
        </button>
      </div>
    </header>
  );
};

/** Ikona dzwonka powiadomień */
const BellIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

/** Ikona alertu (trójkąt) */
const AlertIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);
