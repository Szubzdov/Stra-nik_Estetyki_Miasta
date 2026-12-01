import type {
  VideoReport,
  IncidentAnalysis,
  CriticalIncidentAlert,
  AdminReport,
} from "@/types/video";

/**
 * Mock dane zgłoszeń wideo — do zastąpienia prawdziwym API.
 * Pokrywają wszystkie typy incydentów, priorytety i statusy.
 */
export const MOCK_REPORTS: VideoReport[] = [
  {
    id: "rep-001",
    videoUrl: "/videos/mock/incident-fight.mp4",
    originalFileName: "nagranie_bójka_centrum.mp4",
    uploadedAt: "2026-04-14T08:23:00Z",
    locationId: "cam-001",
    status: "pending",
    processingStatus: "completed",
    originalSizeBytes: 94371840,
    compressedSizeBytes: 31457280,
    thumbnailUrl: null,
    duration: 47,
    aiAnalysisId: "ana-001",
  },
  {
    id: "rep-002",
    videoUrl: "/videos/mock/incident-accident.mp4",
    originalFileName: "wypadek_krakowska.mp4",
    uploadedAt: "2026-04-14T07:05:00Z",
    locationId: "cam-003",
    status: "in_progress",
    processingStatus: "completed",
    originalSizeBytes: 157286400,
    compressedSizeBytes: 52428800,
    thumbnailUrl: null,
    duration: 83,
    aiAnalysisId: "ana-002",
  },
  {
    id: "rep-003",
    videoUrl:
      "/videos/uploads/5b5cb144-5bdd-44aa-83a7-cf08d959e7d3_1776214618943.mp4",
    originalFileName: "graffiti_zeromskiego.mp4",
    uploadedAt: "2026-04-13T22:14:00Z",
    locationId: "cam-010",
    status: "false_alarm",
    processingStatus: "completed",
    originalSizeBytes: 52428800,
    compressedSizeBytes: 18874368,
    thumbnailUrl: null,
    duration: 29,
    aiAnalysisId: "ana-003",
  },
  {
    id: "rep-004",
    videoUrl: "/videos/mock/incident-waste.mp4",
    originalFileName: "odpady_wrzosowa.mp4",
    uploadedAt: "2026-04-13T18:41:00Z",
    locationId: "cam-015",
    status: "intervention_completed",
    processingStatus: "completed",
    originalSizeBytes: 73400320,
    compressedSizeBytes: 25165824,
    thumbnailUrl: null,
    duration: 38,
    aiAnalysisId: "ana-004",
  },
  {
    id: "rep-005",
    videoUrl: "/videos/mock/incident-infra.mp4",
    originalFileName: "infrastruktura_solidarnosci.mp4",
    uploadedAt: "2026-04-13T14:30:00Z",
    locationId: "cam-007",
    status: "pending",
    processingStatus: "analyzing",
    originalSizeBytes: 41943040,
    compressedSizeBytes: null,
    thumbnailUrl: null,
    duration: 21,
    aiAnalysisId: null,
  },
  {
    id: "rep-006",
    videoUrl: "/videos/mock/incident-critical.mp4",
    originalFileName: "zdarzenie_krytyczne_warszawska.mp4",
    uploadedAt: "2026-04-14T09:55:00Z",
    locationId: "cam-005",
    status: "pending",
    processingStatus: "completed",
    originalSizeBytes: 188743680,
    compressedSizeBytes: 62914560,
    thumbnailUrl: null,
    duration: 112,
    aiAnalysisId: "ana-006",
  },
];

/**
 * Mock wyniki analizy AI — symulują realistyczne wyniki pipeline'u.
 */
