import type { IncidentAnalysis, IncidentType, IncidentPriority } from '@/types/video';

/**
 * Mock AI pipeline — symuluje analizę wideo klatka po klatce.
 *
 * Architektura przygotowana pod podpięcie prawdziwego modelu AI (np. gemma4:small
 * z examples/snippet.ipynb). Każda funkcja ma jasno zdefiniowane wejście/wyjście
 * zgodne z docelowym API backendu.
 *
 * TODO: Zastąpić mock prawdziwym wywołaniem modelu:
 *   - backend: POST /api/analyze { videoPath, reportId }
 *   - model: gemma4:small lub inny model multimodalny
 *   - wynik: IncidentAnalysis
 */

/** Parametry analizy przekazywane do pipeline'u */
export interface AnalysisPipelineInput {
  reportId: string;
  videoPath: string;
  /** Czas trwania w sekundach */
  duration: number;
  /** Rozmiar pliku w bajtach */
  fileSizeBytes: number;
}

/** Etap analizy — do komunikacji stanu w UI */
export type AnalysisStage =
  | 'queued'
  | 'extracting_frames'
  | 'running_model'
  | 'classifying'
  | 'generating_report'
  | 'completed'
  | 'failed';

export interface AnalysisProgress {
  stage: AnalysisStage;
  progress: number; // 0-100
  message: string;
}

/** Symuluje opóźnienie sieciowe / obliczeniowe */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Losuje z tablicy — helper dla mock danych.
 */
function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Generuje realistyczny wynik analizy AI dla danego wideo.
 * W docelowym systemie ta funkcja wywołuje backend / model ML.
 */
export function generateMockAnalysis(input: AnalysisPipelineInput): IncidentAnalysis {
  const incidentTypes: IncidentType[] = [
    'fight_violence',
    'road_accident',
    'graffiti',
    'illegal_waste',
    'infrastructure_damage',
    'other',
  ];

  const priorities: IncidentPriority[] = ['low', 'medium', 'high', 'critical'];

  const incidentType = pickRandom(incidentTypes);
  const priority = pickRandom(priorities);
  const confidence = Math.floor(60 + Math.random() * 38); // 60-98

  const eventStartTime = Math.floor(Math.random() * (input.duration * 0.3));
  const eventEndTime = Math.min(
    eventStartTime + Math.floor(5 + Math.random() * 30),
    input.duration
  );

  const framesAnalyzed = Math.floor((input.duration * 30 * 0.6) + Math.random() * 100);

  // Opisy per typ incydentu
  const descriptions: Record<IncidentType, string> = {
    fight_violence: `Na nagraniu zarejestrowano aktywną konfrontację fizyczną między osobami. Zdarzenie rozpoczyna się w ${eventStartTime}s. Widoczne są gesty agresji i kontakt fizyczny. Obecność świadków potwierdzona.`,
    road_accident: `Zarejestrowano kolizję drogową z udziałem ${Math.floor(1 + Math.random() * 3)} pojazdów. Zdarzenie w ${eventStartTime}s. Pojazdy unieruchomione. Brak informacji o stanie osób.`,
    graffiti: `Osoba dokonuje naniesienia graffiti na elewację budynku. Zdarzenie trwa od ${eventStartTime}s. Osoba używa aerozolu i oddala się po zakończeniu.`,
    illegal_waste: `Zarejestrowano nielegalne wyrzucenie odpadów poza wyznaczonym miejscem. Zdarzenie od ${eventStartTime}s. Osoba pozostawia worki i odchodzi.`,
    infrastructure_damage: `Wykryto uszkodzenie elementu infrastruktury miejskiej. Możliwe zniszczenie celowe lub wypadek. Czas zdarzenia: ${eventStartTime}s.`,
    other: `Na nagraniu zarejestrowano zdarzenie wymagające weryfikacji. Analiza automatyczna nie zdołała jednoznacznie sklasyfikować incydentu. Zalecana ręczna ocena.`,
  };

  const detectedObjectsMap: Record<IncidentType, string[]> = {
    fight_violence: ['osoby (2-4)', 'aktywny kontakt fizyczny', 'chodnik / plac'],
    road_accident: ['pojazdy', 'skrzyżowanie', 'droga publiczna'],
    graffiti: ['1 osoba', 'aerozol / spray', 'ściana budynku'],
    illegal_waste: ['1-2 osoby', 'worki ze śmieciami', 'teren zielony / chodnik'],
    infrastructure_damage: ['element infrastruktury', 'potencjalne uszkodzenie'],
    other: ['nieznane obiekty'],
  };

  const actionsMap: Record<IncidentType, string[]> = {
    fight_violence: ['Powiadomienie Policji', 'Zabezpieczenie nagrania', 'Monitorowanie przez sąsiednie kamery'],
    road_accident: ['Wezwanie pogotowia', 'Powiadomienie drogówki', 'Zabezpieczenie miejsca'],
    graffiti: ['Powiadomienie Straży Miejskiej', 'Dokumentacja zniszczeń', 'Przekazanie do właściciela'],
    illegal_waste: ['Przekazanie do Straży Miejskiej', 'Identyfikacja osoby', 'Wniosek o mandat'],
    infrastructure_damage: ['Powiadomienie ZDM / MPK', 'Ocena bezpieczeństwa', 'Zgłoszenie naprawy'],
    other: ['Weryfikacja manualna przez operatora'],
  };

  return {
    id: `ana-${Date.now()}`,
    reportId: input.reportId,
    incidentType,
    description: descriptions[incidentType],
    priority,
    confidence,
    suspectedOffense: ['fight_violence', 'graffiti', 'illegal_waste'].includes(incidentType),
    healthRisk: ['fight_violence', 'road_accident'].includes(incidentType),
    requiresServices: priority === 'critical' || priority === 'high',
    recommendedActions: actionsMap[incidentType],
    detectedObjects: detectedObjectsMap[incidentType],
    eventStartTime,
    eventEndTime,
    framesAnalyzed,
    createdAt: new Date().toISOString(),
    // TODO: Zastąpić prawdziwymi klatkami wyekstrahowanymi przez model AI
  };
}

/**
 * Pełny mock pipeline analizy — uruchamiany asynchronicznie po uploadzie.
 * Raportuje postęp przez callback onProgress.
 *
 * TODO: Zastąpić wywołaniem backendu (POST /api/analyze).
 */
export async function runAnalysisPipeline(
  input: AnalysisPipelineInput,
  onProgress: (progress: AnalysisProgress) => void
): Promise<IncidentAnalysis> {
  const stages: Array<{ stage: AnalysisStage; progress: number; message: string; wait: number }> = [
    { stage: 'queued',            progress: 0,   message: 'Zgłoszenie w kolejce analizy…',          wait: 500 },
    { stage: 'extracting_frames', progress: 15,  message: 'Ekstrakcja klatek z wideo…',              wait: 1200 },
    { stage: 'running_model',     progress: 40,  message: 'Uruchamianie modelu AI (gemma4)…',        wait: 2000 },
    { stage: 'classifying',       progress: 75,  message: 'Klasyfikacja zdarzenia…',                 wait: 1000 },
    { stage: 'generating_report', progress: 90,  message: 'Generowanie raportu i rekomendacji…',     wait: 800 },
    { stage: 'completed',         progress: 100, message: 'Analiza zakończona.',                     wait: 0 },
  ];

  for (const step of stages) {
    onProgress({ stage: step.stage, progress: step.progress, message: step.message });
    if (step.wait > 0) await delay(step.wait);
  }

  return generateMockAnalysis(input);
}
