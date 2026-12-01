'use client';

import { Modal } from '@/components/ui/Modal';

interface DeleteModalProps {
  isOpen: boolean;
  incidentTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Modal potwierdzenia usunięcia raportu.
 * Odwzorowanie obrazka 1: ikona worka (amber), ostrzeżenie, nazwa incydentu bold.
 */
export const DeleteModal = ({ isOpen, incidentTitle, onConfirm, onCancel }: DeleteModalProps) => (
  <Modal isOpen={isOpen} onClose={onCancel} size="sm">
    <div className="text-center space-y-4">

      {/* Ikona ostrzeżenia */}
      <div className="w-14 h-14 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-2xl">
        🗑️
      </div>

      {/* Nagłówek */}
      <div>
        <h2 className="text-white font-semibold text-base mb-1">
          Potwierdź usunięcie raportu
        </h2>
        <p className="text-amber-400 text-xs flex items-center justify-center gap-1">
          ⚠ Czy na pewno chcesz usunąć ten raport?
        </p>
        <p className="text-muted text-xs mt-1">Operacja jest niepodwracalna.</p>
      </div>

      {/* Nazwa incydentu */}
      <div className="bg-city-bg rounded-lg px-4 py-2.5 border border-city-border">
        <p className="text-white font-semibold text-sm">{incidentTitle}</p>
      </div>

      {/* Przyciski */}
      <div className="flex gap-3 pt-1">
        <button
          onClick={onCancel}
          className="
            flex-1 py-2.5 rounded-xl border border-city-border
            text-secondary hover:text-white hover:border-[rgba(255,255,255,0.3)]
            text-sm font-medium transition-colors
          "
        >
          Anuluj
        </button>
        <button
          onClick={onConfirm}
          className="
            flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500
            text-white text-sm font-semibold transition-colors
          "
        >
          Usuń
        </button>
      </div>
    </div>
  </Modal>
);
