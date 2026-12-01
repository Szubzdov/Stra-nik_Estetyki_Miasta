import { MOCK_STATS } from '@/constants/mockData';

interface StatCardProps {
  value: number;
  label: string;
  sublabel: string;
  color: string;
}

/**
 * Pojedyncza karta statystyki w siatce 2×2 dashboardu admina.
 */
const StatCard = ({ value, label, sublabel, color }: StatCardProps) => (
  <div className="bg-city-card border border-city-border rounded-xl p-4">
    <p className="text-white text-2xl font-bold">{value}</p>
    <p className="text-sm font-medium mt-0.5" style={{ color }}>{label}</p>
    <p className="text-muted text-xs mt-0.5">{sublabel}</p>
  </div>
);

/**
 * Siatka 2×2 statystyk dashboardu admina.
 * Dane z mock — w Bloku 8 liczone dynamicznie.
 */
export const StatCards = () => (
  <div className="grid grid-cols-2 gap-3">
    <StatCard
      value={MOCK_STATS.totalIncidents}
      label="Incydentów"
      sublabel="Łącznie zgłoszeń"
      color="#ffffff"
    />
    <StatCard
      value={MOCK_STATS.violations}
      label="Wykroczeń"
      sublabel="Typ naruszenia"
      color="#f97316"
    />
    <StatCard
      value={MOCK_STATS.sentToServices}
      label="Wysłanych do służb"
      sublabel="Pogotowie / Straż"
      color="#6366f1"
    />
    <StatCard
      value={MOCK_STATS.pending}
      label="W Oczekiwaniu"
      sublabel="Wymaga reakcji"
      color="#eab308"
    />
  </div>
);
