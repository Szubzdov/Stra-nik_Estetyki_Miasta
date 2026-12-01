"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type {
  VideoReport,
  IncidentAnalysis,
  ReportStatus,
} from "@/types/video";
import { CAMERA_LOCATIONS } from "@/constants/cameras";
import { INCIDENT_TYPE_LABEL, PRIORITY_LABEL } from "@/types/video";

import {
  ReportFilters,
  DEFAULT_FILTERS,
  type ReportFiltersState,
} from "@/components/admin/ReportFilters";
import { PriorityBadge } from "@/components/admin/PriorityBadge";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ReportModal } from "@/components/admin/ReportModal";
import { ConfirmDeleteModal } from "@/components/admin/ConfirmDeleteModal";
import { type ReportEditDraft } from "@/components/admin/AIAnalysisEditor";

const IncidentMap = dynamic(
  () => import("@/components/admin/IncidentMap").then((m) => m.IncidentMap),
  { ssr: false, loading: () => <MapSkeleton /> },
);

type AlertAction = "police" | "ambulance" | "fire" | "false_alarm";
type EnrichedReport = VideoReport & { analysis: IncidentAnalysis | null };

const PRIORITY_ORDER: Record<string, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};
const PAGE_SIZE = 10;

void PRIORITY_LABEL;

