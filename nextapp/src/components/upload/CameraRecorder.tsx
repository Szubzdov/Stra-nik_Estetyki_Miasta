"use client";

import { useRef, useState, useCallback, useEffect } from "react";

interface CameraRecorderProps {
  onRecorded: (file: File) => void;
}

type RecorderState =
  | "idle"
  | "requesting"
  | "preview"
  | "recording"
  | "recorded"
  | "error";

export function CameraRecorder({ onRecorded }: CameraRecorderProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [state, setState] = useState<RecorderState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearRecordedPreview = useCallback(() => {
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
  }, [recordedUrl]);

  useEffect(() => {
    return () => {
      clearTimer();
      stopStream();

      if (videoRef.current) {
        videoRef.current.srcObject = null;
        videoRef.current.src = "";
      }

      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);
      }
    };
  }, [clearTimer, stopStream, recordedUrl]);

  const startCamera = useCallback(async () => {
    clearTimer();
    stopStream();
    clearRecordedPreview();

    if (videoRef.current) {
      videoRef.current.src = "";
      videoRef.current.srcObject = null;
    }

    setElapsed(0);
    setErrorMsg("");
    setState("requesting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: true,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
      }

      setState("preview");
    } catch (err: any) {
      setErrorMsg(
        err?.name === "NotAllowedError"
          ? "Brak dostępu do kamery. Zezwól na dostęp w ustawieniach przeglądarki."
          : "Nie można uruchomić kamery. Sprawdź, czy urządzenie jest dostępne.",
      );
      setState("error");
    }
  }, [clearRecordedPreview, clearTimer, stopStream]);

  const startRecording = useCallback(() => {
    if (!streamRef.current) return;

    chunksRef.current = [];

    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";

    const recorder = new MediaRecorder(streamRef.current, { mimeType });
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeType });
      const fileName = `nagranie_kamera_${new Date()
        .toISOString()
        .slice(0, 19)
        .replace(/:/g, "-")}.webm`;

      const file = new File([blob], fileName, { type: mimeType });
      const url = URL.createObjectURL(blob);

      if (videoRef.current) {
        videoRef.current.srcObject = null;
        videoRef.current.src = url;
        videoRef.current.muted = false;
      }

      setRecordedUrl(url);
      stopStream();
      onRecorded(file);
      setState("recorded");
    };

    recorder.start(200);
    setElapsed(0);
    setState("recording");

    timerRef.current = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
  }, [onRecorded, stopStream]);

  const stopRecording = useCallback(() => {
    clearTimer();
    mediaRecorderRef.current?.stop();
  }, [clearTimer]);

  const reset = useCallback(() => {
    clearTimer();
    stopStream();
    clearRecordedPreview();

    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current.src = "";
    }

    setElapsed(0);
    setErrorMsg("");
    setState("idle");
  }, [clearRecordedPreview, clearTimer, stopStream]);

  const formatTime = (seconds: number) =>
    `${Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

  return (
    <div className="flex flex-col gap-4">
      <div
        className={`
          relative overflow-hidden rounded-2xl border-2 bg-black aspect-video transition-colors
          ${state === "recording" ? "border-red-500" : "border-white/10"}
        `}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          controls={state === "recorded"}
          className="h-full w-full object-cover"
        />

        {(state === "idle" || state === "requesting" || state === "error") && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-city-card">
            {state === "requesting" ? (
              <>
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-city-accent border-t-transparent" />
                <p className="text-sm text-white/50">
                  Prośba o dostęp do kamery…
                </p>
              </>
            ) : state === "error" ? (
              <>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10">
                  <svg
                    className="h-7 w-7 text-red-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 3l18 18"
                    />
                  </svg>
                </div>
                <p className="max-w-xs text-center text-sm text-red-400">
                  {errorMsg}
                </p>
              </>
            ) : (
              <>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5">
                  <svg
                    className="h-7 w-7 text-white/30"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"
                    />
                  </svg>
                </div>
                <p className="text-sm text-white/30">Kamera nie uruchomiona</p>
              </>
            )}
          </div>
        )}

        {state === "recording" && (
          <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full border border-red-500/40 bg-black/60 px-3 py-1.5">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
            <span className="font-mono text-xs font-bold text-red-400">
              {formatTime(elapsed)}
            </span>
          </div>
        )}

        {state === "recorded" && (
          <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/20 px-3 py-1.5">
            <svg
              className="h-3.5 w-3.5 text-green-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M5 13l4 4L19 7"
              />
            </svg>
            <span className="text-xs font-medium text-green-400">
              Nagrano · {formatTime(elapsed)}
            </span>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        {state === "idle" && (
          <button
            type="button"
            onClick={startCamera}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-city-accent py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4f52e0] shadow-[0_4px_20px_rgba(99,102,241,0.3)]"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"
              />
            </svg>
            Uruchom kamerę
          </button>
        )}

        {state === "error" && (
          <button
            type="button"
            onClick={startCamera}
            className="flex-1 rounded-xl border border-white/10 py-3 text-sm font-medium text-white/60 transition-colors hover:border-white/20 hover:text-white"
          >
            Spróbuj ponownie
          </button>
        )}

        {state === "preview" && (
          <>
            <button
              type="button"
              onClick={startRecording}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-500 shadow-[0_4px_20px_rgba(239,68,68,0.3)]"
            >
              <span className="h-3 w-3 rounded-full bg-white" />
              Rozpocznij nagrywanie
            </button>

            <button
              type="button"
              onClick={reset}
              className="rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-white/60 transition-colors hover:border-white/20 hover:text-white"
            >
              Anuluj
            </button>
          </>
        )}

        {state === "recording" && (
          <button
            type="button"
            onClick={stopRecording}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15"
          >
            <span className="h-3 w-3 rounded bg-white" />
            Zatrzymaj nagranie
          </button>
        )}

        {state === "recorded" && (
          <button
            type="button"
            onClick={reset}
            className="flex-1 rounded-xl border border-white/10 py-3 text-sm font-medium text-white/60 transition-colors hover:border-white/20 hover:text-white"
          >
            Nagraj ponownie
          </button>
        )}
      </div>

      {state === "recorded" && (
        <p className="text-center text-xs text-green-400/70">
          Nagranie gotowe — teraz wybierz lokalizację kamery i prześlij
          zgłoszenie.
        </p>
      )}
    </div>
  );
}
