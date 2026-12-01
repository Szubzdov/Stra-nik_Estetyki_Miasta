import type { Config } from 'tailwindcss';

/**
 * Konfiguracja Tailwind CSS z rozszerzonym motywem projektu "Strażnik Estetyki Miasta".
 * Kolory city-* to główna paleta ciemnego dashboardu.
 */
const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Tła główne
        'city-bg': '#0d0f1a',
        'city-secondary': '#12141f',
        'city-card': '#1a1d2e',
        'city-elevated': '#1e2035',

        // Obramowania i separatory
        'city-border': '#ffffff10',

        // Akcenty
        'city-accent': '#6366f1',
        'city-orange': '#f97316',

        // Typy incydentów
        'incident-crime': '#ef4444',
        'incident-violation': '#f97316',
        'incident-false-alarm': '#eab308',
        'incident-completed': '#22c55e',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '12px',
        '2xl': '16px',
      },
    },
  },
  plugins: [],
};

export default config;
