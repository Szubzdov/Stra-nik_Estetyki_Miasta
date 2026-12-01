'use client';

import type { IncidentPriority } from '@/types/video';
import { PRIORITY_LABEL } from '@/types/video';

interface PriorityBadgeProps {
  priority: IncidentPriority;
  /** Większy wariant — do kart i nagłówków */
  large?: boolean;
  /** Pulsujący indicator dla critical */
  pulse?: boolean;
}

const PRIORITY_STYLES: Record<IncidentPriority, string> = {
  low:      'bg-green-500/10 text-green-400 border-green-500/20',
  medium:   'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  high:     'bg-orange-500/10 text-orange-400 border-orange-500/20',
  critical: 'bg-red-500/15 text-red-400 border-red-500/30',
};

const PRIORITY_DOT: Record<IncidentPriority, string> = {
  low:      'bg-green-400',
  medium:   'bg-yellow-400',
  high:     'bg-orange-400',
  critical: 'bg-red-400',
};

export function PriorityBadge({ priority, large = false, pulse = false }: PriorityBadgeProps) {
  return (
    <span className={`
      inline-flex items-center gap-1.5 rounded-full border font-medium
      ${large ? 'px-3 py-1.5 text-sm' : 'px-2.5 py-1 text-xs'}
      ${PRIORITY_STYLES[priority]}
    `}>
      <span className={`
        rounded-full shrink-0
        ${large ? 'w-2 h-2' : 'w-1.5 h-1.5'}
        ${PRIORITY_DOT[priority]}
        ${pulse && priority === 'critical' ? 'animate-pulse' : ''}
      `} />
      {PRIORITY_LABEL[priority]}
    </span>
  );
}