export default function DashboardPage() {
  const [reports, setReports] = useState<EnrichedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ReportFiltersState>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError(null);
      const res = await fetch("/api/reports");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setReports(data.reports ?? []);
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : "Blad pobierania danych.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const selectedReport = selectedReportId
    ? (reports.find((r) => r.id === selectedReportId) ?? null)
    : null;
  const selectedAnalysis = selectedReport?.analysis ?? null;

  const filteredReports = useMemo(() => {
    let result = [...reports];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter((r) => {
        const camera = CAMERA_LOCATIONS.find((c) => c.id === r.locationId);
        return (
          r.analysis?.description.toLowerCase().includes(q) ||
          camera?.street.toLowerCase().includes(q) ||
          r.originalFileName.toLowerCase().includes(q)
        );
      });
    }
    if (filters.incidentType)
      result = result.filter((r) => r.analysis?.incidentType === filters.incidentType);
    if (filters.priority)
      result = result.filter((r) => r.analysis?.priority === filters.priority);
    if (filters.status)
      result = result.filter((r) => r.status === filters.status);
    if (filters.locationId)
      result = result.filter((r) => r.locationId === filters.locationId);

    result.sort((a, b) => {
      if (filters.sortBy === "priority") {
        const pa = a.analysis?.priority ?? "low";
        const pb = b.analysis?.priority ?? "low";
        const diff = (PRIORITY_ORDER[pa] ?? 3) - (PRIORITY_ORDER[pb] ?? 3);
        return filters.sortDir === "asc" ? -diff : diff;
      }
      const diff = new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime();
      return filters.sortDir === "asc" ? diff : -diff;
    });

    return result;
  }, [reports, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / PAGE_SIZE));
  const paginated = filteredReports.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleStatusChange = useCallback(async (reportId: string, status: ReportStatus) => {
    setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
    await fetch(`/api/reports/${reportId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  }, []);

  const handleSaveEdit = useCallback(async (reportId: string, draft: ReportEditDraft) => {
    const res = await fetch(`/api/reports/${reportId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: draft.status,
        analysis: {
          incidentType: draft.incidentType,
          priority: draft.priority,
          description: draft.description,
          suspectedOffense: draft.suspectedOffense,
          healthRisk: draft.healthRisk,
          requiresServices: draft.requiresServices,
          eventStartTime: draft.eventStartTime,
          eventEndTime: draft.eventEndTime,
          detectedObjects: draft.detectedObjects,
          recommendedActions: draft.recommendedActions,
        },
      }),
    });
    if (!res.ok) throw new Error("Nie udalo sie zapisac zmian.");
    const data = await res.json();
    setReports((prev) => prev.map((r) => (r.id === reportId ? data.report : r)));
  }, []);

  const handleDelete = useCallback(async (reportId: string) => {
    await fetch(`/api/reports/${reportId}`, { method: "DELETE" });
    setReports((prev) => prev.filter((r) => r.id !== reportId));
    setDeleteTarget(null);
    setSelectedReportId(null);
  }, []);

  const handleAlertAction = useCallback(async (reportId: string, action: AlertAction) => {
    const status: ReportStatus =
      action === "false_alarm" ? "false_alarm" : "intervention_completed";
    await handleStatusChange(reportId, status);
    setSelectedReportId(null);
  }, [handleStatusChange]);

  const locationOptions = CAMERA_LOCATIONS.map((c) => ({
    id: c.id,
    label: `[${c.cameraCode}] ${c.street}`,
  }));

  return (
    <>
      <div className="min-h-screen bg-city-bg flex">
        <main className="flex-1 flex flex-col overflow-hidden min-w-0">
          <div className="shrink-0 flex items-center justify-between px-6 py-3 border-b border-white/6 bg-city-secondary">
            <div>
              <h1 className="text-white font-semibold text-base">Panel operacyjny</h1>
              <p className="text-white/30 text-xs mt-0.5">
                {reports.length} zgloszen | {CAMERA_LOCATIONS.length} aktywnych kamer
              </p>
            </div>
            <div className="flex items-center gap-3">
              <a
                href="/docs/openapi.yaml"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/8 px-2.5 py-2 text-[11px] uppercase tracking-[0.18em] text-white/35 transition-colors hover:border-white/20 hover:text-white/70"
                title="Dokumentacja API w formacie OpenAPI"
              >
                API
              </a>
              <Link
                href="/zgloszenie"
                className="inline-flex items-center gap-2 rounded-xl bg-city-accent px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(99,102,241,0.28)] transition-all hover:bg-[#5457ee] hover:shadow-[0_14px_34px_rgba(99,102,241,0.34)]"
              >
                <span className="text-base leading-none">+</span>
                <span>Nowe zgloszenie</span>
              </Link>
              <button
                onClick={fetchReports}
                disabled={loading}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-2 text-xs text-white/50 transition-colors hover:border-white/20 hover:text-white disabled:opacity-40"
              >
                <svg
                  className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Odswiez
              </button>
            </div>
          </div>

          <div className="container mx-auto flex-1 overflow-y-auto">
            <div
              className="map-container mx-6 mt-5 overflow-hidden rounded-2xl border border-white/8"
              style={{ height: "380px" }}
            >
              <IncidentMap
                reports={reports}
                analyses={reports
                  .map((r) => r.analysis)
                  .filter((a): a is IncidentAnalysis => a !== null)}
                onReportClick={(id) => setSelectedReportId(id)}
              />
            </div>

            <div className="mx-6 mt-5">
              <ReportFilters
                filters={filters}
                onChange={(f) => {
                  setFilters(f);
                  setPage(1);
                }}
                locationOptions={locationOptions}
              />
            </div>

            {fetchError && !loading && (
              <div className="mx-6 mt-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">
                Blad ladowania: {fetchError}
                <button onClick={fetchReports} className="ml-3 text-red-400 underline hover:text-red-300">
                  Sprobuj ponownie
                </button>
              </div>
            )}

            {!loading && !fetchError && (
              <div className="mx-6 mt-4 flex items-center justify-between">
                <p className="text-xs text-white/40">
                  {filteredReports.length === 0
                    ? "Brak zgloszen"
                    : `${filteredReports.length} zgloszen | strona ${page} z ${totalPages}`}
                </p>
              </div>
            )}

            {loading && (
              <div className="mx-6 mt-8 flex items-center justify-center gap-3 py-12 text-sm text-white/30">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-city-accent border-t-transparent" />
                Ladowanie zgloszen...
              </div>
            )}

            {!loading && !fetchError && (
              <div className="mx-6 mt-3 mb-6 overflow-hidden rounded-2xl border border-white/8">
                <div className="grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr_80px] gap-4 border-b border-white/6 bg-white/3 px-5 py-3">
                  {["Incydent", "Lokalizacja", "Priorytet", "Status", "Data", ""].map((h) => (
                    <p key={h} className="text-xs font-medium uppercase tracking-wider text-white/30">{h}</p>
                  ))}
                </div>

                {paginated.length === 0 ? (
                  <div className="flex items-center justify-center py-16 text-sm text-white/25">
                    Brak zgloszen spelniajacych kryteria
                  </div>
                ) : (
                  paginated.map((report, i) => {
                    const { analysis } = report;
                    const camera = CAMERA_LOCATIONS.find((c) => c.id === report.locationId);
                    const isCritical = analysis?.priority === "critical";

                    return (
                      <div
                        key={report.id}
                        onClick={() => setSelectedReportId(report.id)}
                        className={[
                          "grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr_80px] gap-4 px-5 py-4",
                          "group cursor-pointer border-b border-white/4 transition-colors last:border-0",
                          isCritical ? "bg-red-950/10 hover:bg-red-950/20" : "hover:bg-white/3",
                          i % 2 !== 0 ? "bg-white/[0.01]" : "",
                        ].join(" ")}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          {isCritical && (
                            <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-red-500" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">
                              {analysis ? INCIDENT_TYPE_LABEL[analysis.incidentType] : "-"}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-white/30">
                              {report.originalFileName}
                            </p>
                          </div>
                        </div>

                        <div className="flex min-w-0 flex-col justify-center">
                          <p className="truncate text-sm text-white/70">
                            {camera ? `[${camera.cameraCode}] ${camera.street}` : report.locationId}
                          </p>
                          {camera && (
                            <p className="truncate text-xs text-white/25">{camera.area}</p>
                          )}
                        </div>

                        <div className="flex items-center">
                          {analysis
                            ? <PriorityBadge priority={analysis.priority} pulse={isCritical} />
                            : <span className="text-xs text-white/20">-</span>}
                        </div>

                        <div className="flex items-center">
                          <StatusBadge status={report.status} />
                        </div>

                        <div className="flex flex-col justify-center">
                          <p className="font-mono text-xs text-white/50">
                            {new Date(report.uploadedAt).toLocaleDateString("pl-PL", {
                              day: "2-digit", month: "2-digit", year: "numeric",
                            })}
                          </p>
                          <p className="font-mono text-xs text-white/25">
                            {new Date(report.uploadedAt).toLocaleTimeString("pl-PL", {
                              hour: "2-digit", minute: "2-digit",
                            })}
                          </p>
                        </div>

                        <div className="flex items-center justify-end">
                          <span className="text-xs font-medium text-city-accent opacity-0 transition-opacity group-hover:opacity-100">
                            Otworz {"->"}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {totalPages > 1 && !loading && (
              <div className="flex items-center justify-center gap-2 pb-6">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="rounded-lg border border-white/8 px-3 py-1.5 text-sm text-white/50 transition-colors hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                >{"<-"}</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`h-8 w-8 rounded-lg text-sm font-medium transition-colors ${
                      page === p
                        ? "bg-city-accent text-white"
                        : "border border-white/8 text-white/50 hover:border-white/20 hover:text-white"
                    }`}
                  >{p}</button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="rounded-lg border border-white/8 px-3 py-1.5 text-sm text-white/50 transition-colors hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                >{"->"}</button>
              </div>
            )}
          </div>
        </main>
      </div>

      {selectedReport && (
        <ReportModal
          report={selectedReport}
          analysis={selectedAnalysis}
          onClose={() => setSelectedReportId(null)}
          onStatusChange={handleStatusChange}
          onDelete={() => setDeleteTarget(selectedReport.id)}
          onAction={handleAlertAction}
          onSaveEdit={handleSaveEdit}
        />
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          reportId={deleteTarget}
          onConfirm={() => handleDelete(deleteTarget)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}

function MapSkeleton() {
  return (
    <div className="container flex h-full w-full items-center justify-center rounded-xl bg-city-card">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-city-accent border-t-transparent" />
        <p className="text-sm text-white/30">Ladowanie mapy...</p>
      </div>
    </div>
  );
}
