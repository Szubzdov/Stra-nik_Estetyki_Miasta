/**
 * Kompletne typy domeny dla systemu "Strażnik Estetyki Miasta".
 * Wszystkie interfejsy używane w całej aplikacji — UI, API, mock data.
 */

/** Główny typ incydentu — determinuje kolor i priorytet obsługi */
export type IncidentType = 'crime' | 'violation' | 'false_alarm' | 'completed';

/** Podtyp incydentu — uszczegóławia rodzaj zdarzenia */
export type IncidentSubtype =
  | 'graffiti'
  | 'waste'
  | 'accident'
  | 'theft'
  | 'fight'
  | 'infrastructure'
  | 'other';

/** Priorytet obsługi — determinuje kolejność w kolejce */
export type Priority = 'high' | 'medium' | 'low';

/** Status zgłoszenia w obiegu pracy */
export type Status = 'pending' | 'in_progress' | 'completed' | 'false_alarm';

/** Wynik analizy AI — zapisywany razem z incydentem */
export interface AiAnalysis {
  /** Tekst wygenerowany przez Gemma4 Vision */
  description: string;
  /** Wykryte obiekty na zdjęciu */
  detectedObjects: string[];
  /** Czy AI sugeruje wezwanie służb ratunkowych */
  suggestEmergency: boolean;
  /** Pewność klasyfikacji w procentach (0-100) */
  confidence: number;
}

/** Lokalizacja incydentu — adres lub współrzędne GPS */
export interface Location {
  address: string;
  /** Szerokość geograficzna — nullable gdy tylko adres */
  lat: number | null;
  /** Długość geograficzna — nullable gdy tylko adres */
  lng: number | null;
  /** Dzielnica lub dzielnica miasta */
  district?: string;
}

/** Główny interfejs incydentu — używany w całej aplikacji */
export interface Incident {
  id: string;
  type: IncidentType;
  subtype: IncidentSubtype;
  priority: Priority;
  status: Status;
  title: string;
  description: string;
  /** Wynik analizy AI — null gdy jeszcze nie analizowany */
  aiAnalysis: AiAnalysis | null;
  location: Location;
  /** URL do zdjęcia — null gdy brak zdjęcia */
  imageUrl: string | null;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  /** ID użytkownika który zgłosił */
  userId: string;
  /** ID admina przypisanego do obsługi — null gdy nieprzypisany */
  assignedTo: string | null;
}

/** Użytkownik systemu — admin lub zwykły zgłaszający */
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  /** URL avatara — null gdy brak */
  avatarUrl: string | null;
}
