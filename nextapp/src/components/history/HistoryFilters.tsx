import type { IncidentType, Priority, Status } from '@/types/incident';

interface HistoryFiltersProps {
  search: string;
  type: IncidentType | 'all';
  status: Status | 'all';
  priority: Priority | 'all';
  onSearch: (v: string) => void;
  onType: (v: IncidentType | 'all') => void;
  onStatus: (v: Status | 'all') => void;
  onPriority: (v: Priority | 'all') => void;
}

const selectClass = `
  px-3 py-2 rounded-xl text-sm bg-city-elevated border border-city-border
  text-white focus:outline-none focus:border-city-accent transition-colors
`;

/**
 * Pasek filtrów historii raportów: wyszukiwarka + 3 selecty (typ/status/priorytet).
 */
export const HistoryFilters = ({
  search, type, status, priority,
  onSearch, onType, onStatus, onPriority,
}: HistoryFiltersProps) => (
  <div className="flex flex-wrap gap-3 mb-5">
    {/* Wyszukiwarka */}
    <div className="relative flex-1 min-w-[200px]">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
        <SearchIcon />
      </div>
      <input
        type="text"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Szukaj po tytule lub lokalizacji..."
        className={`${selectClass} w-full pl-9`}
      />
    </div>

    {/* Filtr typu */}
    <select value={type} onChange={(e) => onType(e.target.value as IncidentType | 'all')} className={selectClass}>
      <option value="all">Wszystkie typy</option>
      <option value="crime">Przestępstwo</option>
      <option value="violation">Wykroczenie</option>
      <option value="false_alarm">Alarm fałszywy</option>
      <option value="completed">Zakończone</option>
    </select>

    {/* Filtr statusu */}
    <select value={status} onChange={(e) => onStatus(e.target.value as Status | 'all')} className={selectClass}>
      <option value="all">Wszystkie statusy</option>
      <option value="pending">W Oczekiwaniu</option>
      <option value="in_progress">W Trakcie</option>
      <option value="completed">Zakończone</option>
      <option value="false_alarm">Fałszywy Alarm</option>
    </select>

    {/* Filtr priorytetu */}
    <select value={priority} onChange={(e) => onPriority(e.target.value as Priority | 'all')} className={selectClass}>
      <option value="all">Wszystkie priorytety</option>
      <option value="high">Wysoki</option>
      <option value="medium">Średni</option>
      <option value="low">Niski</option>
    </select>
  </div>
);

const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
