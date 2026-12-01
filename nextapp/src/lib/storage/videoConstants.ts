/**
 * Stałe walidacji wideo — bezpieczne do importu po stronie klienta (bez Node.js API).
 */
export const ACCEPTED_VIDEO_MIME_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
export const MAX_FILE_SIZE_BYTES = 500 * 1024 * 1024;
