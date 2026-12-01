"use client";

import { useState } from "react";
import type {
  IncidentAnalysis,
  IncidentPriority,
  IncidentType,
  ReportStatus,
} from "@/types/video";
import {
  INCIDENT_TYPE_LABEL,
  PRIORITY_LABEL,
  REPORT_STATUS_LABEL,
} from "@/types/video";

export interface ReportEditDraft {
  status: ReportStatus;
  incidentType: IncidentType;
  priority: IncidentPriority;
  description: string;
  suspectedOffense: boolean;
  healthRisk: boolean;
  requiresServices: boolean;
  eventStartTime: number;
  eventEndTime: number | null;
  detectedObjects: string[];
  recommendedActions: string[];
  notes: string;
}

interface AIAnalysisEditorProps {
  analysis: IncidentAnalysis | null;
  draft: ReportEditDraft;
  onChange: (patch: Partial<ReportEditDraft>) => void;
  onSave: () => void;
  onCancel: () => void;
  saving?: boolean;
}

export function AIAnalysisEditor({
  analysis,
  draft,
  onChange,
  onSave,
  onCancel,
  saving = false,
}: AIAnalysisEditorProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl border border-city-accent/20 bg-city-accent/8 p-4">
        <p className="mb-1 text-xs uppercase tracking-wider text-city-accent/70">
          Tryb edycji
        </p>
        <p className="text-sm leading-relaxed text-white/75">
          Możesz skorygować wynik analizy AI i uzupełnić finalne dane
          administracyjne bez zmiany układu modala.
        </p>
      </div>

      {analysis && (
        <div className="grid grid-cols-3 gap-3">
          <ReadMetric
            label="Pewność AI"
            value={`${analysis.confidence}%`}
            accent
          />
          <ReadMetric
            label="Klatki"
            value={analysis.framesAnalyzed.toLocaleString()}
          />
          <ReadMetric label="Źródło" value="Analiza automatyczna" />
        </div>
      )}

      <Section title="Klasyfikacja i status">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <SelectField
            label="Status zgłoszenia"
            value={draft.status}
            onChange={(value) => onChange({ status: value as ReportStatus })}
            options={Object.entries(REPORT_STATUS_LABEL).map(
              ([value, label]) => ({
                value,
                label,
              }),
            )}
          />

          <SelectField
            label="Finalny typ incydentu"
            value={draft.incidentType}
            onChange={(value) =>
              onChange({ incidentType: value as IncidentType })
            }
            options={Object.entries(INCIDENT_TYPE_LABEL).map(
              ([value, label]) => ({
                value,
                label,
              }),
            )}
          />

          <SelectField
            label="Finalny priorytet"
            value={draft.priority}
            onChange={(value) =>
              onChange({ priority: value as IncidentPriority })
            }
            options={Object.entries(PRIORITY_LABEL).map(([value, label]) => ({
              value,
              label,
            }))}
          />

          <div className="grid grid-cols-2 gap-3">
            <NumberField
              label="Start zdarzenia (s)"
              value={draft.eventStartTime}
              min={0}
              onChange={(value) =>
                onChange({ eventStartTime: Math.max(0, value!) })
              }
            />
            <NumberField
              label="Koniec zdarzenia (s)"
              value={draft.eventEndTime ?? 0}
              min={0}
              allowEmpty
              isEmpty={draft.eventEndTime === null}
              onChange={(value) => onChange({ eventEndTime: value })}
            />
          </div>
        </div>
      </Section>

      <Section title="Opis i ocena">
        <div className="grid gap-4">
          <div>
            <Label>Opis po weryfikacji</Label>
            <textarea
              value={draft.description}
              onChange={(e) => onChange({ description: e.target.value })}
              rows={5}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/25 focus:border-city-accent/40 focus:ring-2 focus:ring-city-accent/10"
              placeholder="Opisz finalnie sytuację po weryfikacji..."
            />
          </div>

          <div>
            <Label>Flagi ryzyka</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              <ToggleChip
                active={draft.healthRisk}
                tone="red"
                onClick={() => onChange({ healthRisk: !draft.healthRisk })}
              >
                Zagrożenie zdrowia / życia
              </ToggleChip>

              <ToggleChip
                active={draft.suspectedOffense}
                tone="orange"
                onClick={() =>
                  onChange({ suspectedOffense: !draft.suspectedOffense })
                }
              >
                Podejrzenie przestępstwa
              </ToggleChip>

              <ToggleChip
                active={draft.requiresServices}
                tone="blue"
                onClick={() =>
                  onChange({ requiresServices: !draft.requiresServices })
                }
              >
                Wymaga interwencji służb
              </ToggleChip>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Wykryte elementy">
        <ChipEditor
          items={draft.detectedObjects}
          placeholder="Dodaj element, np. spray, pojazd, osoba..."
          onChange={(items) => onChange({ detectedObjects: items })}
        />
      </Section>

      <Section title="Rekomendowane działania">
        <ListEditor
          items={draft.recommendedActions}
          placeholder="Dodaj rekomendowane działanie..."
          onChange={(items) => onChange({ recommendedActions: items })}
        />
      </Section>

      <Section title="Notatka administratora">
        <textarea
          value={draft.notes}
          onChange={(e) => onChange({ notes: e.target.value })}
          rows={4}
          className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/25 focus:border-city-accent/40 focus:ring-2 focus:ring-city-accent/10"
          placeholder="Dodaj notatkę wewnętrzną, decyzję operatora lub uzasadnienie zmian..."
        />
      </Section>

      <div className="sticky bottom-0 z-10 -mx-1 mt-1 flex items-center justify-end gap-3 border-t border-white/8 bg-[#0f1120]/95 px-1 pt-4 backdrop-blur-md">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-white/55 transition-colors hover:border-white/20 hover:text-white disabled:opacity-50"
        >
          Anuluj
        </button>

        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="rounded-xl bg-city-accent px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(99,102,241,0.28)] transition-all hover:bg-[#4f52e0] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Zapisywanie..." : "Zapisz zmiany"}
        </button>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
      <p className="mb-3 text-xs uppercase tracking-wider text-white/35">
        {title}
      </p>
      {children}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs uppercase tracking-wider text-white/35">{children}</p>
  );
}

