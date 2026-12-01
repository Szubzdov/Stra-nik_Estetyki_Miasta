import type { Incident, User } from "@/types/incident";

/**
 * Mock użytkownicy — do zastąpienia prawdziwą autentykacją w Bloku 2.
 * Admin ma pełen dostęp, user tylko widok /report.
 */
export const MOCK_USERS: User[] = [
  {
    id: "user-admin-001",
    name: "Admin",
    email: "admin@miasto.pl",
    role: "admin",
    avatarUrl: null,
  },
];

/**
 * Mock incydenty — 5 przykładowych zgłoszeń pokrywających różne typy,
 * priorytety i statusy. Używane w całym UI do Bloku 7.
 */
export const MOCK_INCIDENTS: Incident[] = [];

/** Statystyki dashboard — na razie stałe, w Bloku 8 liczone dynamicznie */
export const MOCK_STATS = {
  totalIncidents: 76,
  violations: 12,
  falseAlarms: 12,
  completed: 24,
  sentToServices: 12,
  pending: 58,
} as const;
