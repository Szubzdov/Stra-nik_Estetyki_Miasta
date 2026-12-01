'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import type { Incident, Status } from '@/types/incident';
import { IncidentCard } from './IncidentCard';
import { DeleteModal } from './DeleteModal';
import { EditModal } from './EditModal';

interface IncidentQueueProps {
  initialIncidents: Incident[];
}

interface Tab {
  label: string;
  filter: Status | 'all';
}

const TABS: Tab[] = [
  { label: 'Wszystkie', filter: 'all' },
  { label: 'W trakcie',  filter: 'in_progress' },
  { label: 'Zakończone', filter: 'completed' },
  { label: 'Fałszywe',   filter: 'false_alarm' },
];

/**
 * Kolejka zgłoszeń środkowego panelu admina.
 * Zarządza stanem listy incydentów lokalnie (mock — bez API).
 * Obsługuje zakładki filtrowania, modal edycji i modal usunięcia.
 */
export const IncidentQueue = ({ initialIncidents }: IncidentQueueProps) => {
  const [incidents, setIncidents] = useState<Incident[]>(initialIncidents);
  const [activeTab, setActiveTab] = useState<Status | 'all'>('all');

  // Stan modali — null gdy zamknięty, Incident gdy otwarty
  const [deleteTarget, setDeleteTarget] = useState<Incident | null>(null);
  const [editTarget, setEditTarget] = useState<Incident | null>(null);

  const router = useRouter();

  const filteredIncidents = activeTab === 'all'
    ? incidents
    : incidents.filter((inc) => inc.status === activeTab);

  const handleDelete = (confirmed: boolean) => {
    if (confirmed && deleteTarget) {
      setIncidents((prev) => prev.filter((inc) => inc.id !== deleteTarget.id));
    }
    setDeleteTarget(null);
  };

  const handleSave = (updated: Incident) => {
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === updated.id ? updated : inc)),
    );
    setEditTarget(null);
  };

  const handleAnalyze = (incident: Incident) => {
    // Przekierowanie do strony analizy z ID incydentu — Blok 8
    router.push(`/dashboard/analyze?incidentId=${incident.id}`);
  };

  return (
    <div>
      {/* Nagłówek sekcji */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-white text-sm font-semibold">Kolejka Zgłoszeń</h2>
        <span className="text-muted text-xs">{filteredIncidents.length} zgłoszeń</span>
      </div>

      {/* Zakładki filtrów */}
      <div className="flex gap-1 mb-4 border-b border-city-border pb-2">
        {TABS.map((tab) => (
          <button
            key={tab.filter}
            onClick={() => setActiveTab(tab.filter)}
            className={`
              px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150
              ${activeTab === tab.filter
                ? 'bg-city-accent text-white'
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
          <p className="text-muted text-sm text-center py-6">
            Brak zgłoszeń w tej kategorii
          </p>
        ) : (
          filteredIncidents.map((incident) => (
            <IncidentCard
              key={incident.id}
              incident={incident}
              onAnalyze={handleAnalyze}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
            />
          ))
        )}
      </div>

      {/* Modal usunięcia */}
      {deleteTarget && (
        <DeleteModal
          isOpen={true}
          incidentTitle={deleteTarget.title}
          onConfirm={() => handleDelete(true)}
          onCancel={() => handleDelete(false)}
        />
      )}

      {/* Modal edycji */}
      {editTarget && (
        <EditModal
          isOpen={true}
          incident={editTarget}
          onSave={handleSave}
          onCancel={() => setEditTarget(null)}
        />
      )}
    </div>
  );
};
