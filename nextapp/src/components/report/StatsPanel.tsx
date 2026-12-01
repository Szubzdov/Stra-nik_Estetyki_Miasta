import { MOCK_STATS } from '@/constants/mockData';

interface StatItemProps {
  value: number;
  label: string;
  color: string;
}

/** Pojedyncza pozycja statystyki */
const StatItem = ({ value, label, color }: StatItemProps) => (
  <div className="text-right">
    <p className="text-white text-xl font-bold" style={{ color }}>{value}</p>
    <p className="text-muted text-xs">{label}</p>
  </div>
);

/**
 * Mini-panel statystyk po prawej stronie panelu użytkownika.
 * Wartości z mock data — w Bloku 8 liczone dynamicznie z API.
 */
export const StatsPanel = () => {
  return (
    <div className="bg-city-card border border-city-border rounded-xl p-4 min-w-[140px]">
      <div className="space-y-3">
        <StatItem value={MOCK_STATS.totalIncidents} label="Incydentów"  color="#ffffff" />
        <StatItem value={MOCK_STATS.violations}     label="Wykroczeń"   color="#f97316" />
        <StatItem value={MOCK_STATS.falseAlarms}    label="Alarmów"     color="#eab308" />
        <StatItem value={MOCK_STATS.completed}      label="Zakończone"  color="#22c55e" />
      </div>

      <button className="mt-4 text-city-accent text-xs hover:underline w-full text-right">
        Zobacz wszystkie &rsaquo;
      </button>
    </div>
  );
};
