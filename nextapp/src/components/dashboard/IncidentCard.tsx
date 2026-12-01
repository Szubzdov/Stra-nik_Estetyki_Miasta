import type { Incident } from '@/types/incident';
import { IncidentTypeBadge, PriorityBadge } from '@/components/ui/Badge';

interface IncidentCardProps {
  incident: Incident;
  onAnalyze: (incident: Incident) => void;
  onEdit: (incident: Incident) => void;
  onDelete: (incident: Incident) => void;
}

/**
 * Karta incydentu w kolejce środkowego panelu admina.
 * Odwzorowanie obrazka 1: miniatura 100×80 | odznaki | tytuł | data+lok | ikony akcji.
 */
export const IncidentCard = ({ incident, onAnalyze, onEdit, onDelete }: IncidentCardProps) => {
  const formattedDate = new Date(incident.createdAt).toLocaleDateString('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <div className="flex gap-3 p-3 bg-city-card border border-city-border rounded-xl hover:border-[rgba(255,255,255,0.15)] transition-colors group">

      {/* Miniatura 100×80 */}
      <div
        className="w-[100px] h-20 rounded-lg shrink-0 flex items-center justify-center text-2xl"
        style={{ background: thumbnailGradient(incident.type) }}
      >
        {typeEmoji(incident.type)}
      </div>

      {/* Treść */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          {/* Odznaki */}
          <div className="flex gap-1.5 mb-1.5 flex-wrap">
            <IncidentTypeBadge type={incident.type} />
            <PriorityBadge priority={incident.priority} />
          </div>

          {/* Tytuł */}
          <p className="text-white text-sm font-bold leading-tight truncate">
            {incident.title}
          </p>

          {/* Data i lokalizacja */}
          <p className="text-muted text-xs mt-0.5 truncate">
            {formattedDate} · {incident.location.address}
          </p>
        </div>

        {/* Ikony akcji — prawy dół */}
        <div className="flex items-center gap-2 mt-2 justify-end">
          <ActionButton
            label="Analizuj"
            color="text-blue-400 hover:text-blue-300"
            onClick={() => onAnalyze(incident)}
            icon={<AnalyzeIcon />}
          />
          <ActionButton
            label="Edytuj"
            color="text-secondary hover:text-white"
            onClick={() => onEdit(incident)}
            icon={<EditIcon />}
          />
          <ActionButton
            label="Usuń"
            color="text-red-500 hover:text-red-400"
            onClick={() => onDelete(incident)}
            icon={<DeleteIcon />}
          />
        </div>
      </div>
    </div>
  );
};

interface ActionButtonProps {
  label: string;
  color: string;
  onClick: () => void;
  icon: React.ReactNode;
}

const ActionButton = ({ label, color, onClick, icon }: ActionButtonProps) => (
  <button
    onClick={onClick}
    title={label}
    className={`flex items-center gap-1 text-xs font-medium transition-colors duration-150 ${color}`}
  >
    {icon}
    <span>{label}</span>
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

const AnalyzeIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const EditIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const DeleteIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);
