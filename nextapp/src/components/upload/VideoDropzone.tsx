'use client';

import { useCallback, useRef, useState } from 'react';
import { ACCEPTED_VIDEO_MIME_TYPES, MAX_FILE_SIZE_BYTES } from '@/lib/storage/videoConstants';

interface VideoDropzoneProps {
  file: File | null;
  onFile: (file: File) => void;
  error?: string;
}

const ACCEPTED_EXTENSIONS = '.mp4,.webm,.mov';
const MAX_MB = Math.round(MAX_FILE_SIZE_BYTES / 1024 / 1024);

/**
 * Strefa drag-and-drop do przesyłania pliku wideo.
 * Waliduje typ i rozmiar po stronie UI przed wysłaniem.
 */
export function VideoDropzone({ file, onFile, error }: VideoDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const validateAndSetFile = useCallback(
    (f: File) => {
      setLocalError(null);

      if (!ACCEPTED_VIDEO_MIME_TYPES.includes(f.type)) {
        setLocalError('Nieobsługiwany format. Przesyłaj pliki MP4, WebM lub MOV.');
        return;
      }

      if (f.size > MAX_FILE_SIZE_BYTES) {
        setLocalError(`Plik jest zbyt duży. Maksimum: ${MAX_MB} MB.`);
        return;
      }

      onFile(f);
    },
    [onFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) validateAndSetFile(dropped);
    },
    [validateAndSetFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0];
      if (selected) validateAndSetFile(selected);
    },
    [validateAndSetFile]
  );

  const displayError = localError ?? error;

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-white/70 uppercase tracking-wider">
        Film wideo <span className="text-red-400">*</span>
      </label>

      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          relative flex flex-col items-center justify-center
          min-h-[260px] rounded-2xl border-2 border-dashed
          cursor-pointer select-none transition-all duration-200
          ${isDragging
            ? 'border-city-accent bg-city-accent/10 scale-[1.01]'
            : file
            ? 'border-green-500/50 bg-green-500/5'
            : displayError
            ? 'border-red-500/50 bg-red-500/5'
            : 'border-white/15 bg-white/2 hover:border-white/30 hover:bg-white/5'
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_EXTENSIONS}
          onChange={handleChange}
          className="hidden"
        />

        {file ? (
          /* Stan: plik wybrany */
          <div className="flex flex-col items-center gap-4 p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-green-500/15 flex items-center justify-center">
              <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
              </svg>
            </div>
            <div>
              <p className="text-white font-semibold text-lg truncate max-w-[320px]">{file.name}</p>
              <p className="text-white/50 text-sm mt-1">{formatSize(file.size)}</p>
            </div>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
              className="text-xs text-city-accent hover:text-white/60 transition-colors underline"
            >
              Zmień plik
            </button>
          </div>
        ) : (
          /* Stan: brak pliku */
          <div className="flex flex-col items-center gap-4 p-10 text-center">
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-colors
              ${isDragging ? 'bg-city-accent/20' : 'bg-white/5'}`}>
              <svg className={`w-10 h-10 transition-colors ${isDragging ? 'text-city-accent' : 'text-white/30'}`}
                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
              </svg>
            </div>

            <div>
              <p className="text-white text-lg font-semibold">
                {isDragging ? 'Upuść plik tutaj' : 'Przeciągnij film tutaj'}
              </p>
              <p className="text-white/40 text-sm mt-1">lub kliknij, aby wybrać plik</p>
            </div>

            <div className="flex items-center gap-3 text-xs text-white/30 mt-2">
              <span>MP4</span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span>WebM</span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span>MOV</span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span>Maks. {MAX_MB} MB</span>
            </div>
          </div>
        )}
      </div>

      {displayError && (
        <p className="text-xs text-red-400">{displayError}</p>
      )}
    </div>
  );
}
