'use client';

import { CAMERA_LOCATIONS, formatCameraLabel } from '@/constants/cameras';

interface LocationSelectProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

/**
 * Select lokalizacji / kamery — 20 punktów obserwacji z Kielc.
 * Gotowy do podpięcia pod dynamiczne dane z API.
 */
export function LocationSelect({ value, onChange, error }: LocationSelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-white/70 uppercase tracking-wider">
        Lokalizacja kamery <span className="text-red-400">*</span>
      </label>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`
          w-full px-4 py-3 rounded-xl
          bg-white/5 border text-white
          text-sm appearance-none cursor-pointer
          transition-colors outline-none
          ${error
            ? 'border-red-500 focus:border-red-400'
            : 'border-white/10 focus:border-city-accent hover:border-white/20'
          }
        `}
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23ffffff60'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '20px', paddingRight: '44px' }}
      >
        <option value="" className="bg-city-card text-white/50">
          — Wybierz lokalizację kamery —
        </option>
        {CAMERA_LOCATIONS.map((cam) => (
          <option key={cam.id} value={cam.id} className="bg-city-card text-white">
            [{cam.cameraCode}] {formatCameraLabel(cam)}
          </option>
        ))}
      </select>

      {error && (
        <p className="text-xs text-red-400 mt-0.5">{error}</p>
      )}

      {value && (
        <div className="mt-1 px-3 py-2 rounded-lg bg-city-accent/10 border border-city-accent/20">
          {(() => {
            const cam = CAMERA_LOCATIONS.find((c) => c.id === value);
            return cam ? (
              <p className="text-xs text-city-accent">
                <span className="font-mono">{cam.cameraCode}</span>
                {' · '}
                {cam.street}, {cam.city}
              </p>
            ) : null;
          })()}
        </div>
      )}
    </div>
  );
}
