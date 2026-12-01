import type { Incident } from '@/types/incident';
import { IncidentTypeBadge, PriorityBadge, StatusBadge } from '@/components/ui/Badge';

interface IncidentDetailProps {
  incident: Incident;
}

/**
 * Karta szczegółów aktywnego incydentu w prawym panelu admina.
 * Przyciski pogotowia/straży widoczne tylko gdy priority=high i type=crime.
 */
export const IncidentDetail = ({ incident }: IncidentDetailProps) => {
  const showEmergencyButtons =
    incident.priority === 'high' && incident.type === 'crime';

  const formattedDate = new Date(incident.createdAt).toLocaleDateString('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <div className="bg-city-card border border-city-border rounded-xl overflow-hidden">
      {/* Placeholder zdjęcia */}
      <div
        className="w-full h-28 flex items-center justify-center text-4xl"
        style={{ background: thumbnailGradient(incident.type) }}
      >
        {typeEmoji(incident.type)}
      </div>

      <div className="p-4 space-y-3">
        {/* Odznaki */}
        <div className="flex gap-1.5 flex-wrap">
          <IncidentTypeBadge type={incident.type} />
          <PriorityBadge priority={incident.priority} />
          <StatusBadge status={incident.status} />
        </div>

        {/* Tytuł */}
        <h3 className="text-white font-semibold text-sm leading-snug">
          {incident.title}
        </h3>

        {/* Data i lokalizacja */}
        <p className="text-muted text-xs">
          {formattedDate} · {incident.location.address}
        </p>

        {/* Rozpoznane sytuacje — wynik AI */}
        {incident.aiAnalysis && (
          <div>
            <p className="text-secondary text-xs font-medium mb-1">Rozpoznane sytuacje:</p>
            <p className="text-muted text-xs leading-relaxed">
              {incident.aiAnalysis.description}
            </p>
          </div>
        )}

        {/* Textarea wyniku analizy */}
        <textarea
          placeholder="Dodaj notatki do analizy..."
          rows={3}
          className="
            w-full px-3 py-2 rounded-lg text-xs
            bg-city-elevated border border-city-border
            text-secondary placeholder:text-muted
            focus:outline-none focus:border-city-accent
            resize-none transition-colors
          "
        />

        {/* Przyciski służb ratunkowych — tylko dla wysokiego priorytetu przestępstw */}
        {showEmergencyButtons && (
          <div className="flex gap-2">
            <button className="
              flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg
              bg-red-600 hover:bg-red-500 text-white text-xs font-semibold
              transition-colors duration-200
            ">
              🚑 Powiadom Pogotowie
            </button>
            <button className="
              flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg
              bg-red-900 hover:bg-red-800 text-white text-xs font-semibold
              transition-colors duration-200
            ">
              🚒 Powiadom Straż
            </button>
          </div>
        )}
      </div>
    </div>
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
