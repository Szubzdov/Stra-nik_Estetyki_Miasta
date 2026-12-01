/**
 * Video Storage — obsługa lokalnego zapisu plików wideo.
 *
 * Pipeline po uploadzie:
 *   1. Odbiór pliku w API route
 *   2. Zapis oryginału (tymczasowy)
 *   3. Kompresja przez FFmpeg (TODO: podpięcie)
 *   4. Zapis skompresowanego pliku jako finalnego
 *   5. Zapis metadanych do store'u
 *
 * TODO: Podpiąć FFmpeg dla etapu kompresji.
 *       Referencja: examples/snippet.ipynb
 */

import { writeFile, mkdir } from "fs/promises";
import path from "path";
export {
  ACCEPTED_VIDEO_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
} from "./videoConstants";
import {
  ACCEPTED_VIDEO_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
} from "./videoConstants";

/** Katalog docelowy dla przesłanych wideo (względny od CWD procesu Node.js) */
const UPLOAD_DIR = path.join(process.cwd(), "public", "videos", "uploads");

export interface StoredVideoMeta {
  storedFileName: string;
  storedPath: string;
  publicUrl: string;
  originalName: string;
  originalSizeBytes: number;
  /** Null dopóki kompresja nie zakończona */
  compressedSizeBytes: number | null;
  mimeType: string;
}

/**
 * Zapisuje przesłany plik wideo na dysku.
 * Zwraca metadane zapisanego pliku.
 *
 * TODO: Po zapisie uruchomić etap kompresji FFmpeg zanim zwrócimy publicUrl.
 */
export async function storeVideoFile(
  fileBuffer: Buffer,
  originalName: string,
  mimeType: string,
  reportId: string,
): Promise<StoredVideoMeta> {
  // Tworzymy katalog jeśli nie istnieje
  await mkdir(UPLOAD_DIR, { recursive: true });

  const ext = originalName.split(".").pop() ?? "mp4";
  const storedFileName = `${reportId}_${Date.now()}.${ext}`;
  const storedPath = path.join(UPLOAD_DIR, storedFileName);
  const publicUrl = `/videos/uploads/${storedFileName}`;

  await writeFile(storedPath, fileBuffer);

  return {
    storedFileName,
    storedPath,
    publicUrl,
    originalName,
    originalSizeBytes: fileBuffer.byteLength,
    compressedSizeBytes: null, // uzupełni etap kompresji
    mimeType,
  };
}

/**
 * Etap kompresji — placeholder dla FFmpeg.
 *
 * Docelowy pipeline FFmpeg:
 *   ffmpeg -i input.mp4 \
 *     -vcodec libx264 \
 *     -crf 23 \           # jakość (18=lossless, 28=agresywna kompresja)
 *     -preset medium \    # prędkość vs kompresja
 *     -vf scale=-2:720 \  # skalowanie do 720p jeśli wyżej
 *     -acodec aac \
 *     -b:a 128k \
 *     output_compressed.mp4
 *
 * TODO: Uruchomić przez child_process.exec lub bibliotekę fluent-ffmpeg.
 *
 * @returns Ścieżka do skompresowanego pliku
 */
export async function compressVideo(
  inputPath: string,
  outputPath: string,
): Promise<{ success: boolean; compressedSizeBytes: number | null }> {
  // Mock — w docelowej implementacji: wywołanie FFmpeg
  console.log(`[compression] TODO: compress ${inputPath} -> ${outputPath}`);

  // Symulujemy "kompresję" — zwracamy rozmiar oryginału jako placeholder
  return {
    success: false, // false = kompresja nie wykonana (mock)
    compressedSizeBytes: null,
  };
}

/**
 * Waliduje plik wideo przed zapisem.
 */
const MAX_VIDEO_SIZE_BYTES = 250 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime", // MOV
]);

const ALLOWED_EXTENSIONS = new Set(["mp4", "webm", "mov"]);

function getExtension(fileName: string) {
  const parts = fileName.toLowerCase().split(".");
  return parts.length > 1 ? (parts.pop() ?? "") : "";
}

export function validateVideoFile(
  mimeType: string,
  size: number,
  fileName?: string,
) {
  if (!size || size <= 0) {
    return {
      valid: false,
      error: "Plik jest pusty.",
    };
  }

  if (size > MAX_VIDEO_SIZE_BYTES) {
    return {
      valid: false,
      error: "Plik jest zbyt duży.",
    };
  }

  const normalizedMime = (mimeType || "").split(";")[0].trim().toLowerCase();
  const extension = fileName ? getExtension(fileName) : "";

  const mimeAllowed = ALLOWED_MIME_TYPES.has(normalizedMime);
  const extensionAllowed = ALLOWED_EXTENSIONS.has(extension);

  if (!mimeAllowed && !extensionAllowed) {
    return {
      valid: false,
      error: "Nieobsługiwany format pliku. Akceptowane: MP4, WebM, MOV.",
    };
  }

  return { valid: true };
}
