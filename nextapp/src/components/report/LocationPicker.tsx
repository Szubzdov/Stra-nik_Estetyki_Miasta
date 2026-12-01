'use client';

import { useState } from 'react';

interface LocationPickerProps {
  onLocationSet: (location: string) => void;
}

type LocationState = 'idle' | 'loading' | 'success' | 'error';

/**
 * Przycisk pobierania lokalizacji z przeglądarki (Geolocation API).
 * Po sukcesie: wyświetla współrzędne jako disabled input.
 * Fallback: komunikat błędu gdy użytkownik odmówi dostępu.
 */
export const LocationPicker = ({ onLocationSet }: LocationPickerProps) => {
  const [state, setState] = useState<LocationState>('idle');
  const [locationText, setLocationText] = useState('');

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setState('error');
      return;
    }

    setState('loading');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // Wyświetlamy współrzędne — w Bloku 8 można dodać reverse geocoding
        const coords = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
        setLocationText(coords);
        onLocationSet(coords);
        setState('success');
      },
      () => {
        // Użytkownik odmówił lub błąd GPS
        setState('error');
      },
      { timeout: 10_000, maximumAge: 60_000 },
    );
  };

  return (
    <div className="space-y-2">
      {/* Przycisk pobierania */}
      {state !== 'success' && (
        <button
          type="button"
          onClick={handleGetLocation}
          disabled={state === 'loading'}
          className="
            flex items-center gap-2 w-full py-2.5 px-4 rounded-xl
            border border-[rgba(255,255,255,0.2)] text-secondary hover:text-white
            hover:border-[rgba(255,255,255,0.4)] transition-colors duration-200
            disabled:opacity-60 disabled:cursor-not-allowed text-sm
          "
        >
          <PinIcon />
          {state === 'loading' ? 'Pobieranie...' : 'Pobierz moją lokalizację'}
        </button>
      )}

      {/* Wynik — disabled input ze współrzędnymi */}
      {state === 'success' && (
        <div className="relative">
          <input
            type="text"
            value={locationText}
            disabled
            className="
              w-full py-2.5 px-4 pr-10 rounded-xl text-sm
              bg-city-elevated border border-green-500/40
              text-green-400 cursor-not-allowed
            "
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400">
            <CheckIcon />
          </span>
        </div>
      )}

      {state === 'error' && (
        <p className="text-red-400 text-xs">
          Nie udało się pobrać lokalizacji. Sprawdź uprawnienia przeglądarki.
        </p>
      )}
    </div>
  );
};

const PinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
