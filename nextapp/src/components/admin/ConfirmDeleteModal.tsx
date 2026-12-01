'use client';

import { useEffect } from 'react';

interface ConfirmDeleteModalProps {
  reportId: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Modal potwierdzenia usunięcia zgłoszenia.
 * Blokuje interakcję z resztą UI przez overlay.
 */
export function ConfirmDeleteModal({ reportId, onConfirm, onCancel }: ConfirmDeleteModalProps) {
  // Zamknij na Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onCancel]);

  return (
    <div className="modal-overlay fixed inset-0 flex items-center justify-center p-4">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onCancel} />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-city-card border border-white/10 shadow-2xl p-6 flex flex-col gap-5">
        {/* Ikona ostrzeżenia */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <div>
            <p className="text-white font-semibold text-base">Usuń zgłoszenie</p>
            <p className="text-white/40 text-sm font-mono mt-0.5">{reportId}</p>
          </div>
        </div>

        {/* Treść */}
        <p className="text-white/60 text-sm leading-relaxed">
          Czy na pewno chcesz usunąć to zgłoszenie? Operacja jest <strong className="text-white/80">nieodwracalna</strong> — film, analiza AI i historia zostaną trwale usunięte z systemu.
        </p>

        {/* Przyciski */}
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white hover:border-white/20 text-sm transition-colors"
          >
            Anuluj
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-colors"
          >
            Usuń zgłoszenie
          </button>
        </div>
      </div>
    </div>
  );
}
