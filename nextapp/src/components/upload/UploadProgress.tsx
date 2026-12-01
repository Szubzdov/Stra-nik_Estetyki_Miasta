'use client';

import type { AnalysisStage } from '@/lib/ai/mockPipeline';

interface UploadProgressProps {
  stage: 'uploading' | AnalysisStage;
  progress: number;
  message: string;
}

const STAGE_LABELS: Record<string, string> = {
  uploading:         'Przesyłanie',
  queued:            'Kolejka',
  extracting_frames: 'Ekstrakcja klatek',
  running_model:     'Model AI',
  classifying:       'Klasyfikacja',
  generating_report: 'Raport',
  analyzing:         'Analiza AI',
  completed:         'Zakończono',
  failed:            'Błąd',
};

/**
 * Pasek postępu uploadu i analizy AI.
 * Wyświetla aktualny etap i animowany progress bar.
 */
export function UploadProgress({ stage, progress, message }: UploadProgressProps) {
  const isFailed = stage === 'failed';
  const isCompleted = stage === 'completed';

  return (
    <div className="flex flex-col gap-3 p-5 rounded-xl bg-white/5 border border-white/10">
      {/* Etykieta etapu */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-white/50 uppercase tracking-wider">
          {STAGE_LABELS[stage] ?? stage}
        </span>
        <span className={`text-xs font-mono font-bold ${
          isFailed ? 'text-red-400' : isCompleted ? 'text-green-400' : 'text-city-accent'
        }`}>
          {progress}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isFailed ? 'bg-red-500' : isCompleted ? 'bg-green-500' : 'bg-city-accent'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Komunikat */}
      <p className="text-sm text-white/60">{message}</p>

      {/* Pipeline etapów */}
      <div className="flex gap-1 mt-1">
        {(['uploading', 'extracting_frames', 'running_model', 'classifying', 'generating_report', 'completed'] as const).map((s) => {
          const stageOrder = ['uploading', 'queued', 'extracting_frames', 'running_model', 'classifying', 'generating_report', 'completed'];
          const currentIdx = stageOrder.indexOf(stage);
          const thisIdx = stageOrder.indexOf(s);
          const isActive = s === stage;
          const isDone = thisIdx < currentIdx;

          return (
            <div
              key={s}
              className={`flex-1 h-0.5 rounded-full transition-colors ${
                isDone ? 'bg-city-accent' : isActive ? 'bg-city-accent/60' : 'bg-white/10'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
