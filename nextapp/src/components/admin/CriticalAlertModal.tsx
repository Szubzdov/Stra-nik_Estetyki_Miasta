"use client";

import { useEffect } from "react";
import type { VideoReport, IncidentAnalysis } from "@/types/video";
import { getCameraById } from "@/constants/cameras";
import { VideoPlayer } from "./VideoPlayer";
import { AIAnalysisPanel } from "./AIAnalysisPanel";
import FastReaction from "./FastReaction";

type AlertAction = "police" | "ambulance" | "fire" | "false_alarm";

interface CriticalAlertModalProps {
  report: VideoReport;
  analysis: IncidentAnalysis;
  onClose: () => void;
  onAction: (reportId: string, action: AlertAction) => void;
}

/**
 * Modal krytycznego zdarzenia — 90vw / 90vh.
 * Pojawia się automatycznie gdy analysis.priority === 'critical'.
 * Administrator musi podjąć akcję lub świadomie zamknąć.
 */
export function CriticalAlertModal({
  report,
  analysis,
  onClose,
  onAction,
}: CriticalAlertModalProps) {
  const camera = getCameraById(report.locationId);

  // Zablokuj scroll pod modalem
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // NIE zamykamy na Escape — krytyczne zdarzenie wymaga świadomej decyzji

  return (
    <div className="modal-critical fixed inset-0 flex items-center justify-center p-[5vh_5vw]">
      {/* Overlay z efektem alarmu */}
      <div className="absolute inset-0 bg-black/85 backdrop-blur-md" />

      {/* Pulsująca ramka alarmu */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 border-2 border-red-500/40 animate-pulse" />
      </div>

      {/* Modal */}
      <div className="relative z-10 w-[90vw] h-[90vh] rounded-2xl bg-[#0f0d14] border border-red-500/30 shadow-[0_0_80px_rgba(239,68,68,0.15)] flex flex-col overflow-hidden">
        {/* Nagłówek alarmowy */}
        <div className="shrink-0 flex items-center justify-between px-6 py-4 bg-red-950/50 border-b border-red-500/20">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse [animation-delay:0.2s]" />
            <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse [animation-delay:0.4s]" />
            <span className="text-red-400 font-bold text-sm tracking-widest uppercase ml-2">
              Zdarzenie krytyczne — wymagana natychmiastowa reakcja
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-white/30 text-xs font-mono">
              {new Date(report.uploadedAt).toLocaleTimeString("pl-PL")}
            </span>
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-white/10 text-white/40 hover:text-white/70 text-xs transition-colors"
              title="Zamknij (zdarzenie pozostanie w kolejce)"
            >
              Zamknij bez reakcji
            </button>
          </div>
        </div>

        {/* Treść — dwie kolumny */}
        <div className="flex-1 overflow-hidden flex gap-0 min-h-0">
          {/* Lewa — odtwarzacz */}
          <div className="flex-1 flex flex-col gap-4 p-6 overflow-y-auto border-r border-white/5 min-w-0">
            <div>
              <p className="text-xs text-white/30 uppercase tracking-wider mb-1">
                Lokalizacja
              </p>
              <p className="text-white font-semibold">
                {camera
                  ? `[${camera.cameraCode}] ${camera.street}`
                  : report.locationId}
              </p>
              {camera && (
                <p className="text-white/40 text-sm">
                  {camera.area} — {camera.description}
                </p>
              )}
            </div>

            <VideoPlayer
              src={report.videoUrl}
              seekTo={analysis.eventStartTime}
              showSpeedControl
              className="flex-1"
            />

            {/* Oś czasu zdarzenia */}
            <div className="p-4 rounded-xl bg-red-950/30 border border-red-500/15">
              <p className="text-xs text-red-400/60 uppercase tracking-wider mb-2">
                Wykryte zdarzenie na osi czasu
              </p>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-white/50">Początek zdarzenia:</span>
                <span className="text-red-400 font-mono font-bold">
                  {formatTime(analysis.eventStartTime)}
                </span>
              </div>
            </div>
          </div>

          {/* Prawa — analiza AI + CTA */}
          <div className="w-[420px] shrink-0 flex flex-col overflow-y-auto">
            {/* Analiza AI */}
            <div className="flex-1 p-6">
              <p className="text-xs text-white/30 uppercase tracking-wider mb-4">
                Analiza AI
              </p>
              <AIAnalysisPanel analysis={analysis} />
            </div>

            {/* CTA — szybka reakcja */}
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
