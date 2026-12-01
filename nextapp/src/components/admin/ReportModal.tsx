"use client";

import { useEffect, useState } from "react";
import type {
  VideoReport,
  IncidentAnalysis,
  ReportStatus,
} from "@/types/video";
import { getCameraById } from "@/constants/cameras";
import { VideoPlayer } from "./VideoPlayer";
import { AIAnalysisPanel } from "./AIAnalysisPanel";
import { AIAnalysisEditor, type ReportEditDraft } from "./AIAnalysisEditor";
import { StatusBadge } from "./StatusBadge";
import FastReaction from "./FastReaction";

type AlertAction = "police" | "ambulance" | "fire" | "false_alarm";

interface ReportModalProps {
  report: VideoReport;
  analysis: IncidentAnalysis | null;
  onClose: () => void;
  onStatusChange: (reportId: string, status: ReportStatus) => void;
  onDelete: () => void;
  onAction: (reportId: string, action: AlertAction) => void;
  onSaveEdit: (
    reportId: string,
    draft: ReportEditDraft,
  ) => Promise<void> | void;
}

function createInitialDraft(
  report: VideoReport,
  analysis: IncidentAnalysis | null,
): ReportEditDraft {
  return {
    status: report.status,
    incidentType: analysis?.incidentType ?? "other",
    priority: analysis?.priority ?? "medium",
    description: analysis?.description ?? "",
    suspectedOffense: analysis?.suspectedOffense ?? false,
    healthRisk: analysis?.healthRisk ?? false,
    requiresServices: analysis?.requiresServices ?? false,
    eventStartTime: analysis?.eventStartTime ?? 0,
    eventEndTime: analysis?.eventEndTime ?? null,
    detectedObjects: analysis?.detectedObjects ?? [],
    recommendedActions: analysis?.recommendedActions ?? [],
    notes: "",
  };
}

/**
 * Modal szczegółów zgłoszenia — widok + edycja bez zmiany układu.
 */
