'use client';

import { useRef, useState, useCallback } from 'react';

interface VideoPlayerProps {
  src: string;
  seekTo?: number;
  showSpeedControl?: boolean;
  className?: string;
}

const PLAYBACK_SPEEDS = [0.25, 0.5, 0.75, 1, 1.5, 2];

export function VideoPlayer({ src, seekTo, showSpeedControl = true, className = '' }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playbackRate, setPlaybackRate] = useState(1);

  const handleSpeedChange = useCallback((speed: number) => {
    setPlaybackRate(speed);
    if (videoRef.current) videoRef.current.playbackRate = speed;
  }, []);

  const handleSeekToEvent = useCallback(() => {
    if (videoRef.current && seekTo !== undefined) {
      videoRef.current.currentTime = seekTo;
      videoRef.current.play();
    }
  }, [seekTo]);

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
        <video
          ref={videoRef}
          src={src}
          controls
          className="w-full h-full object-contain"
          onLoadedMetadata={() => {
            if (videoRef.current) videoRef.current.playbackRate = playbackRate;
          }}
        >
          Twoja przeglądarka nie obsługuje odtwarzania wideo.
        </video>
      </div>

      {showSpeedControl && (
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-white/40 shrink-0">Prędkość:</span>
            <div className="flex gap-1">
              {PLAYBACK_SPEEDS.map((speed) => (
                <button
                  key={speed}
                  onClick={() => handleSpeedChange(speed)}
                  className={`
                    px-2.5 py-1 rounded-lg text-xs font-mono font-medium transition-colors
                    ${playbackRate === speed
                      ? 'bg-city-accent text-white'
                      : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'
                    }
                  `}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {seekTo !== undefined && (
            <button
              onClick={handleSeekToEvent}
              className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-medium hover:bg-orange-500/20 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
              Skocz do zdarzenia ({formatTime(seekTo)})
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}
