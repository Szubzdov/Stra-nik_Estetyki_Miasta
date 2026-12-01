import type { Incident } from '@/types/incident';
import { IncidentTypeBadge } from '@/components/ui/Badge';

interface IncidentQueueCardProps {
  incident: Incident;
  isActive?: boolean;
  onClick: () => void;
}

/**
 * Mini-karta incydentu w kolejce prawego panelu admina.
 * Aktywna karta wyróżniona borderem w kolorze accent.
 */
export const IncidentQueueCard = ({ incident, isActive = false, onClick }: IncidentQueueCardProps) => {
  const formattedDate = new Date(incident.createdAt).toLocaleDateString('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <button
      onClick={onClick}
      className={`
        w-full text-left flex gap-3 p-3 rounded-xl border transition-colors duration-150
        ${isActive
          ? 'bg-city-elevated border-city-accent'
          : 'bg-city-card border-city-border hover:border-[rgba(255,255,255,0.15)]'
        }
      `}
    >
      {/* Miniatura */}
      <div
        className="w-16 h-12 rounded-lg shrink-0 flex items-center justify-center text-xl"
        style={{ background: thumbnailGradient(incident.type) }}
      >
        {typeEmoji(incident.type)}
      </div>

      <div className="flex-1 min-w-0">
        {/* Odznaki */}
        <div className="flex gap-1 mb-1 flex-wrap">
          <IncidentTypeBadge type={incident.type} />
          {incident.priority === 'high' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide bg-red-600/30 text-red-300 border border-red-600/40">
              Pilne
            </span>
          )}
        </div>
        <p className="text-white text-xs font-semibold truncate">{incident.title}</p>
        <p className="text-muted text-[11px] truncate">{formattedDate} · {incident.location.address}</p>
      </div>
    </button>
  );
};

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
