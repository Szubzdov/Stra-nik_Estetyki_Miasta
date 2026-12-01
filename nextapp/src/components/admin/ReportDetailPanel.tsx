"use client";

import { useState } from "react";
import type {
  VideoReport,
  IncidentAnalysis,
  ReportStatus,
} from "@/types/video";
import { REPORT_STATUS_LABEL } from "@/types/video";
import { getCameraById } from "@/constants/cameras";
import { VideoPlayer } from "./VideoPlayer";
import { AIAnalysisPanel } from "./AIAnalysisPanel";
import { StatusBadge } from "./StatusBadge";

interface ReportDetailPanelProps {
  report: VideoReport;
  analysis: IncidentAnalysis | null;
  onStatusChange: (reportId: string, status: ReportStatus) => void;
  onDelete: () => void;
}

/**
 * Panel szczegółów zgłoszenia — odtwarzacz, analiza AI, zmiana statusu.
 * Wyświetlany po prawej stronie listy po kliknięciu karty.
 */
export function ReportDetailPanel({
  report,
  analysis,
  onStatusChange,
  onDelete,
}: ReportDetailPanelProps) {
  const camera = getCameraById(report.locationId);
  const [notes, setNotes] = useState("");
  const [editingNotes, setEditingNotes] = useState(false);

  const statusOptions: ReportStatus[] = [
    "pending",
    "in_progress",
    "false_alarm",
    "intervention_completed",
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Nagłówek */}
      <div className="shrink-0 px-5 py-4 border-b border-white/6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-white/30 uppercase tracking-wider mb-1">
              Szczegóły zgłoszenia
            </p>
            <p className="text-white font-semibold text-sm font-mono">
              {report.id}
            </p>
          </div>
          <button
            onClick={onDelete}
            className="p-2 rounded-lg text-white/25 hover:text-red-400 hover:bg-red-500/8 transition-all"
            title="Usuń zgłoszenie"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-5 p-5">
        {/* Lokalizacja */}
        <div className="p-4 rounded-xl bg-white/3 border border-white/6">
          <p className="text-xs text-white/30 uppercase tracking-wider mb-2">
            Kamera / lokalizacja
          </p>
          {camera ? (
            <>
              <p className="text-white font-medium text-sm">
                [{camera.cameraCode}] {camera.street}
              </p>
              <p className="text-white/45 text-xs mt-0.5">
                {camera.area} — {camera.description}
              </p>
              <p className="text-white/25 text-xs mt-0.5">{camera.city}</p>
            </>
          ) : (
            <p className="text-white/40 text-sm">{report.locationId}</p>
          )}
        </div>

        {/* Odtwarzacz */}
        <div>
          <p className="text-xs text-white/30 uppercase tracking-wider mb-3">
            Film
          </p>
          <VideoPlayer
            src={report.videoUrl}
            seekTo={analysis?.eventStartTime}
            showSpeedControl
          />
          <div className="flex gap-3 mt-2 text-xs text-white/25 font-mono">
            <span>Plik: {report.originalFileName}</span>
            {report.duration && <span>Czas: {report.duration}s</span>}
            {report.compressedSizeBytes && (
              <span>
                Rozmiar: {(report.compressedSizeBytes / 1024 / 1024).toFixed(1)}{" "}
                MB
              </span>
            )}
          </div>
        </div>

        {/* Analiza AI */}
        {analysis ? (
          <div>
            <p className="text-xs text-white/30 uppercase tracking-wider mb-3">
              Analiza AI
            </p>
            <AIAnalysisPanel analysis={analysis} />
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-white/3 border border-white/6 text-center">
            <p className="text-white/30 text-sm">
              Analiza AI w toku lub niedostępna
            </p>
          </div>
        )}

        {/* Notatki admina */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-white/30 uppercase tracking-wider">
              Notatki operatora
            </p>
            <button
              onClick={() => setEditingNotes(!editingNotes)}
              className="text-xs text-city-accent hover:text-white/60 transition-colors"
            >
              {editingNotes ? "Zamknij" : "Edytuj"}
            </button>
          </div>
          {editingNotes ? (
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Dodaj notatki do zgłoszenia…"
              rows={4}
              className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/8 text-white/80 text-sm placeholder-white/20 outline-none focus:border-city-accent transition-colors resize-none"
            />
          ) : (
            <div className="px-3 py-2.5 rounded-xl bg-white/3 border border-white/6 min-h-[60px]">
              <p className="text-white/40 text-sm">
                {notes || "Brak notatek."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
