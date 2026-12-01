'use client';

import { useEffect, type ReactNode } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Tytuł wyświetlany w nagłówku modala — opcjonalny */
  title?: string;
  children: ReactNode;
  /** Szerokość modala — domyślnie md (448px) */
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<ModalProps['size']>, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
};

/**
 * Reużywalny modal z overlay.
 * Zamykanie: przycisk X, kliknięcie w overlay lub klawisz Escape.
 * Focus trap nie zaimplementowany — do dodania przed produkcją.
 */
export const Modal = ({ isOpen, onClose, title, children, size = 'md' }: ModalProps) => {
  // Blokujemy scroll body gdy modal otwarty
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Zamykanie Escape — osobny listener żeby nie blokować innych skrótów
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    // Overlay — kliknięcie poza modalem zamyka
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
      onClick={onClose}
    >
      {/* Karta modala — stopPropagation żeby kliknięcie w kartę nie zamknęło */}
      <div
        className={`
          relative w-full ${SIZE_CLASSES[size]}
          bg-city-elevated rounded-xl border border-city-border
          shadow-2xl
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nagłówek — opcjonalny */}
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-city-border">
            <h2 className="text-white font-semibold text-base">{title}</h2>
            <button
              onClick={onClose}
              className="text-muted hover:text-white transition-colors p-1"
              aria-label="Zamknij modal"
            >
              <CloseIcon />
            </button>
          </div>
        )}

        {/* Treść */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