export function ReportModal({
  report,
  analysis,
  onClose,
  onStatusChange,
  onDelete,
  onAction,
  onSaveEdit,
}: ReportModalProps) {
  const camera = getCameraById(report.locationId);

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<ReportEditDraft>(() =>
    createInitialDraft(report, analysis),
  );
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    setDraft(createInitialDraft(report, analysis));
    setIsEditing(false);
    setSaveError("");
  }, [report.id, report.status, analysis]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handler);
    };
  }, [onClose]);

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaveError("");

      await onSaveEdit(report.id, draft);

      if (draft.status !== report.status) {
        onStatusChange(report.id, draft.status);
      }

      setIsEditing(false);
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Nie udało się zapisać zmian.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setDraft(createInitialDraft(report, analysis));
    setSaveError("");
    setIsEditing(false);
  };

  return (
    <div className="modal-overlay fixed inset-0 flex items-center justify-center p-[5vh_5vw]">
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 flex h-[90vh] w-[90vw] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f1120] shadow-2xl">
        {/* Nagłówek */}
        <div className="shrink-0 flex items-center justify-between border-b border-white/6 bg-city-secondary px-6 py-4">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-white/30">
                Zgłoszenie
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-white">
                {report.id}
              </p>
            </div>

            {camera && (
              <div className="border-l border-white/8 pl-4">
                <p className="text-xs text-white/30">{camera.cameraCode}</p>
                <p className="mt-0.5 text-sm font-medium text-white/70">
                  {camera.street}
                </p>
              </div>
            )}

            <div className="border-l border-white/8 pl-4">
              <p className="text-xs text-white/30">Status</p>
              <div className="mt-1">
                <StatusBadge
                  status={isEditing ? draft.status : report.status}
                />
              </div>
            </div>

            <div className="border-l border-white/8 pl-4">
              <p className="text-xs text-white/30">Przesłano</p>
              <p className="mt-0.5 text-sm text-white/70">
                {new Date(report.uploadedAt).toLocaleString("pl-PL", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <button
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white/60 transition-colors hover:border-white/20 hover:text-white disabled:opacity-50"
                >
                  Anuluj
                </button>

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="rounded-lg bg-city-accent px-3 py-1.5 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(99,102,241,0.25)] transition-colors hover:bg-[#4f52e0] disabled:opacity-60"
                >
                  {saving ? "Zapisywanie..." : "Zapisz"}
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1.5 rounded-lg border border-city-accent/20 px-3 py-1.5 text-xs text-city-accent transition-colors hover:bg-city-accent/10"
              >
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M16.5 3.5a2.121 2.121 0 113 3L12 14l-4 1 1-4 7.5-7.5z"
                  />
                </svg>
                Edytuj
              </button>
            )}

            <button
              onClick={onDelete}
              className="flex items-center gap-1.5 rounded-lg border border-red-500/20 px-3 py-1.5 text-xs text-red-400 transition-colors hover:bg-red-500/10"
            >
              <svg
                className="h-3.5 w-3.5"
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
              Usuń
            </button>

            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/40 transition-colors hover:border-white/20 hover:text-white"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Treść */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Lewa kolumna */}
          <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto border-r border-white/5 p-6">
            {camera && (
              <div className="rounded-xl border border-white/6 bg-white/3 p-4">
                <p className="mb-1 text-xs uppercase tracking-wider text-white/30">
                  Kamera / lokalizacja
                </p>
                <p className="font-medium text-white">
                  [{camera.cameraCode}] {camera.street}
                </p>
                <p className="text-sm text-white/40">
                  {camera.area} — {camera.description}
                </p>
              </div>
            )}

            <VideoPlayer
              src={report.videoUrl}
              seekTo={
                isEditing ? draft.eventStartTime : analysis?.eventStartTime
              }
              showSpeedControl
            />

            <div className="rounded-xl border border-white/6 bg-white/3 p-4">
              <p className="mb-2 text-xs uppercase tracking-wider text-white/30">
                Wykryte zdarzenie
              </p>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-white/50">Początek zdarzenia:</span>
                <span className="font-mono font-bold text-city-accent">
                  {formatTime(
                    isEditing
                      ? draft.eventStartTime
                      : (analysis?.eventStartTime ?? 0),
                  )}
                </span>
                {((isEditing && draft.eventEndTime !== null) ||
                  (!isEditing &&
                    analysis?.eventEndTime !== null &&
                    analysis?.eventEndTime !== undefined)) && (
                  <>
                    <span className="ml-3 text-white/35">Koniec:</span>
                    <span className="font-mono font-bold text-white">
                      {formatTime(
                        isEditing
                          ? (draft.eventEndTime ?? 0)
                          : (analysis?.eventEndTime ?? 0),
                      )}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Prawa kolumna */}
          <div className="flex w-[400px] shrink-0 flex-col overflow-y-auto">
            <div className="flex-1 p-6">
              <p className="mb-4 text-xs uppercase tracking-wider text-white/30">
                {isEditing ? "Edycja analizy" : "Analiza AI"}
              </p>

              {saveError && (
                <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                  {saveError}
                </div>
              )}

              {isEditing ? (
                <AIAnalysisEditor
                  analysis={analysis}
                  draft={draft}
                  onChange={(patch) =>
                    setDraft((prev) => ({
                      ...prev,
                      ...patch,
                    }))
                  }
                  onCancel={handleCancelEdit}
                  onSave={handleSave}
                  saving={saving}
                />
              ) : analysis ? (
                <AIAnalysisPanel analysis={analysis} />
              ) : (
                <div className="flex h-full items-center justify-center p-8 text-center">
                  <p className="text-sm text-white/25">
                    Analiza AI w toku lub niedostępna
                  </p>
                </div>
              )}
            </div>

            <FastReaction id={report.id} onAction={onAction} />
          </div>
        </div>
      </div>
    </div>
  );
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