export const MOCK_ANALYSES: IncidentAnalysis[] = [
  {
    id: "ana-001",
    reportId: "rep-001",
    incidentType: "fight_violence",
    description:
      "Na nagraniu widoczna jest bójka między dwoma mężczyznami w okolicach deptaka. Zdarzenie rozpoczyna się w 00:00:12 — osoby wchodzą w aktywną wymianę ciosów. Wokół gromadzą się świadkowie. Brak interwencji służb w trakcie nagrania.",
    priority: "critical",
    confidence: 92,
    suspectedOffense: true,
    healthRisk: true,
    requiresServices: true,
    recommendedActions: [
      "Natychmiastowe powiadomienie Policji",
      "Zabezpieczenie nagrania jako dowód",
      "Monitorowanie dalszej sytuacji przez inne kamery",
    ],
    detectedObjects: ["2 osoby", "atak fizyczny", "świadkowie (4 osoby)"],
    eventStartTime: 12,
    eventEndTime: 39,
    framesAnalyzed: 1410,
    createdAt: "2026-04-14T08:24:30Z"
  },
  {
    id: "ana-002",
    reportId: "rep-002",
    incidentType: "road_accident",
    description:
      "Nagranie dokumentuje zderzenie dwóch pojazdów na skrzyżowaniu ul. Krakowskiej. Kolizja następuje o 00:00:08. Oba pojazdy zatrzymują się — brak widocznych ofiar na zewnątrz. Jeden z kierowców wychodzi z auta.",
    priority: "high",
    confidence: 87,
    suspectedOffense: false,
    healthRisk: true,
    requiresServices: true,
    recommendedActions: [
      "Wezwanie pogotowia ratunkowego dla sprawdzenia stanu osób",
      "Powiadomienie drogówki",
      "Zabezpieczenie miejsca zdarzenia",
    ],
    detectedObjects: ["2 pojazdy osobowe", "kolizja", "kierowca na zewnątrz"],
    eventStartTime: 8,
    eventEndTime: 51,
    framesAnalyzed: 2490,
    createdAt: "2026-04-14T07:06:15Z"
  },
  {
    id: "ana-003",
    reportId: "rep-003",
    incidentType: "graffiti",
    description:
      "Na nagraniu widoczna jest osoba malująca graffiti na ścianie budynku przy ul. Żeromskiego. Zdarzenie trwa od 00:00:05. Osoba oddala się po około 20 sekundach. Analiza zweryfikowana jako fałszywy alarm — nagranie pochodzi z prac renowacyjnych.",
    priority: "low",
    confidence: 61,
    suspectedOffense: false,
    healthRisk: false,
    requiresServices: false,
    recommendedActions: [
      "Weryfikacja z właścicielem nieruchomości",
      "Brak natychmiastowej interwencji",
    ],
    detectedObjects: ["1 osoba", "spray / pędzel", "ściana budynku"],
    eventStartTime: 5,
    eventEndTime: 26,
    framesAnalyzed: 870,
    createdAt: "2026-04-13T22:15:10Z"
  },
  {
    id: "ana-004",
    reportId: "rep-004",
    incidentType: "illegal_waste",
    description:
      "Nagranie rejestruje moment nielegalnego wyrzucenia odpadów przy posesji na ul. Wrzosowej. Osoba wyrzuca worki z odpadami poza wyznaczone miejsca. Zdarzenie zarejestrowane w godzinach nocnych.",
    priority: "medium",
    confidence: 79,
    suspectedOffense: true,
    healthRisk: false,
    requiresServices: false,
    recommendedActions: [
      "Przekazanie zgłoszenia do Straży Miejskiej",
      "Identyfikacja osoby z nagrania",
      "Dokumentacja i wniosek o mandat",
    ],
    detectedObjects: [
      "1 osoba",
      "worki na śmieci (3 szt.)",
      "obszar nielegalnego składowania",
    ],
    eventStartTime: 4,
    eventEndTime: 31,
    framesAnalyzed: 1140,
    createdAt: "2026-04-13T18:42:00Z"
  },
  {
    id: "ana-006",
    reportId: "rep-006",
    incidentType: "fight_violence",
    description:
      "UWAGA: Nagranie dokumentuje poważne zdarzenie — atak z użyciem narzędzia na ul. Warszawskiej. Widoczne są 3 osoby, z których jedna pada na ziemię. Zdarzenie ma charakter krytyczny i wymaga natychmiastowej interwencji.",
    priority: "critical",
    confidence: 96,
    suspectedOffense: true,
    healthRisk: true,
    requiresServices: true,
    recommendedActions: [
      "NATYCHMIASTOWE wezwanie Policji — 997",
      "Wezwanie pogotowia — 112",
      "Zabezpieczenie dowodów — nagranie",
      "Powiadomienie dyżurnego jednostki",
      "Obserwacja przez kamery sąsiednie",
    ],
    detectedObjects: [
      "3 osoby",
      "atak z użyciem narzędzia",
      "ofiara leżąca na ziemi",
    ],
    eventStartTime: 18,
    eventEndTime: 89,
    framesAnalyzed: 3360,
    createdAt: "2026-04-14T09:56:10Z"
  },
];

/**
 * Mock alerty krytyczne — tworzone automatycznie dla priority === 'critical'.
 */
export const MOCK_CRITICAL_ALERTS: CriticalIncidentAlert[] = [
  {
    id: "alert-001",
    reportId: "rep-001",
    analysisId: "ana-001",
    isOpen: false,
    acknowledgedAt: "2026-04-14T08:30:00Z",
    acknowledgedBy: "Admin",
    severity: "critical",
    createdAt: "2026-04-14T08:24:30Z",
  },
  {
    id: "alert-002",
    reportId: "rep-006",
    analysisId: "ana-006",
    isOpen: true,
    acknowledgedAt: null,
    acknowledgedBy: null,
    severity: "critical",
    createdAt: "2026-04-14T09:56:10Z",
  },
];

/**
 * Mock raporty admina — edycje i finalna klasyfikacja przez operatora.
 */
export const MOCK_ADMIN_REPORTS: AdminReport[] = [
  {
    id: "arep-001",
    reportId: "rep-002",
    editedDescription:
      "Wypadek zweryfikowany — świadkowie potwierdzili kolizję. Drogówka na miejscu.",
    finalClassification: "road_accident",
    finalPriority: "high",
    adminStatus: "in_progress",
    notes:
      "Kontakt z drogówką nawiązany o 07:15. Oczekiwanie na raport z miejsca zdarzenia.",
    updatedAt: "2026-04-14T07:20:00Z",
  },
];
