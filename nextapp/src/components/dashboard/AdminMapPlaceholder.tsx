'use client';

import { useState } from 'react';

import { COLORS } from '@/constants/theme';
import type { IncidentType } from '@/types/incident';

interface MapPin {
  id: string;
  top: string;
  left: string;
  type: IncidentType;
  icon: string;
}

/** Ręcznie rozmieszczone pinezki admina — więcej niż w panelu usera */
const MAP_PINS: MapPin[] = [
  { id: 'a1', top: '20%', left: '25%', type: 'crime',       icon: '!' },
  { id: 'a2', top: '35%', left: '50%', type: 'crime',       icon: '!' },
  { id: 'a3', top: '60%', left: '38%', type: 'violation',   icon: '⚠' },
  { id: 'a4', top: '25%', left: '68%', type: 'violation',   icon: '⚠' },
  { id: 'a5', top: '70%', left: '60%', type: 'false_alarm', icon: '?' },
  { id: 'a6', top: '15%', left: '48%', type: 'completed',   icon: '✓' },
  { id: 'a7', top: '75%', left: '28%', type: 'completed',   icon: '✓' },
  { id: 'a8', top: '48%', left: '18%', type: 'crime',       icon: '!' },
];

const TYPE_COLOR: Record<IncidentType, string> = {
  crime:       COLORS.crime,
  violation:   COLORS.violation,
  false_alarm: COLORS.false_alarm,
  completed:   COLORS.completed,
};

const LEGEND_ITEMS: { label: string; type: IncidentType }[] = [
  { label: 'Przestępstwo',   type: 'crime' },
  { label: 'Wykroczenie',    type: 'violation' },
  { label: 'Alarm fałszywy', type: 'false_alarm' },
  { label: 'Zakończone',     type: 'completed' },
];

/**
 * Mapa admina z filtrowaniem wg typu incydentu.
 * Aktywne filtry sterują widocznością pinezek.
 * TODO: zastąpić Leafletem po zakończeniu hackathonu.
 */
export const AdminMapPlaceholder = () => {
  // Domyślnie wszystkie typy aktywne
  const [activeFilters, setActiveFilters] = useState<Set<IncidentType>>(
    new Set<IncidentType>(['crime', 'violation', 'false_alarm', 'completed']),
  );

  const toggleFilter = (type: IncidentType) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  const visiblePins = MAP_PINS.filter((pin) => activeFilters.has(pin.type));

  return (
    <div className="space-y-2">
      {/* Obszar mapy */}
      <div
        className="relative w-full rounded-xl overflow-hidden"
        style={{ height: '260px', backgroundColor: '#1e2a3a' }}
      >
        {/* Siatka — wizualny placeholder tła mapy */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* Kontur "centrum miasta" */}
        <div className="absolute inset-0 flex items-center justify-center opacity-15 pointer-events-none">
          <div className="w-40 h-24 border border-blue-400 rounded" />
        </div>

        {/* Pinezki filtrowane */}
        {visiblePins.map((pin) => {
          const color = TYPE_COLOR[pin.type];
          return (
            <div
              key={pin.id}
              className="absolute flex items-center justify-center w-8 h-8 rounded-full shadow-lg cursor-pointer hover:scale-110 transition-transform duration-150 -translate-x-1/2 -translate-y-1/2"
              style={{
                top: pin.top,
                left: pin.left,
                backgroundColor: color,
                boxShadow: `0 0 12px ${color}60`,
              }}
              title={pin.type}
            >
              <span className="text-white text-xs font-bold">{pin.icon}</span>
            </div>
          );
        })}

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

      {/* Legenda z filtrami klikalnymi */}
      <div className="flex items-center gap-3 flex-wrap">
        {LEGEND_ITEMS.map((item) => {
          const isActive = activeFilters.has(item.type);
          const color = TYPE_COLOR[item.type];
          return (
            <button
              key={item.type}
              onClick={() => toggleFilter(item.type)}
              className={`flex items-center gap-1.5 transition-opacity duration-150 ${isActive ? 'opacity-100' : 'opacity-40'}`}
            >
              <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
              <span className="text-muted text-xs">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
