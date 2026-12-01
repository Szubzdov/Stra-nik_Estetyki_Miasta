'use client';

import { useState, useRef, type DragEvent, type ChangeEvent } from 'react';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface ImageUploadProps {
  onFileSelect: (file: File | null) => void;
}

/**
 * Pole upload zdjęcia z obsługą drag & drop.
 * Po wybraniu pliku: podgląd miniatury + przycisk usunięcia.
 * Walidacja: typ MIME + rozmiar po stronie klienta.
 */
export const ImageUpload = ({ onFileSelect }: ImageUploadProps) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndSet = (file: File) => {
    setError(null);

    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      setError('Akceptowane formaty: JPG, PNG, WebP');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('Plik za duży — maksymalnie 10 MB');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    onFileSelect(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files[0];
    if (file) validateAndSet(file);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) validateAndSet(file);
  };

  const handleRemove = () => {
    setPreview(null);
    setError(null);
    onFileSelect(null);
    // Reset inputu żeby można było wybrać ten sam plik ponownie
    if (inputRef.current) inputRef.current.value = '';
  };

  if (preview) {
    return (
      <div className="relative rounded-xl overflow-hidden border border-city-border">
        <img
          src={preview}
          alt="Podgląd zdjęcia"
          className="w-full h-48 object-cover"
        />
        <button
          onClick={handleRemove}
          className="absolute top-2 right-2 w-7 h-7 bg-red-600 hover:bg-red-500 rounded-full flex items-center justify-center text-white text-sm font-bold transition-colors"
          aria-label="Usuń zdjęcie"
        >
          ✕
        </button>
      </div>
    );
  }

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        className={`
          flex flex-col items-center justify-center gap-3 p-6 rounded-xl cursor-pointer
          border-2 border-dashed transition-colors duration-200
          ${isDragging
            ? 'border-city-accent bg-city-accent/10'
            : 'border-[rgba(255,255,255,0.3)] hover:border-[rgba(255,255,255,0.5)] bg-city-elevated/50'
          }
        `}
      >
        <CameraIcon />
        <p className="text-secondary text-sm text-center">
          Przeciągnij zdjęcie lub kliknij
        </p>
        <p className="text-muted text-xs">JPG, PNG, WebP · max 10 MB</p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleInputChange}
        className="hidden"
        aria-hidden="true"
      />

      {error && (
        <p className="mt-2 text-red-400 text-xs">{error}</p>
      )}
    </div>
  );
};

const CameraIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);
