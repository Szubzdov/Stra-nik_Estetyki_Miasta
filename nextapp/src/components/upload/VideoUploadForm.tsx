"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { VideoDropzone } from "./VideoDropzone";
import { LocationSelect } from "./LocationSelect";
import { UploadProgress } from "./UploadProgress";
import { CameraRecorder } from "./CameraRecorder";
import { AnalysisResult } from "./AnalysisResult";
import type { AnalysisStage } from "@/lib/ai/mockPipeline";
import type { UploadResponse, UploadAnalysis } from "@/types/uploadResponse";

type UploadMode = "upload" | "camera";
type Stage = "idle" | "uploading" | "analyzing" | AnalysisStage;

interface ProgressState {
  stage: Stage;
  progress: number;
  message: string;
}

interface ResultState {
  videoId: string;
  fileName: string;
  filePath: string;
  cameraName: string;
  analysis: UploadAnalysis | null;
  analysisError: string | null;
}

export function VideoUploadForm() {
  const router = useRouter();
  const [mode, setMode] = useState<UploadMode>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [locationId, setLocationId] = useState("");
  const [errors, setErrors] = useState<{ file?: string; location?: string }>({});
  const [uploadProgress, setUploadProgress] = useState<ProgressState | null>(null);
  const [result, setResult] = useState<ResultState | null>(null);

  const validate = useCallback(() => {
    const errs: { file?: string; location?: string } = {};
    if (!file) {
      errs.file =
        mode === "camera"
          ? "Najpierw nagraj wideo kamerą."
          : "Wybierz plik wideo przed wysłaniem.";
    }
    if (!locationId) {
      errs.location = "Wybierz lokalizację kamery.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [file, locationId, mode]);

  const handleModeChange = useCallback((nextMode: UploadMode) => {
    setMode(nextMode);
    setFile(null);
    setErrors({});
    setUploadProgress(null);
    setResult(null);
  }, []);

  const handleFileSelect = useCallback((f: File) => {
    setFile(f);
    setErrors((prev) => ({ ...prev, file: undefined }));
    setUploadProgress(null);
    setResult(null);
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!validate() || !file) return;

      setResult(null);

      setUploadProgress({
        stage: "uploading",
        progress: 10,
        message:
          mode === "camera"
            ? "Przesyłanie nagrania z kamerki na serwer…"
            : "Przesyłanie pliku na serwer…",
      });

      const formData = new FormData();
      formData.append("video", file);
      formData.append("locationId", locationId);
      formData.append("sourceMode", mode);

      try {
        // Symulacja progresu uploadu do 85% podczas faktycznego wysyłania
        let simulatedProgress = 10;
        const progressInterval = setInterval(() => {
          simulatedProgress = Math.min(simulatedProgress + Math.random() * 8, 85);
          setUploadProgress({
            stage: "uploading",
            progress: Math.round(simulatedProgress),
            message:
              mode === "camera"
                ? "Przesyłanie nagrania z kamerki na serwer…"
                : "Przesyłanie pliku na serwer…",
          });
        }, 300);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        clearInterval(progressInterval);

        const data: UploadResponse = await res.json();

        if (!res.ok) {
          throw new Error((data as { error?: string }).error ?? "Błąd serwera");
        }

        setUploadProgress({
          stage: "analyzing",
          progress: 90,
          message: "Analiza wideo przez AI…",
        });

        // Krótka pauza by użytkownik zobaczył etap analizy
        await new Promise<void>((r) => setTimeout(r, 800));

        setUploadProgress({
          stage: "completed",
          progress: 100,
          message: "Analiza zakończona.",
        });

        await new Promise<void>((r) => setTimeout(r, 400));

        setResult({
          videoId: data.videoId,
          fileName: data.fileName,
          filePath: data.filePath,
          cameraName: data.cameraName,
          analysis: data.analysis,
          analysisError: data.analysisError,
        });

        setUploadProgress(null);
        setFile(null);
        setLocationId("");
        router.push("/dashboard");
      } catch (err) {
        console.error("[upload] Error:", err);
        setUploadProgress({
          stage: "failed",
          progress: 0,
          message:
            err instanceof Error
              ? err.message
              : "Nieznany błąd. Spróbuj ponownie.",
        });
      }
    },
    [file, locationId, mode, router, validate],
  );

  const isUploading =
    uploadProgress !== null && uploadProgress.stage !== "failed";

  const handleReset = useCallback(() => {
    setResult(null);
    setUploadProgress(null);
    setFile(null);
    setLocationId("");
    setErrors({});
  }, []);

  // Jeśli mamy wynik — pokazujemy AnalysisResult z możliwością nowego zgłoszenia
  if (result) {
    return (
      <div className="flex flex-col gap-6 w-full max-w-xl mx-auto">
        <AnalysisResult
          videoId={result.videoId}
          fileName={result.fileName}
          filePath={result.filePath}
          cameraName={result.cameraName}
          analysis={result.analysis}
          analysisError={result.analysisError}
        />
        <button
          type="button"
          onClick={handleReset}
          className="w-full py-3 rounded-xl font-semibold text-sm text-white/60 border border-white/10 hover:border-white/20 hover:text-white/80 transition-all"
        >
          Wyślij kolejne zgłoszenie
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-6 w-full max-w-xl mx-auto"
    >
      {/* Switch trybów */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-white/5 border border-white/10">
        <button
          type="button"
          onClick={() => handleModeChange("upload")}
          className={`
            py-3 rounded-xl text-sm font-semibold transition-all duration-200
            ${
              mode === "upload"
                ? "bg-city-accent text-white shadow-[0_4px_20px_rgba(99,102,241,0.35)]"
                : "text-white/50 hover:text-white hover:bg-white/5"
            }
          `}
        >
          Prześlij wideo
        </button>

        <button
          type="button"
          onClick={() => handleModeChange("camera")}
          className={`
            py-3 rounded-xl text-sm font-semibold transition-all duration-200
            ${
              mode === "camera"
                ? "bg-city-accent text-white shadow-[0_4px_20px_rgba(99,102,241,0.35)]"
                : "text-white/50 hover:text-white hover:bg-white/5"
            }
          `}
        >
          Użyj kamerki
        </button>
      </div>

      {/* Tryb 1: zwykły upload */}
      {mode === "upload" && (
        <VideoDropzone
          file={file}
          onFile={handleFileSelect}
          error={errors.file}
        />
      )}

      {/* Tryb 2: kamerka */}
      {mode === "camera" && (
        <div className="flex flex-col gap-3">
          <CameraRecorder onRecorded={handleFileSelect} />

          {errors.file && (
            <p className="text-sm text-red-400">{errors.file}</p>
          )}

          {file && (
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-xs uppercase tracking-wider text-white/35 mb-1">
                Gotowe nagranie
              </p>
              <p className="text-sm text-white/80 break-all">{file.name}</p>
              <p className="text-xs text-white/35 mt-1">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          )}
        </div>
      )}

      {/* Select lokalizacji */}
      <LocationSelect
        value={locationId}
        onChange={(v) => {
          setLocationId(v);
          setErrors((e) => ({ ...e, location: undefined }));
        }}
        error={errors.location}
      />

      {/* Progress */}
      {uploadProgress && (
        <UploadProgress
          stage={uploadProgress.stage as Parameters<typeof UploadProgress>[0]["stage"]}
          progress={uploadProgress.progress}
          message={uploadProgress.message}
        />
      )}

      {/* Info o czasie analizy */}
      {uploadProgress?.stage === "analyzing" && (
        <p className="text-xs text-white/35 text-center">
          Analiza klatka po klatce może potrwać kilka minut…
        </p>
      )}

      {/* Retry po błędzie */}
      {uploadProgress?.stage === "failed" && (
        <button
          type="button"
          onClick={() => setUploadProgress(null)}
          className="text-sm text-white/40 hover:text-white/70 underline transition-colors text-center"
        >
          Spróbuj ponownie
        </button>
      )}

      {/* Submit */}
      {!isUploading && uploadProgress?.stage !== "failed" && (
        <button
          type="submit"
          disabled={isUploading}
          className={`
            w-full py-4 rounded-xl font-semibold text-base
            transition-all duration-200 relative overflow-hidden
            ${
              isUploading
                ? "bg-city-accent/40 text-white/40 cursor-not-allowed"
                : "bg-city-accent hover:bg-[#4f52e0] active:scale-[0.99] text-white shadow-[0_4px_20px_rgba(99,102,241,0.4)]"
            }
          `}
        >
          Prześlij zgłoszenie
        </button>
      )}
    </form>
  );
}
