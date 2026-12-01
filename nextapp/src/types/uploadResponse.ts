import type { IncidentType, IncidentPriority } from "./video";

/** Wynik analizy AI zwracany przez Next.js do frontendu */
export interface UploadAnalysis {
  detected: boolean;
  framesAnalyzed: number;
  incidentType: IncidentType;
  /** Oryginalny polski typ z modelu */
  incidentTypePl: string;
  priority: IncidentPriority;
  /** Oryginalny polski priorytet z modelu */
  priorityPl: string;
  /** Pewność klasyfikacji 0–100 */
  confidence: number;
  description: string;
  detectedObjects: string[];
  recommendedActions: string;
  services: string[];
}

/** Odpowiedź POST /api/upload */
export interface UploadResponse {
  success: boolean;
  videoId: string;
  fileName: string;
  filePath: string;
  cameraName: string;
  analysis: UploadAnalysis | null;
  analysisError: string | null;
  /** @deprecated Użyj videoId */
  reportId: string;
  report: {
    id: string;
    videoUrl: string;
    originalFileName: string;
    uploadedAt: string;
    locationId: string;
    sourceMode: string;
    status: string;
    processingStatus: string;
    originalSizeBytes: number;
    compressedSizeBytes: number | null;
    thumbnailUrl: string | null;
    duration: number | null;
    aiAnalysisId: string | null;
  };
}
