'use client';

import { useState } from 'react';

import { Modal } from '@/components/ui/Modal';
import type { Incident, IncidentType, IncidentSubtype, Priority, Status } from '@/types/incident';

interface EditModalProps {
  isOpen: boolean;
  incident: Incident;
  onSave: (updated: Incident) => void;
  onCancel: () => void;
}

/**
 * Modal edycji raportu incydentu.
 * Pola: tytuł, opis, typ, priorytet, status — wszystkie jako input/select.
 */
export const EditModal = ({ isOpen, incident, onSave, onCancel }: EditModalProps) => {
  const [title, setTitle] = useState(incident.title);
  const [description, setDescription] = useState(incident.description);
  const [type, setType] = useState<IncidentType>(incident.type);
  const [subtype, setSubtype] = useState<IncidentSubtype>(incident.subtype);
  const [priority, setPriority] = useState<Priority>(incident.priority);
  const [status, setStatus] = useState<Status>(incident.status);

  const handleSave = () => {
    onSave({
      ...incident,
      title,
      description,
      type,
      subtype,
      priority,
      status,
      updatedAt: new Date().toISOString(),
    });
  };

  const selectClass = `
    w-full px-3 py-2.5 rounded-xl text-sm
    bg-city-elevated border border-city-border
    text-white focus:outline-none focus:border-city-accent
    transition-colors duration-200
  `;

  return (
    <Modal isOpen={isOpen} onClose={onCancel} title="Edytuj raport" size="md">
      <div className="space-y-4">

        {/* Tytuł */}
        <div>
          <label className="block text-xs text-secondary mb-1.5">Tytuł</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={selectClass}
          />
        </div>

        {/* Opis */}
        <div>
          <label className="block text-xs text-secondary mb-1.5">Opis</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className={`${selectClass} resize-none`}
          />
        </div>

        {/* Typ + Podtyp */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-secondary mb-1.5">Typ</label>
            <select value={type} onChange={(e) => setType(e.target.value as IncidentType)} className={selectClass}>
              <option value="crime">Przestępstwo</option>
              <option value="violation">Wykroczenie</option>
              <option value="false_alarm">Alarm fałszywy</option>
              <option value="completed">Zakończone</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-secondary mb-1.5">Podtyp</label>
            <select value={subtype} onChange={(e) => setSubtype(e.target.value as IncidentSubtype)} className={selectClass}>
              <option value="graffiti">Graffiti</option>
              <option value="waste">Śmieci</option>
              <option value="accident">Wypadek</option>
              <option value="theft">Kradzież</option>
              <option value="fight">Bójka</option>
              <option value="infrastructure">Infrastruktura</option>
              <option value="other">Inne</option>
            </select>
          </div>
        </div>

        {/* Priorytet + Status */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-secondary mb-1.5">Priorytet</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className={selectClass}>
              <option value="high">Wysoki</option>
              <option value="medium">Średni</option>
              <option value="low">Niski</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-secondary mb-1.5">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as Status)} className={selectClass}>
              <option value="pending">W Oczekiwaniu</option>
              <option value="in_progress">W Trakcie</option>
              <option value="completed">Zakończone</option>
              <option value="false_alarm">Fałszywy Alarm</option>
            </select>
          </div>
        </div>

        {/* Przyciski */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={onCancel}
            className="
              flex-1 py-2.5 rounded-xl border border-city-border
              text-secondary hover:text-white hover:border-[rgba(255,255,255,0.3)]
              text-sm font-medium transition-colors
            "
          >
            Anuluj
          </button>
          <button
            onClick={handleSave}
            className="
              flex-1 py-2.5 rounded-xl bg-city-accent hover:bg-indigo-500
              text-white text-sm font-semibold transition-colors
            "
          >
            Zapisz zmiany
          </button>
        </div>
      </div>
    </Modal>
  );
};
