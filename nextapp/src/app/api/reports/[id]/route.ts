import { NextRequest, NextResponse } from "next/server";
import {
  getEnrichedReport,
  updateReport,
  updateAnalysis,
  deleteReport,
  getAnalysisByReportId,
} from "@/lib/db";
import type { ReportStatus, IncidentType, IncidentPriority } from "@/types/video";

interface Params {
  params: { id: string };
}

/** GET /api/reports/[id] */
export async function GET(_req: NextRequest, { params }: Params) {
  const report = getEnrichedReport(params.id);
  if (!report) {
    return NextResponse.json({ error: "Nie znaleziono zgłoszenia." }, { status: 404 });
  }
  return NextResponse.json({ report });
}

/**
 * PATCH /api/reports/[id]
 * Body (wszystkie pola opcjonalne):
 * {
 *   status?: ReportStatus,
 *   analysis?: {
 *     incidentType?, priority?, description?,
 *     suspectedOffense?, healthRisk?, requiresServices?,
 *     eventStartTime?, eventEndTime?,
 *     detectedObjects?, recommendedActions?
 *   }
 * }
 */
export async function PATCH(req: NextRequest, { params }: Params) {
  const body = await req.json().catch(() => ({}));

  const reportPatch: Partial<{ status: ReportStatus }> = {};
  if (body.status) reportPatch.status = body.status as ReportStatus;

  const updatedReport = updateReport(params.id, reportPatch);
  if (!updatedReport) {
    return NextResponse.json({ error: "Nie znaleziono zgłoszenia." }, { status: 404 });
  }

  // Aktualizacja analizy jeśli przekazano
  if (body.analysis) {
    const existing = getAnalysisByReportId(params.id);
    if (existing) {
      const analysisPatch: Partial<{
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
      }> = body.analysis;
      updateAnalysis(existing.id, analysisPatch);
    }
  }

  const result = getEnrichedReport(params.id);
  return NextResponse.json({ report: result });
}

/** DELETE /api/reports/[id] */
export async function DELETE(_req: NextRequest, { params }: Params) {
  const deleted = deleteReport(params.id);
  if (!deleted) {
    return NextResponse.json({ error: "Nie znaleziono zgłoszenia." }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
