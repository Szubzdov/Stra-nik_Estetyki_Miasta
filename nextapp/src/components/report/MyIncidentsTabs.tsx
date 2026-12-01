'use client';

import { useState } from 'react';

import type { Incident, Status } from '@/types/incident';
import { IncidentListCard } from './IncidentListCard';

interface MyIncidentsTabsProps {
  incidents: Incident[];
}

interface Tab {
  label: string;
  status: Status | 'all';
}

const TABS: Tab[] = [
  { label: 'Wysłane',       status: 'all' },
  { label: 'W trakcie',     status: 'in_progress' },
  { label: 'Zakończone',    status: 'completed' },
  { label: 'Nieprawidłowe', status: 'false_alarm' },
];

/**
 * Zakładki "Moje Zgłoszenia" z filtrowaniem wg statusu.
 * Aktywna zakładka wyróżniona pomarańczowym kolorem (odwzorowanie obrazka 2).
 */
export const MyIncidentsTabs = ({ incidents }: MyIncidentsTabsProps) => {
  const [activeTab, setActiveTab] = useState<Status | 'all'>('all');

  const filteredIncidents = activeTab === 'all'
    ? incidents
    : incidents.filter((inc) => inc.status === activeTab);

  return (
    <div>
      {/* Zakładki */}
      <div className="flex gap-1 mb-3 border-b border-city-border pb-2">
        {TABS.map((tab) => (
          <button
            key={tab.status}
            onClick={() => setActiveTab(tab.status)}
            className={`
              px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150
              ${activeTab === tab.status
                ? 'bg-city-orange text-white'
                : 'text-secondary hover:text-white'
              }
            `}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Lista kart */}
      <div className="space-y-2">
        {filteredIncidents.length === 0 ? (
          <p className="text-muted text-sm text-center py-4">
            Brak zgłoszeń w tej kategorii
          </p>
        ) : (
          filteredIncidents.map((incident) => (
            <IncidentListCard key={incident.id} incident={incident} />
          ))
        )}
      </div>
    </div>
  );
};
