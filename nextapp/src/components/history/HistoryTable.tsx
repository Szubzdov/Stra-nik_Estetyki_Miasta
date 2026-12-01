import type { Incident } from '@/types/incident';
import { IncidentTypeBadge, PriorityBadge, StatusBadge } from '@/components/ui/Badge';
import type { SortField, SortDir } from './useHistoryFilters';

interface HistoryTableProps {
  incidents: Incident[];
  sortField: SortField;
  sortDir: SortDir;
  onSort: (field: SortField) => void;
  onAnalyze: (inc: Incident) => void;
  onEdit: (inc: Incident) => void;
  onDelete: (inc: Incident) => void;
  onDownload: (inc: Incident) => void;
}

/**
 * Tabela historii raportów z nagłówkami sortowalnymi.
 * Kolumny: ID | Zdjęcie | Tytuł | Typ | Priorytet | Status | Data | Lokalizacja | Akcje
 */
export const HistoryTable = ({
  incidents, sortField, sortDir, onSort,
  onAnalyze, onEdit, onDelete, onDownload,
}: HistoryTableProps) => {
  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <span className="text-muted ml-1">↕</span>;
    return <span className="text-city-accent ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  if (incidents.length === 0) {
    return (
      <div className="text-center py-12 text-muted text-sm">
        Brak raportów spełniających kryteria wyszukiwania
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-city-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-city-border bg-city-elevated">
            <Th>ID</Th>
            <Th>Zdjęcie</Th>
            <Th>Tytuł</Th>
            <Th>Typ</Th>
            <Th sortable onSort={() => onSort('priority')}>
              Priorytet <SortIcon field="priority" />
            </Th>
            <Th>Status</Th>
            <Th sortable onSort={() => onSort('createdAt')}>
              Data <SortIcon field="createdAt" />
            </Th>
            <Th>Lokalizacja</Th>
            <Th>Akcje</Th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((inc, idx) => (
            <tr
              key={inc.id}
              className={`border-b border-city-border transition-colors hover:bg-city-elevated/50 ${
                idx % 2 === 0 ? 'bg-city-card' : 'bg-city-secondary'
              }`}
            >
              {/* ID */}
              <td className="px-3 py-3 text-muted text-xs font-mono">
                #{inc.id.slice(-4)}
              </td>

              {/* Miniatura */}
              <td className="px-3 py-3">
                <div
                  className="w-12 h-9 rounded-lg flex items-center justify-center text-base shrink-0"
                  style={{ background: thumbnailGradient(inc.type) }}
                >
                  {typeEmoji(inc.type)}
                </div>
              </td>

              {/* Tytuł */}
              <td className="px-3 py-3">
                <p className="text-white font-medium max-w-[160px] truncate">{inc.title}</p>
              </td>

              {/* Typ */}
              <td className="px-3 py-3">
                <IncidentTypeBadge type={inc.type} />
              </td>

              {/* Priorytet */}
              <td className="px-3 py-3">
                <PriorityBadge priority={inc.priority} />
              </td>

              {/* Status */}
              <td className="px-3 py-3">
                <StatusBadge status={inc.status} />
              </td>

              {/* Data */}
              <td className="px-3 py-3 text-secondary text-xs whitespace-nowrap">
                {new Date(inc.createdAt).toLocaleDateString('pl-PL', {
                  day: '2-digit', month: '2-digit', year: 'numeric',
                })}
              </td>

              {/* Lokalizacja */}
              <td className="px-3 py-3 text-secondary text-xs max-w-[140px] truncate">
                {inc.location.address}
              </td>

              {/* Akcje */}
              <td className="px-3 py-3">
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <ActionBtn label="Analizuj" color="text-blue-400 hover:text-blue-300" onClick={() => onAnalyze(inc)} />
                  <ActionBtn label="Edytuj"   color="text-secondary hover:text-white"   onClick={() => onEdit(inc)} />
                  <ActionBtn label="Pobierz"  color="text-green-400 hover:text-green-300" onClick={() => onDownload(inc)} />
                  <ActionBtn label="Usuń"     color="text-red-500 hover:text-red-400"   onClick={() => onDelete(inc)} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

interface ThProps {
  children: React.ReactNode;
  sortable?: boolean;
  onSort?: () => void;
}

const Th = ({ children, sortable, onSort }: ThProps) => (
  <th
    className={`px-3 py-3 text-left text-xs font-semibold text-secondary uppercase tracking-wide ${sortable ? 'cursor-pointer hover:text-white select-none' : ''}`}
    onClick={sortable ? onSort : undefined}
  >
    {children}
  </th>
);

interface ActionBtnProps {
  label: string;
  color: string;
  onClick: () => void;
}

const ActionBtn = ({ label, color, onClick }: ActionBtnProps) => (
  <button onClick={onClick} className={`text-xs font-medium transition-colors ${color}`}>
    {label}
  </button>
);

const thumbnailGradient = (type: string): string => {
  const gradients: Record<string, string> = {
    crime:       'linear-gradient(135deg, #7f1d1d, #ef4444)',
    violation:   'linear-gradient(135deg, #7c2d12, #f97316)',
    false_alarm: 'linear-gradient(135deg, #713f12, #eab308)',
    completed:   'linear-gradient(135deg, #14532d, #22c55e)',
  };
  return gradients[type] ?? gradients.violation;
};

const typeEmoji = (type: string): string => {
  const emojis: Record<string, string> = {
    crime: '🚨', violation: '⚠️', false_alarm: '❓', completed: '✅',
  };
  return emojis[type] ?? '📋';
};
