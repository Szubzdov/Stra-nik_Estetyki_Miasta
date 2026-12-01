import type { Incident } from '@/types/incident';
import { IncidentTypeBadge, PriorityBadge, StatusBadge } from '@/components/ui/Badge';

interface IncidentListCardProps {
  incident: Incident;
}

/**
 * Karta incydentu w liście "Moje Zgłoszenia" panelu użytkownika.
 * Odwzorowanie obrazka 2: miniatura | odznaki | tytuł | data + lokalizacja | status.
 */
export const IncidentListCard = ({ incident }: IncidentListCardProps) => {
  const formattedDate = new Date(incident.createdAt).toLocaleDateString('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <div className="flex gap-3 p-3 rounded-xl bg-city-elevated border border-city-border hover:border-[rgba(255,255,255,0.15)] transition-colors">

      {/* Miniatura zdjęcia */}
      <div
        className="w-24 h-16 rounded-lg shrink-0 flex items-center justify-center text-2xl"
        style={{ background: thumbnailGradient(incident.type) }}
      >
        {typeEmoji(incident.type)}
      </div>

      {/* Treść karty */}
      <div className="flex-1 min-w-0">
        {/* Odznaki typ + priorytet */}
        <div className="flex gap-1.5 mb-1 flex-wrap">
          <IncidentTypeBadge type={incident.type} />
          <PriorityBadge priority={incident.priority} />
        </div>

        {/* Tytuł */}
        <p className="text-white text-sm font-semibold leading-tight truncate">
          {incident.title}
        </p>

        {/* Data i lokalizacja */}
        <p className="text-muted text-xs mt-0.5 truncate">
          {formattedDate} · {incident.location.address}
        </p>
      </div>

      {/* Status badge — prawa strona */}
      <div className="shrink-0 flex items-start pt-1">
        <StatusBadge status={incident.status} />
      </div>
    </div>
  );
};

/** Gradient tła miniatury zależny od typu incydentu */
const thumbnailGradient = (type: string): string => {
  const gradients: Record<string, string> = {
    crime:       'linear-gradient(135deg, #7f1d1d, #ef4444)',
    violation:   'linear-gradient(135deg, #7c2d12, #f97316)',
    false_alarm: 'linear-gradient(135deg, #713f12, #eab308)',
    completed:   'linear-gradient(135deg, #14532d, #22c55e)',
  };
  return gradients[type] ?? gradients.violation;
};

/** Emoji reprezentujące typ incydentu w miniaturze */
const typeEmoji = (type: string): string => {
  const emojis: Record<string, string> = {
    crime:       '🚨',
    violation:   '⚠️',
    false_alarm: '❓',
    completed:   '✅',
  };
  return emojis[type] ?? '📋';
};
