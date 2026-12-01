import { COLORS } from '@/constants/theme';

/** Pojedyncza pinezka na mapie mock */
interface MapPin {
  id: string;
  top: string;
  left: string;
  color: string;
  icon: string;
}

/** Ręcznie rozmieszczone pinezki — symulują prawdziwe dane GPS */
const MAP_PINS: MapPin[] = [
  { id: 'p1', top: '25%', left: '30%', color: COLORS.crime,       icon: '!' },
  { id: 'p2', top: '40%', left: '55%', color: COLORS.crime,       icon: '!' },
  { id: 'p3', top: '55%', left: '42%', color: COLORS.violation,   icon: '⚠' },
  { id: 'p4', top: '30%', left: '70%', color: COLORS.violation,   icon: '⚠' },
  { id: 'p5', top: '65%', left: '65%', color: COLORS.false_alarm, icon: '?' },
  { id: 'p6', top: '20%', left: '50%', color: COLORS.completed,   icon: '✓' },
  { id: 'p7', top: '70%', left: '30%', color: COLORS.completed,   icon: '✓' },
  { id: 'p8', top: '45%', left: '20%', color: COLORS.crime,       icon: '!' },
];

const MAP_LEGEND = [
  { label: 'Przestępstwo', color: COLORS.crime },
  { label: 'Wykroczenie',  color: COLORS.violation },
  { label: 'Alarm fałszywy', color: COLORS.false_alarm },
  { label: 'Zakończone',   color: COLORS.completed },
];

/**
 * Placeholder mapy z ręcznie rozmieszczonymi pinezkami mock.
 * TODO: zastąpić prawdziwą mapą (Leaflet/Mapbox) po Bloku 8.
 */
export const MapPlaceholder = () => {
  return (
    <div className="space-y-2">
      {/* Obszar mapy */}
      <div
        className="relative w-full rounded-xl overflow-hidden"
        style={{ height: '260px', backgroundColor: '#1e2a3a' }}
      >
        {/* Siatka mapy — wizualny placeholder */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* Centrum mapy — symulacja miasta */}
        <div className="absolute inset-0 flex items-center justify-center opacity-20">
          <div className="w-32 h-20 border border-blue-400 rounded" />
        </div>

        {/* Pinezki incydentów */}
        {MAP_PINS.map((pin) => (
          <div
            key={pin.id}
            className="absolute flex items-center justify-center w-8 h-8 rounded-full shadow-lg cursor-pointer hover:scale-110 transition-transform duration-150 -translate-x-1/2 -translate-y-1/2"
            style={{
              top: pin.top,
              left: pin.left,
              backgroundColor: pin.color,
              boxShadow: `0 0 12px ${pin.color}60`,
            }}
          >
            <span className="text-white text-xs font-bold">{pin.icon}</span>
          </div>
        ))}

        {/* Przyciski zoom */}
        <div className="absolute bottom-3 right-3 flex flex-col gap-1">
          {['+', '−'].map((symbol) => (
            <button
              key={symbol}
              className="w-7 h-7 bg-city-card border border-city-border rounded text-white text-sm font-bold hover:bg-city-elevated transition-colors"
            >
              {symbol}
            </button>
          ))}
        </div>
      </div>

      {/* Legenda */}
      <div className="flex items-center gap-4 flex-wrap">
        {MAP_LEGEND.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-muted text-xs">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