function ReadMetric({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
      <p className="mb-1 text-xs text-white/35">{label}</p>
      <p
        className={`font-mono text-sm font-semibold ${accent ? "text-green-400" : "text-white"}`}
      >
        {value}
      </p>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="relative mt-2">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full appearance-none rounded-2xl border border-white/10 bg-white/[0.04] px-4 pr-10 text-sm text-white outline-none transition-colors focus:border-city-accent/40 focus:ring-2 focus:ring-city-accent/10"
        >
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-[#121526] text-white"
            >
              {option.label}
            </option>
          ))}
        </select>

        <svg
          className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min = 0,
  allowEmpty = false,
  isEmpty = false,
}: {
  label: string;
  value: number;
  onChange: (value: number | null) => void;
  min?: number;
  allowEmpty?: boolean;
  isEmpty?: boolean;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <input
        type="number"
        min={min}
        value={allowEmpty && isEmpty ? "" : value}
        onChange={(e) => {
          const raw = e.target.value;
          if (allowEmpty && raw === "") {
            onChange(null);
            return;
          }
          onChange(Number(raw));
        }}
        className="mt-2 h-11 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none transition-colors focus:border-city-accent/40 focus:ring-2 focus:ring-city-accent/10"
      />
    </div>
  );
}

function ToggleChip({
  active,
  tone,
  children,
  onClick,
}: {
  active: boolean;
  tone: "red" | "orange" | "blue";
  children: React.ReactNode;
  onClick: () => void;
}) {
  const toneClasses = {
    red: active
      ? "border-red-500/30 bg-red-500/12 text-red-300"
      : "border-white/10 bg-white/[0.03] text-white/55",
    orange: active
      ? "border-orange-500/30 bg-orange-500/12 text-orange-300"
      : "border-white/10 bg-white/[0.03] text-white/55",
    blue: active
      ? "border-blue-500/30 bg-blue-500/12 text-blue-300"
      : "border-white/10 bg-white/[0.03] text-white/55",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${toneClasses[tone]}`}
    >
      {children}
    </button>
  );
}

function ChipEditor({
  items,
  onChange,
  placeholder,
}: {
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
}) {
  const [value, setValue] = useState("");

  const add = () => {
    const next = value.trim();
    if (!next) return;
    if (items.includes(next)) {
      setValue("");
      return;
    }
    onChange([...items, next]);
    setValue("");
  };

  const remove = (item: string) => {
    onChange(items.filter((entry) => entry !== item));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {items.length > 0 ? (
          items.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 text-sm text-white/80"
            >
              {item}
              <button
                type="button"
                onClick={() => remove(item)}
                className="text-white/35 transition-colors hover:text-red-400"
              >
                ×
              </button>
            </span>
          ))
        ) : (
          <p className="text-sm text-white/30">Brak dodanych elementów.</p>
        )}
      </div>

      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          className="h-11 flex-1 rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none transition-colors placeholder:text-white/25 focus:border-city-accent/40 focus:ring-2 focus:ring-city-accent/10"
        />
        <button
          type="button"
          onClick={add}
          className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm font-medium text-white/70 transition-colors hover:border-white/20 hover:text-white"
        >
          Dodaj
        </button>
      </div>
    </div>
  );
}

function ListEditor({
  items,
  onChange,
  placeholder,
}: {
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
}) {
  const add = () => onChange([...items, ""]);

  const update = (index: number, value: string) => {
    onChange(items.map((item, i) => (i === index ? value : item)));
  };

  const remove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col gap-3">
      {items.length > 0 ? (
        items.map((item, index) => (
          <div key={`${index}-${item}`} className="flex items-start gap-2">
            <span className="mt-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-city-accent/12 text-xs font-bold text-city-accent">
              {index + 1}
            </span>
            <textarea
              rows={2}
              value={item}
              onChange={(e) => update(index, e.target.value)}
              placeholder={placeholder}
              className="flex-1 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/25 focus:border-city-accent/40 focus:ring-2 focus:ring-city-accent/10"
            />
            <button
              type="button"
              onClick={() => remove(index)}
              className="mt-1 rounded-xl border border-white/10 px-3 py-2 text-sm text-white/50 transition-colors hover:border-red-500/20 hover:text-red-400"
            >
              Usuń
            </button>
          </div>
        ))
      ) : (
        <p className="text-sm text-white/30">Brak rekomendowanych działań.</p>
      )}

      <button
        type="button"
        onClick={add}
        className="self-start rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white/70 transition-colors hover:border-white/20 hover:text-white"
      >
        Dodaj działanie
      </button>
    </div>
  );
}
