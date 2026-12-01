/**
 * Stałe kolorów projektu "Strażnik Estetyki Miasta".
 * Używaj tych stałych w logice JS/TS — w komponentach preferuj klasy Tailwind.
 * Zmiana koloru tutaj = zmiana w całej aplikacji.
 */

/** Kolory przypisane do typów incydentów */
export const COLORS = {
  /** Czerwony — przestępstwo (kradzież, bójka, wypadek) */
  crime: "#ef4444",
  /** Pomarańczowy — wykroczenie (graffiti, odpady, infrastruktura) */
  violation: "#f97316",
  /** Żółty — alarm fałszywy */
  false_alarm: "#eab308",
  /** Zielony — zakończone / rozwiązane */
  completed: "#22c55e",

  /** Tła aplikacji */
  bg: {
    primary: "#0d0f1a",
    secondary: "#12141f",
    card: "#1a1d2e",
    elevated: "#1e2035",
  },

  /** Akcenty interfejsu */
  accent: {
    purple: "#6366f1",
    orange: "#f97316",
    green: "#16a34a",
    red: "#dc2626",
  },

  /** Tekst */
  text: {
    primary: "#ffffff",
    secondary: "rgba(255, 255, 255, 0.6)",
    muted: "rgba(255, 255, 255, 0.4)",
  },

  /** Obramowania */
  border: {
    subtle: "rgba(255, 255, 255, 0.063)",
    medium: "rgba(255, 255, 255, 0.12)",
  },
} as const;

/** Mapowanie IncidentType → kolor HEX */
export const INCIDENT_TYPE_COLOR: Record<string, string> = {
  crime: COLORS.crime,
  violation: COLORS.violation,
  false_alarm: COLORS.false_alarm,
  completed: COLORS.completed,
};

/** Polskie etykiety typów incydentów */
export const INCIDENT_TYPE_LABEL: Record<string, string> = {
  crime: "Przestępstwo",
  violation: "Wykroczenie",
  false_alarm: "Alarm fałszywy",
  completed: "Zakończone",
};

/** Polskie etykiety podtypów */
export const INCIDENT_SUBTYPE_LABEL: Record<string, string> = {
  graffiti: "Graffiti",
  waste: "Śmieci",
  accident: "Wypadek",
  fight: "Bójka",
  infrastructure: "Infrastruktura",
  other: "Inne",
};

/** Polskie etykiety priorytetów */
export const PRIORITY_LABEL: Record<string, string> = {
  high: "Wysoki",
  medium: "Średni",
  low: "Niski",
};

/** Polskie etykiety statusów */
export const STATUS_LABEL: Record<string, string> = {
  pending: "W Oczekiwaniu",
  in_progress: "W Trakcie",
  completed: "Zakończone",
  false_alarm: "Fałszywy Alarm",
};
