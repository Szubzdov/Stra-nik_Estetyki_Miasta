"use client";

import type {
  IncidentType,
  IncidentPriority,
  ReportStatus,
} from "@/types/video";
import {
  INCIDENT_TYPE_LABEL,
  PRIORITY_LABEL,
  REPORT_STATUS_LABEL,
} from "@/types/video";

export interface ReportFiltersState {
  search: string;
  incidentType: IncidentType | "";
  priority: IncidentPriority | "";
  status: ReportStatus | "";
  locationId: string;
  sortBy: "uploadedAt" | "priority";
  sortDir: "asc" | "desc";
}

interface ReportFiltersProps {
  filters: ReportFiltersState;
  onChange: (filters: ReportFiltersState) => void;
  locationOptions: Array<{ id: string; label: string }>;
}

export const DEFAULT_FILTERS: ReportFiltersState = {
  search: "",
  incidentType: "",
  priority: "",
  status: "",
  locationId: "",
  sortBy: "uploadedAt",
  sortDir: "desc",
};

/**
 * Pasek filtrów panelu admina.
 * Desktop: jeden rząd.
 * Mniejsze szerokości: poziomy scroll zamiast brzydkiego łamania.
 */
export function ReportFilters({
  filters,
  onChange,
  locationOptions,
}: ReportFiltersProps) {
  const set = (patch: Partial<ReportFiltersState>) =>
    onChange({ ...filters, ...patch });

  const hasActive =
    !!filters.search ||
    !!filters.incidentType ||
    !!filters.priority ||
    !!filters.status ||
    !!filters.locationId;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 md:p-4 shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
      <div className="overflow-x-auto">
        <div className="flex min-w-max items-center gap-3">
          {/* Search */}
          <div className="relative min-w-[320px] flex-1 xl:min-w-[420px]">
            <svg
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>

            <input
              type="text"
              placeholder="Szukaj po opisie, lokalizacji..."
              value={filters.search}
              onChange={(e) => set({ search: e.target.value })}
              className="
                h-12 w-full rounded-2xl border border-white/12 bg-white/[0.035]
                pl-11 pr-4 text-sm text-white placeholder:text-white/28
                outline-none transition-all
                hover:border-white/20
                focus:border-city-accent/50 focus:bg-white/[0.05] focus:ring-2 focus:ring-city-accent/15
              "
            />
          </div>

          {/* Typ incydentu */}
          <FilterSelect
            value={filters.incidentType}
            onChange={(v) => set({ incidentType: v as IncidentType | "" })}
            placeholder="Typ incydentu"
            widthClass="w-[200px]"
            options={Object.entries(INCIDENT_TYPE_LABEL).map(([k, v]) => ({
              value: k,
              label: v,
            }))}
          />

          {/* Priorytet */}
          <FilterSelect
            value={filters.priority}
            onChange={(v) => set({ priority: v as IncidentPriority | "" })}
            placeholder="Priorytet"
            widthClass="w-[150px]"
            options={Object.entries(PRIORITY_LABEL).map(([k, v]) => ({
              value: k,
              label: v,
            }))}
          />

          {/* Status */}
          <FilterSelect
            value={filters.status}
            onChange={(v) => set({ status: v as ReportStatus | "" })}
            placeholder="Status"
            widthClass="w-[160px]"
            options={Object.entries(REPORT_STATUS_LABEL).map(([k, v]) => ({
              value: k,
              label: v,
            }))}
          />

          {/* Lokalizacja */}
          <FilterSelect
            value={filters.locationId}
            onChange={(v) => set({ locationId: v })}
            placeholder="Lokalizacja"
            widthClass="w-[230px]"
            options={locationOptions.map((l) => ({
              value: l.id,
              label: l.label,
            }))}
          />

          {/* Sort */}
          <FilterSelect
            value={`${filters.sortBy}_${filters.sortDir}`}
            onChange={(value) => {
              const [by, dir] = value.split("_") as [
                ReportFiltersState["sortBy"],
                ReportFiltersState["sortDir"],
              ];
              set({ sortBy: by, sortDir: dir });
            }}
            placeholder="Sortowanie"
            widthClass="w-[150px]"
            options={[
              { value: "uploadedAt_desc", label: "Najnowsze" },
              { value: "uploadedAt_asc", label: "Najstarsze" },
              { value: "priority_desc", label: "Priorytet ↓" },
              { value: "priority_asc", label: "Priorytet ↑" },
            ]}
          />

          {/* Clear */}
          {hasActive && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_FILTERS)}
              className="
                h-12 shrink-0 rounded-2xl border border-white/10 bg-white/[0.025]
                px-4 text-sm font-medium text-white/55 transition-all
                hover:border-white/20 hover:bg-white/[0.05] hover:text-white
              "
            >
              Wyczyść
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
  widthClass = "w-[180px]",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: Array<{ value: string; label: string }>;
  widthClass?: string;
}) {
  const isActive = Boolean(value);

  return (
    <div className={`relative shrink-0 ${widthClass}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`
          h-12 w-full appearance-none rounded-2xl border px-4 pr-11 text-sm outline-none transition-all
          ${
            isActive
              ? "border-city-accent/35 bg-city-accent/10 text-white"
              : "border-white/12 bg-white/[0.035] text-white/72 hover:border-white/20"
          }
          focus:border-city-accent/50 focus:ring-2 focus:ring-city-accent/15
        `}
      >
        <option value="" className="bg-city-card text-white/70">
          {placeholder}
        </option>

        {options.map((o) => (
          <option
            key={o.value}
            value={o.value}
            className="bg-city-card text-white"
          >
            {o.label}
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
  );
}
