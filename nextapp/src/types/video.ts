/**
 * Model danych systemu analizy wideo "Strażnik Estetyki Miasta".
 * Encje zaprojektowane pod późniejsze podpięcie backendu / bazy danych.
 */

/** Typ incydentu wykrywanego na filmie */
export type IncidentType =
  | 'graffiti'
  | 'infrastructure_damage'
  | 'illegal_waste'
  | 'road_accident'
  | 'fight_violence'
  | 'other';

/** Priorytet zgłoszenia — critical wymaga natychmiastowej reakcji */
export type IncidentPriority = 'low' | 'medium' | 'high' | 'critical';

/** Status administracyjny zgłoszenia */
export type ReportStatus =
  | 'pending'
  | 'in_progress'
  | 'false_alarm'
  | 'intervention_completed';

/** Status przetwarzania po stronie backendu */
export type ProcessingStatus =
  | 'uploaded'
  | 'compressing'
  | 'analyzing'
  | 'completed'
  | 'failed';

/**
 * Punkt obserwacji / kamera monitorująca.
 * Odpowiada fizycznej kamerze w Kielcach.
 */
export interface CameraLocation {
  id: string;
  name: string;
  street: string;
  area: string;
  description: string;
  city: string;
  cameraCode: string;
  /** Placeholder — do uzupełnienia po integracji z GIS */
  latitude: number | null;
  longitude: number | null;
  active: boolean;
}

/**
 * Zgłoszenie wideo — główna encja systemu.
 * Tworzona w momencie uploadu przez anonimowego użytkownika.
 */
export interface VideoReport {
  id: string;
  videoUrl: string;
  originalFileName: string;
  uploadedAt: string; // ISO 8601
  locationId: string;
  status: ReportStatus;
  processingStatus: ProcessingStatus;
  /** Rozmiar oryginału w bajtach — zapamiętujemy do logów */
  originalSizeBytes: number;
  /** Rozmiar po kompresji — null dopóki kompresja nie zakończona */
  compressedSizeBytes: number | null;
  thumbnailUrl: string | null;
  /** Czas trwania w sekundach */
  duration: number | null;
  aiAnalysisId: string | null;
}

/**
 * Wynik analizy AI klatka po klatce.
 * Jeden raport może mieć wiele analiz (różne momenty zdarzenia).
 */
export interface IncidentAnalysis {
  id: string;
  reportId: string;
  incidentType: IncidentType;
  description: string;
  priority: IncidentPriority;
  /** Pewność klasyfikacji 0–100 */
  confidence: number;
  /** Czy AI podejrzewa popełnienie wykroczenia / przestępstwa */
  suspectedOffense: boolean;
  /** Czy istnieje zagrożenie zdrowia lub życia */
  healthRisk: boolean;
  /** Czy AI sugeruje kontakt ze służbami */
  requiresServices: boolean;
  recommendedActions: string[];
  detectedObjects: string[];
  /** Czas początku zdarzenia w filmie (sekundy) */
  eventStartTime: number;
  /** Czas końca zdarzenia (sekundy) — null jeśli nieznany */
  eventEndTime: number | null;
  framesAnalyzed: number;
  createdAt: string;
}

/**
 * Alert krytyczny — tworzony gdy analysis.priority === 'critical'.
 * Wymaga potwierdzenia przez admina.
 */
export interface CriticalIncidentAlert {
  id: string;
  reportId: string;
  analysisId: string;
  /** Czy modal jest aktualnie otwarty */
  isOpen: boolean;
  acknowledgedAt: string | null;
  acknowledgedBy: string | null;
  severity: IncidentPriority;
  createdAt: string;
}

/**
 * Raport admina — metadane po weryfikacji zgłoszenia.
 * Edytowalne przez administratora.
 */
export interface AdminReport {
  id: string;
  reportId: string;
  editedDescription: string;
  finalClassification: IncidentType;
  finalPriority: IncidentPriority;
  adminStatus: ReportStatus;
  notes: string;
  updatedAt: string;
}

/** Polskie etykiety typów incydentów */
export const INCIDENT_TYPE_LABEL: Record<IncidentType, string> = {
  graffiti:              'Graffiti',
  infrastructure_damage: 'Uszkodzona infrastruktura',
  illegal_waste:         'Nielegalne odpady',
  road_accident:         'Wypadek drogowy',
  fight_violence:        'Bójka / przemoc',
  other:                 'Inne',
};

/** Polskie etykiety priorytetów */
export const PRIORITY_LABEL: Record<IncidentPriority, string> = {
  low:      'Niski',
  medium:   'Średni',
  high:     'Wysoki',
  critical: 'Krytyczny',
};

/** Polskie etykiety statusów */
export const REPORT_STATUS_LABEL: Record<ReportStatus, string> = {
  pending:                'W oczekiwaniu',
  in_progress:            'W trakcie',
  false_alarm:            'Fałszywy alarm',
  intervention_completed: 'Interwencja zakończona',
};

/** Polskie etykiety statusów przetwarzania */
export const PROCESSING_STATUS_LABEL: Record<ProcessingStatus, string> = {
  uploaded:    'Przesłano',
  compressing: 'Kompresowanie',
  analyzing:   'Analiza AI',
  completed:   'Zakończono',
  failed:      'Błąd',
};
