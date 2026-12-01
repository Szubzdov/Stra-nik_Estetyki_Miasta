'use client';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

/**
 * Pasek wyszukiwania zgłoszeń — środkowy panel admina.
 * Prosty input z ikoną lupy — filtrowanie obsługiwane przez rodzica.
 */
export const SearchBar = ({ value, onChange, placeholder = 'Szukaj zgłoszeń...' }: SearchBarProps) => (
  <div className="relative flex-1">
    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
      <SearchIcon />
    </div>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="
        w-full pl-9 pr-4 py-2.5 rounded-xl text-sm
        bg-city-elevated border border-city-border
        text-white placeholder:text-muted
        focus:outline-none focus:border-city-accent
        transition-colors duration-200
      "
    />
  </div>
);

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
