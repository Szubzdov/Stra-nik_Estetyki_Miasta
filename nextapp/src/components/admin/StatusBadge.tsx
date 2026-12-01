'use client';

import type { ReportStatus, ProcessingStatus } from '@/types/video';
import { REPORT_STATUS_LABEL, PROCESSING_STATUS_LABEL } from '@/types/video';

interface StatusBadgeProps {
  status: ReportStatus;
}

interface ProcessingBadgeProps {
  status: ProcessingStatus;
}

const STATUS_STYLES: Record<ReportStatus, string> = {
  pending:                'bg-white/5 text-white/50 border-white/10',
  in_progress:            'bg-blue-500/10 text-blue-400 border-blue-500/20',
  false_alarm:            'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  intervention_completed: 'bg-green-500/10 text-green-400 border-green-500/20',
};

const PROCESSING_STYLES: Record<ProcessingStatus, string> = {
  uploaded:    'bg-white/5 text-white/40 border-white/10',
  compressing: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  analyzing:   'bg-city-accent/10 text-city-accent border-city-accent/20',
  completed:   'bg-green-500/10 text-green-400 border-green-500/20',
  failed:      'bg-red-500/10 text-red-400 border-red-500/20',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`
      inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-medium
      ${STATUS_STYLES[status]}
    `}>
      {REPORT_STATUS_LABEL[status]}
    </span>
  );
}

export function ProcessingStatusBadge({ status }: ProcessingBadgeProps) {
  const isAnimating = status === 'compressing' || status === 'analyzing';
  return (
    <span className={`
      inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium
      ${PROCESSING_STYLES[status]}
    `}>
      {isAnimating && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
      )}
      {PROCESSING_STATUS_LABEL[status]}
    </span>
  );
}
