import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { storeVideoFile, validateVideoFile } from "@/lib/storage/videoStorage";
import { CAMERA_LOCATIONS } from "@/constants/cameras";
import { insertReport, insertAnalysis } from "@/lib/db";
import type { VideoReport, IncidentAnalysis, IncidentType, IncidentPriority } from "@/types/video";

function normalizeMimeType(mimeType: string | null | undefined) {
  if (!mimeType) return "";
  return mimeType.split(";")[0].trim().toLowerCase();
}

/** Wynik zwracany przez serwis Python */
interface PythonAnalysisResult {
  detected: boolean;
  frames_analyzed: number;
  frame_number?: number;
  typ_incydentu: string;
  priorytet: string;
  confidence_score: number;
  opis: string;
  wykryte_elementy: string[];
  rekomendowane_dzialania: string;
  sluzby: string[];
}

function mapPriority(pl: string): IncidentPriority {
  const m: Record<string, IncidentPriority> = {
    niski: "low",
    średni: "medium",
    wysoki: "high",
    krytyczny: "critical",
  };
  return m[pl.toLowerCase()] ?? "low";
}

function mapIncidentType(pl: string): IncidentType {
  const m: Record<string, IncidentType> = {
    "wypadki drogowe": "road_accident",
    bójki: "fight_violence",
    wandalizm: "graffiti",
    zaśmiecanie: "illegal_waste",
    inne: "other",
    "brak zagrożenia": "other",
  };
  return m[pl.toLowerCase()] ?? "other";
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const file = formData.get("video");
    const locationId = formData.get("locationId");
    const sourceMode = formData.get("sourceMode");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Brak pliku wideo." }, { status: 400 });
    }

    if (typeof locationId !== "string" || !locationId.trim()) {
      return NextResponse.json({ error: "Brak wybranej lokalizacji." }, { status: 400 });
    }

    const normalizedMimeType = normalizeMimeType(file.type);
    const validation = validateVideoFile(normalizedMimeType, file.size, file.name);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 422 });
    }

    const videoId = randomUUID();
    const buffer = Buffer.from(await file.arrayBuffer());

    const camera = CAMERA_LOCATIONS.find((c) => c.id === locationId.trim());
    const cameraName = camera
      ? `[${camera.cameraCode}] ${camera.name} — ${camera.street}, ${camera.city}`
      : locationId.trim();

    const meta = await storeVideoFile(buffer, file.name, normalizedMimeType, videoId);

    // ── Wywołanie serwisu Python ────────────────────────────────────────────
    const pythonUrl = process.env.PYTHON_SERVICE_URL ?? "http://localhost:8000";
    let pyResult: PythonAnalysisResult | null = null;
    let analysisError: string | null = null;

    try {
      const pyRes = await fetch(`${pythonUrl}/analyze-video`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filePath: meta.storedPath }),
        signal: AbortSignal.timeout(5 * 60 * 1000),
      });

      if (pyRes.ok) {
        pyResult = (await pyRes.json()) as PythonAnalysisResult;
      } else {
        analysisError = `Serwis analizy zwrócił błąd ${pyRes.status}: ${await pyRes.text()}`;
        console.error("[upload] Python service error:", analysisError);
      }
    } catch (pyErr) {
      analysisError = pyErr instanceof Error ? pyErr.message : "Nie można połączyć się z serwisem analizy.";
      console.error("[upload] Python service unreachable:", pyErr);
    }

    // ── Zapis raportu do JSON DB ────────────────────────────────────────────
    const now = new Date().toISOString();
    const analysisId = pyResult ? randomUUID() : null;

    const report: VideoReport = {
      id: videoId,
      videoUrl: meta.publicUrl,
      originalFileName: meta.originalName,
      uploadedAt: now,
      locationId: locationId.trim(),
      status: "pending",
      processingStatus: pyResult ? "completed" : analysisError ? "failed" : "uploaded",
      originalSizeBytes: meta.originalSizeBytes,
      compressedSizeBytes: null,
      thumbnailUrl: null,
      duration: null,
      aiAnalysisId: analysisId,
    };

    insertReport(report);

    // ── Zapis analizy do JSON DB ────────────────────────────────────────────
    let savedAnalysis: IncidentAnalysis | null = null;

    if (pyResult && analysisId) {
      const services = pyResult.sluzby ?? [];
      savedAnalysis = {
        id: analysisId,
        reportId: videoId,
        incidentType: mapIncidentType(pyResult.typ_incydentu),
        description: pyResult.opis,
        priority: mapPriority(pyResult.priorytet),
        confidence: Math.round(pyResult.confidence_score * 100),
        suspectedOffense: pyResult.detected,
        healthRisk: services.includes("pogotowie"),
        requiresServices: services.length > 0,
        recommendedActions: [pyResult.rekomendowane_dzialania].filter(Boolean),
        detectedObjects: pyResult.wykryte_elementy ?? [],
        eventStartTime: pyResult.frame_number
          ? Math.floor(pyResult.frame_number / 25)
          : 0,
        eventEndTime: null,
        framesAnalyzed: pyResult.frames_analyzed,
        createdAt: now,
      };

      insertAnalysis(savedAnalysis);
    }

    // ── Odpowiedź do frontendu ──────────────────────────────────────────────
    return NextResponse.json(
      {
        success: true,
        videoId,
        fileName: meta.storedFileName,
        filePath: meta.publicUrl,
        cameraName,
        analysis: savedAnalysis
          ? {
              detected: pyResult!.detected,
              framesAnalyzed: pyResult!.frames_analyzed,
              incidentType: savedAnalysis.incidentType,
              incidentTypePl: pyResult!.typ_incydentu,
              priority: savedAnalysis.priority,
              priorityPl: pyResult!.priorytet,
              confidence: savedAnalysis.confidence,
              description: savedAnalysis.description,
              detectedObjects: savedAnalysis.detectedObjects,
              recommendedActions: savedAnalysis.recommendedActions[0] ?? "",
              services: pyResult!.sluzby ?? [],
            }
          : null,
        analysisError,
        reportId: videoId,
        report,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[upload] Error:", error);
    return NextResponse.json({ error: "Wystąpił błąd podczas przesyłania pliku." }, { status: 500 });
  }
}
