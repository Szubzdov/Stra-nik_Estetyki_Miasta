'use client';

import type { VideoReport, IncidentAnalysis } from '@/types/video';
import { getCameraById } from '@/constants/cameras';
import { PriorityBadge } from './PriorityBadge';
import { StatusBadge, ProcessingStatusBadge } from './StatusBadge';
import { INCIDENT_TYPE_LABEL } from '@/types/video';

interface ReportCardProps {
  report: VideoReport;
  analysis: IncidentAnalysis | null;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

/**
 * Karta pojedynczego zgłoszenia na liście admina.
 */
export function ReportCard({ report, analysis, isSelected, onSelect, onDelete }: ReportCardProps) {
  const camera = getCameraById(report.locationId);
  const uploadTime = new Date(report.uploadedAt).toLocaleString('pl-PL', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  const isCritical = analysis?.priority === 'critical';

  return (
    <div
      onClick={onSelect}
      className={`
        relative group flex flex-col gap-3 p-4 rounded-xl border cursor-pointer transition-all
        ${isSelected
          ? 'bg-city-accent/8 border-city-accent/30'
          : isCritical
          ? 'bg-red-950/20 border-red-500/20 hover:border-red-500/35'
          : 'bg-white/2 border-white/6 hover:bg-white/4 hover:border-white/12'
        }
      `}
    >
      {/* Czerwona linia dla critical */}
      {isCritical && (
        <div className="absolute left-0 top-3 bottom-3 w-0.5 rounded-r-full bg-red-500" />
      )}

      {/* Nagłówek karty */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {analysis && (
              <span className="text-sm font-semibold text-white">
                {INCIDENT_TYPE_LABEL[analysis.incidentType]}
              </span>
            )}
            {!analysis && (
              <span className="text-sm text-white/40 italic">Brak analizy</span>
            )}
            {report.processingStatus !== 'completed' && (
              <ProcessingStatusBadge status={report.processingStatus} />
            )}
          </div>
          <p className="text-xs text-white/40 truncate">
            {camera ? `[${camera.cameraCode}] ${camera.street}` : report.locationId}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {analysis && <PriorityBadge priority={analysis.priority} pulse={isCritical} />}
          {/* Usuń — widoczny tylko na hover */}
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
            title="Usuń zgłoszenie"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Opis */}
      {analysis && (
        <p className="text-xs text-white/50 line-clamp-2 leading-relaxed">
          {analysis.description}
        </p>
      )}

      {/* Stopka */}
      <div className="flex items-center justify-between gap-2">
        <StatusBadge status={report.status} />
        <span className="text-xs text-white/25 font-mono">{uploadTime}</span>
      </div>
    </div>
  );
}
