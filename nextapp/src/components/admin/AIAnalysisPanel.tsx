"use client";

import type { IncidentAnalysis } from "@/types/video";
import { INCIDENT_TYPE_LABEL, PRIORITY_LABEL } from "@/types/video";
import { PriorityBadge } from "./PriorityBadge";

interface AIAnalysisPanelProps {
  analysis: IncidentAnalysis;
  /** Kompaktowy tryb dla listy / karty */
  compact?: boolean;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

/**
 * Panel z pełną analizą AI — typ, priorytet, wykryte elementy, rekomendacje.
 * Używany w panelu szczegółów i w modalu krytycznym.
 */
export function AIAnalysisPanel({
  analysis,
  compact = false,
}: AIAnalysisPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Nagłówek */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <p className="text-xs text-white/40 uppercase tracking-wider mb-1">
            Typ incydentu
          </p>
          <p className="text-white font-semibold text-lg">
            {INCIDENT_TYPE_LABEL[analysis.incidentType]}
          </p>
        </div>
        <PriorityBadge priority={analysis.priority} large pulse />
      </div>

      {/* Alerty ryzyka */}
      {(analysis.healthRisk ||
        analysis.suspectedOffense ||
        analysis.requiresServices) && (
        <div className="flex flex-wrap gap-2">
          {analysis.healthRisk && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
              ⚠ Zagrożenie zdrowia / życia
            </span>
          )}
          {analysis.suspectedOffense && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-medium">
              ⚖ Podejrzenie przestępstwa
            </span>
          )}
          {analysis.requiresServices && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium">
              🚨 Wymaga interwencji służb
            </span>
          )}
        </div>
      )}

      {/* Opis */}
      <div className="p-4 rounded-xl bg-white/3 border border-white/8">
        <p className="text-xs text-white/40 uppercase tracking-wider mb-2">
          Opis sytuacji
        </p>
        <p className="text-white/80 text-sm leading-relaxed">
          {analysis.description}
        </p>
      </div>

      {/* Siatka metryk */}
      <div className={`grid gap-3 ${compact ? "grid-cols-2" : "grid-cols-3"}`}>
        <Metric
          label="Pewność AI"
          value={`${analysis.confidence}%`}
          accent={analysis.confidence >= 85}
        />
        <Metric
          label="Zdarzenie od"
          value={formatTime(analysis.eventStartTime)}
        />
        <Metric
          label="Klatki"
          value={analysis.framesAnalyzed.toLocaleString()}
        />
      </div>

      {/* Wykryte obiekty */}
      {analysis.detectedObjects.length > 0 && (
        <div>
          <p className="text-xs text-white/40 uppercase tracking-wider mb-2">
            Wykryte elementy
          </p>
          <div className="flex flex-wrap gap-1.5">
            {analysis.detectedObjects.map((obj) => (
              <span
                key={obj}
                className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/8 text-white/60 text-xs"
              >
                {obj}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Rekomendowane działania */}
      {!compact && analysis.recommendedActions.length > 0 && (
        <div>
          <p className="text-xs text-white/40 uppercase tracking-wider mb-2">
            Rekomendowane działania
          </p>
          <ul className="flex flex-col gap-1.5">
            {analysis.recommendedActions.map((action, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-white/70"
              >
                <span className="w-4 h-4 rounded-full bg-city-accent/20 text-city-accent text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">
                  {i + 1}
                </span>
                {action}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Metric({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="p-3 rounded-xl bg-white/3 border border-white/8">
      <p className="text-xs text-white/40 mb-1">{label}</p>
      <p
        className={`text-sm font-semibold font-mono ${accent ? "text-green-400" : "text-white"}`}
      >
        {value}
      </p>
    </div>
  );
}
