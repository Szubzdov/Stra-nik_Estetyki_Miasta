'use client';

import { useEffect, useState } from 'react';

interface SuccessToastProps {
  message?: string;
  /** ms do automatycznego zamknięcia, domyślnie 5000 */
  duration?: number;
  onDismiss: () => void;
}

/**
 * Zielony toast sukcesu z auto-dismiss po 5 sekundach.
 * Pojawia się w lewym dolnym rogu z animacją slide-in.
 */
export function SuccessToast({
  message = 'Film został pomyślnie przesłany',
  duration = 5000,
  onDismiss,
}: SuccessToastProps) {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    // Animacja wejścia
    requestAnimationFrame(() => setVisible(true));

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
    }, 50);

    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onDismiss, 300);
    }, duration);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [duration, onDismiss]);

  return (
    <div
      className={`
        fixed bottom-6 left-6 z-50 w-[360px]
        rounded-2xl bg-[#0a1f0f] border border-green-500/30
        shadow-[0_8px_32px_rgba(34,197,94,0.2)]
        transition-all duration-300
        ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
      `}
    >
      {/* Ciemno-zielony progress bar na górze */}
      <div className="h-0.5 rounded-t-2xl bg-green-900/60 overflow-hidden">
        <div
          className="h-full bg-green-500 transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-start gap-3 p-4">
        {/* Ikona */}
        <div className="shrink-0 w-9 h-9 rounded-xl bg-green-500/15 flex items-center justify-center mt-0.5">
          <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        {/* Treść */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-green-400">Przesłano pomyślnie</p>
          <p className="text-sm text-white/60 mt-0.5 leading-snug">{message}</p>
        </div>

        {/* Przycisk zamknięcia */}
        <button
          onClick={() => { setVisible(false); setTimeout(onDismiss, 300); }}
          className="shrink-0 text-white/30 hover:text-white/60 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
