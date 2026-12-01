'use client';

import { useState } from 'react';

import { ImageUpload } from './ImageUpload';
import { LocationPicker } from './LocationPicker';

interface ReportFormProps {
  userName: string;
  onSubmit: (file: File | null, location: string) => void;
}

/**
 * Formularz zgłoszenia incydentu dla użytkownika.
 * Tylko trzy elementy: upload zdjęcia, lokalizacja, przycisk zgłoś.
 * Celowo bez pól tekstowych — AI analizuje zdjęcie (Blok 8).
 */
export const ReportForm = ({ userName, onSubmit }: ReportFormProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [location, setLocation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setIsSubmitting(true);

    // TODO: zastąpić prawdziwym API w Bloku 8
    setTimeout(() => {
      onSubmit(selectedFile, location);
      setIsSubmitting(false);
      setSubmitted(true);

      // Reset formularza po chwili
      setTimeout(() => setSubmitted(false), 3000);
    }, 500);
  };

  return (
    <div className="space-y-4">
      {/* Nagłówek powitalny */}
      <div className="text-center mb-2">
        <div className="w-16 h-16 rounded-full bg-city-accent mx-auto mb-3 flex items-center justify-center text-2xl font-bold text-white">
          {userName.charAt(0).toUpperCase()}
        </div>
        <p className="text-secondary text-sm leading-snug">
          <span className="text-white font-medium">{userName}</span>, zgłoś problem<br />
          związany ze swoim otoczeniem
        </p>
      </div>

      {/* Upload zdjęcia */}
      <ImageUpload onFileSelect={setSelectedFile} />

      {/* Lokalizacja */}
      <LocationPicker onLocationSet={setLocation} />

      {/* Przycisk zgłoś */}
      {submitted ? (
        <div className="w-full py-3 rounded-xl bg-green-700/30 border border-green-500/40 text-green-400 text-sm font-medium text-center">
          ✓ Zgłoszenie wysłane!
        </div>
      ) : (
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting || !selectedFile}
          className="
            w-full py-3 px-4 rounded-xl
            bg-[#16a34a] hover:bg-green-500
            text-white font-semibold text-sm
            transition-colors duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
          "
        >
          {isSubmitting ? 'Wysyłanie...' : 'Zgłoś Incydent'}
        </button>
      )}

      {!selectedFile && (
        <p className="text-muted text-xs text-center">
          Dodaj zdjęcie aby wysłać zgłoszenie
        </p>
      )}
    </div>
  );
};
