'use client';

import { useContext } from 'react';

import { AuthContext, type AuthContextValue } from './context';

/**
 * Hook dostępu do kontekstu autentykacji.
 * Rzuca błędem gdy użyty poza AuthProvider — celowe, żeby szybko wykryć błąd.
 *
 * @returns wartość kontekstu: user, login, logout, isAdmin
 */
export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error(
      'useAuth musi być użyty wewnątrz AuthProvider. ' +
      'Sprawdź czy AuthProvider opakowuje komponent w drzewie.',
    );
  }

  return context;
};
