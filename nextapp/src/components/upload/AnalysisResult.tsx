"use client";

import type { UploadAnalysis } from "@/types/uploadResponse";

interface Props {
  videoId: string;
  fileName: string;
  filePath: string;
  cameraName: string;
  analysis: UploadAnalysis | null;
  analysisError: string | null;
}

const PRIORITY_STYLES: Record<string, string> = {
  low: "bg-green-500/20 text-green-300 border-green-500/30",
  medium: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  high: "bg-orange-500/20 text-orange-300 border-orange-500/30",
  critical: "bg-red-500/20 text-red-300 border-red-500/30",
};

const PRIORITY_LABEL: Record<string, string> = {
  low: "Niski",
  medium: "Średni",
  high: "Wysoki",
  critical: "Krytyczny",
};

const SERVICE_ICONS: Record<string, string> = {
  policja: "🚔",
  "straż pożarna": "🚒",
  pogotowie: "🚑",
};

export function AnalysisResult({
  videoId,
  fileName,
  filePath,
  cameraName,
  analysis,
  analysisError,
}: Props) {
  const priorityStyle =
    analysis ? (PRIORITY_STYLES[analysis.priority] ?? PRIORITY_STYLES.low) : "";

  return (
    <div className="flex flex-col gap-4 w-full max-w-xl mx-auto mt-2">
      {/* Nagłówek sukcesu */}
      <div className="rounded-2xl border border-green-500/30 bg-green-500/10 px-5 py-4 flex items-start gap-3">
        <span className="text-2xl mt-0.5">✅</span>
        <div>
          <p className="text-green-300 font-semibold text-sm">Zgłoszenie przesłane</p>
          <p className="text-white/50 text-xs mt-0.5">
            ID: <span className="font-mono text-white/70">{videoId}</span>
          </p>
        </div>
      </div>

      {/* Metadane pliku */}
      <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 flex flex-col gap-2">
        <p className="text-xs uppercase tracking-wider text-white/35 mb-1">Szczegóły pliku</p>
        <Row label="Nazwa pliku" value={fileName} mono />
        <Row label="Kamera" value={cameraName} />
        <Row
          label="Podgląd"
          value={
            <a
              href={filePath}
              target="_blank"
              rel="noopener noreferrer"
              className="text-city-accent underline text-xs"
            >
              Otwórz wideo
            </a>
          }
        />
      </div>

      {/* Błąd serwisu analizy */}
      {analysisError && !analysis && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4">
          <p className="text-red-300 font-semibold text-sm mb-1">Błąd serwisu analizy</p>
          <p className="text-white/50 text-xs">{analysisError}</p>
        </div>
      )}

      {/* Wynik analizy AI */}
      {analysis && (
        <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 flex flex-col gap-3">
          <p className="text-xs uppercase tracking-wider text-white/35">Wynik analizy AI</p>

          {/* Typ + priorytet */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-white">
              {analysis.incidentTypePl}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${priorityStyle}`}
            >
              {PRIORITY_LABEL[analysis.priority] ?? analysis.priorityPl}
            </span>
            {analysis.detected ? (
              <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">
                Wykryto zagrożenie
              </span>
            ) : (
              <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-300 border border-green-500/30">
                Brak zagrożenia
              </span>
            )}
          </div>

          {/* Pewność */}
          <div>
            <div className="flex justify-between text-xs text-white/50 mb-1">
              <span>Pewność klasyfikacji</span>
              <span>{analysis.confidence}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-city-accent transition-all"
                style={{ width: `${analysis.confidence}%` }}
              />
            </div>
          </div>

          {/* Opis */}
          <p className="text-sm text-white/70 leading-relaxed">{analysis.description}</p>

          {/* Wykryte elementy */}
          {analysis.detectedObjects.length > 0 && (
            <div>
              <p className="text-xs text-white/35 mb-1.5">Wykryte elementy</p>
              <div className="flex flex-wrap gap-1.5">
                {analysis.detectedObjects.map((obj, i) => (
                  <span
                    key={i}
                    className="text-xs bg-white/10 text-white/60 px-2 py-0.5 rounded-full"
                  >
                    {obj}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Rekomendowane działania */}
          {analysis.recommendedActions && (
            <div>
              <p className="text-xs text-white/35 mb-1">Rekomendowane działania</p>
              <p className="text-sm text-white/60">{analysis.recommendedActions}</p>
            </div>
          )}

          {/* Służby */}
          {analysis.services.length > 0 && (
            <div>
              <p className="text-xs text-white/35 mb-1.5">Wymagane służby</p>
              <div className="flex gap-2 flex-wrap">
                {analysis.services.map((s, i) => (
                  <span
                    key={i}
                    className="text-xs bg-white/10 text-white/70 px-3 py-1 rounded-full"
                  >
                    {SERVICE_ICONS[s.toLowerCase()] ?? "🔹"} {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-white/25 mt-1">
            Przeanalizowano {analysis.framesAnalyzed} kl.
          </p>
        </div>
      )}
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex justify-between items-center gap-4">
      <span className="text-xs text-white/40 shrink-0">{label}</span>
      <span
        className={`text-xs text-white/70 text-right break-all ${mono ? "font-mono" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}
