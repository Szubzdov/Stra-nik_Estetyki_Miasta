'use client';

import { useState } from 'react';

import type { Incident } from '@/types/incident';
import { IncidentQueueCard } from './IncidentQueueCard';
import { IncidentDetail } from './IncidentDetail';

interface RightPanelProps {
  incidents: Incident[];
}

// Pokazujemy 3 karty w kolejce
const QUEUE_VISIBLE_COUNT = 3;

/**
 * Prawy panel dashboardu admina.
 * Górna część: mini-kolejka zgłoszeń z paginacją.
 * Dolna część: szczegóły aktywnego (klikniętego) incydentu.
 */
export const RightPanel = ({ incidents }: RightPanelProps) => {
  const [activeId, setActiveId] = useState<string>(incidents[0]?.id ?? '');
  const [page, setPage] = useState(0);

  const totalPages = Math.ceil(incidents.length / QUEUE_VISIBLE_COUNT);
  const pageIncidents = incidents.slice(
    page * QUEUE_VISIBLE_COUNT,
    page * QUEUE_VISIBLE_COUNT + QUEUE_VISIBLE_COUNT,
  );

  const activeIncident = incidents.find((inc) => inc.id === activeId) ?? incidents[0];

  return (
    <aside className="w-[340px] shrink-0 bg-city-secondary border-l border-city-border flex flex-col overflow-hidden">

      {/* Nagłówek kolejki */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-city-border shrink-0">
        <h2 className="text-white text-sm font-semibold">Kolejka Zgłoszeń</h2>
        <div className="flex items-center gap-2">
          <span className="text-muted text-xs">{page + 1}/{totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="text-muted hover:text-white disabled:opacity-30 transition-colors"
          >
            ‹
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="text-muted hover:text-white disabled:opacity-30 transition-colors"
          >
            ›
          </button>
        </div>
      </div>

      {/* Lista mini-kart */}
      <div className="p-3 space-y-2 border-b border-city-border shrink-0">
        {pageIncidents.map((incident) => (
          <IncidentQueueCard
            key={incident.id}
            incident={incident}
            isActive={incident.id === activeId}
            onClick={() => setActiveId(incident.id)}
          />
        ))}
      </div>

      {/* Szczegóły aktywnego incydentu */}
      <div className="flex-1 overflow-y-auto p-3">
        {activeIncident && <IncidentDetail incident={activeIncident} />}
      </div>
    </aside>
  );
};
