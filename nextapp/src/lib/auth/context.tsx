'use client';

import { createContext, useState, useCallback, type ReactNode } from 'react';

import type { User } from '@/types/incident';
import { MOCK_USERS } from '@/constants/mockData';

/** Kształt kontekstu autentykacji dostępnego w całej aplikacji */
export interface AuthContextValue {
  user: User | null;
  /** Loguje użytkownika — zwraca true przy sukcesie, false przy złych danych */
  login: (email: string, password: string) => boolean;
  logout: () => void;
  /** Skrót do sprawdzania roli — częściej używany niż user.role === 'admin' */
  isAdmin: boolean;
}

/**
 * Kontekst autentykacji — eksportowany żeby useAuth mógł go zaimportować.
 * Inicjalizacja null oznacza "poza providerem" — hook rzuci błędem.
 */
export const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Hasła mock użytkowników — w produkcji zastąpić prawdziwym backendem.
 * Trzymamy tu, nie w mockData, bo hasła to domena auth, nie danych.
 */
const MOCK_CREDENTIALS: Record<string, string> = {
  'admin@miasto.pl': 'admin',
  'user@miasto.pl': 'user',
};

/** Pomocnik ustawiający cookie roli — middleware go czyta do ochrony tras */
const setAuthCookie = (role: string) => {
  document.cookie = `auth-role=${role}; path=/; SameSite=Strict`;
};

/** Pomocnik usuwający cookie przy wylogowaniu */
const clearAuthCookie = () => {
  document.cookie = 'auth-role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
};

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Provider autentykacji — opakowuje całą aplikację w root layout.
 * Stan sesji przechowywany w cookie (dla middleware) i React state (dla UI).
 * Cookie nie jest HttpOnly — celowe, middleware Edge nie ma dostępu do DB.
 */
export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback((email: string, password: string): boolean => {
    const expectedPassword = MOCK_CREDENTIALS[email];

    // Nieprawidłowe dane — nie ustawiamy użytkownika ani cookie
    if (!expectedPassword || expectedPassword !== password) {
      return false;
    }

    const matchedUser = MOCK_USERS.find((u) => u.email === email);
    if (!matchedUser) return false;

    setUser(matchedUser);
    // Cookie informuje middleware o roli — potrzebne do ochrony tras po stronie serwera
    setAuthCookie(matchedUser.role);
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    clearAuthCookie();
  }, []);

  const contextValue: AuthContextValue = {
    user,
    login,
    logout,
    isAdmin: user?.role === 'admin',
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};
