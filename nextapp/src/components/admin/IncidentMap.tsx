"use client";

import { useEffect, useRef } from "react";
import type { IncidentAnalysis, VideoReport } from "@/types/video";
import { getCameraById } from "@/constants/cameras";

interface IncidentMapProps {
  reports: VideoReport[];
  analyses: IncidentAnalysis[];
  onReportClick: (reportId: string) => void;
}

type LeafletModule = typeof import("leaflet");
type LeafletMap = import("leaflet").Map;
type LeafletLayerGroup = import("leaflet").LayerGroup;
type MapWindow = Window & {
  __mapClick?: (reportId: string) => void;
};

const INCIDENT_COLORS: Record<string, string> = {
  fight_violence: "#ef4444",
  road_accident: "#f97316",
  graffiti: "#a855f7",
  illegal_waste: "#eab308",
  infrastructure_damage: "#3b82f6",
  other: "#6b7280",
};

const PRIORITY_RING: Record<string, string> = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
  low: "#22c55e",
};

const INCIDENT_SYMBOL: Record<string, string> = {
  fight_violence: "!",
  road_accident: "A",
  graffiti: "G",
  illegal_waste: "W",
  infrastructure_damage: "I",
  other: "?",
};

function makeMarkerSvg(color: string, symbol: string, ring: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="48" viewBox="0 0 40 48">
    <circle cx="20" cy="20" r="16" fill="${color}" stroke="${ring}" stroke-width="2.5"/>
    <text x="20" y="25" text-anchor="middle" font-size="14" font-family="Arial, sans-serif" font-weight="700" fill="#ffffff">${symbol}</text>
    <polygon points="14,33 26,33 20,44" fill="${color}"/>
  </svg>`;
}

function getIncidentLabel(type: string): string {
  const labels: Record<string, string> = {
    fight_violence: "Bojka / przemoc",
    road_accident: "Wypadek drogowy",
    graffiti: "Graffiti",
    illegal_waste: "Nielegalne odpady",
    infrastructure_damage: "Uszkodzona infrastruktura",
    other: "Inne",
  };
  return labels[type] ?? type;
}

function getPriorityLabel(priority: string): string {
  const labels: Record<string, string> = {
    critical: "Krytyczny",
    high: "Wysoki",
    medium: "Sredni",
    low: "Niski",
  };
  return labels[priority] ?? priority;
}

/**
 * Interaktywna mapa Leaflet inicjalizowana po stronie klienta.
 * Mapa tworzy sie raz, a markery sa odswiezane przy kazdej zmianie danych.
 */
export function IncidentMap({
  reports,
  analyses,
  onReportClick,
}: IncidentMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const leafletRef = useRef<LeafletModule | null>(null);
  const markersLayerRef = useRef<LeafletLayerGroup | null>(null);
  const initializedRef = useRef(false);
  const onReportClickRef = useRef(onReportClick);

  useEffect(() => {
    onReportClickRef.current = onReportClick;
    (window as MapWindow).__mapClick = (id: string) => onReportClick(id);
  }, [onReportClick]);

  useEffect(() => {
    if (!containerRef.current || initializedRef.current) return;
    initializedRef.current = true;

    let cancelled = false;

    import("leaflet").then((L) => {
      if (cancelled || !containerRef.current) return;

      leafletRef.current = L;

      const container = containerRef.current as HTMLDivElement & {
        _leaflet_id?: number | null;
      };
      if (container._leaflet_id) {
        container._leaflet_id = null;
      }

      const map = L.map(container, {
        center: [50.866, 20.628],
        zoom: 13,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      mapRef.current = map;
      markersLayerRef.current = L.layerGroup().addTo(map);

      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        attribution: "&copy; OpenStreetMap &copy; CartoDB",
        subdomains: "abcd",
        maxZoom: 19,
      }).addTo(map);
    });

    (window as MapWindow).__mapClick = (id: string) => onReportClickRef.current(id);

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      leafletRef.current = null;
      markersLayerRef.current = null;
      initializedRef.current = false;
      delete (window as MapWindow).__mapClick;
    };
  }, []);

  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;

    if (!L || !map || !markersLayer) return;

    markersLayer.clearLayers();

    const markerPoints: Array<[number, number]> = [];

    reports.forEach((report) => {
      const camera = getCameraById(report.locationId);
      if (camera?.latitude == null || camera.longitude == null) return;

      const analysis = analyses.find((item) => item.id === report.aiAnalysisId);
      const incidentType = analysis?.incidentType ?? "other";
      const priority = analysis?.priority ?? "low";
      const color = INCIDENT_COLORS[incidentType] ?? "#6b7280";
      const ring = PRIORITY_RING[priority] ?? "#6b7280";
      const symbol = INCIDENT_SYMBOL[incidentType] ?? "?";

      const icon = L.divIcon({
        html: makeMarkerSvg(color, symbol, ring),
        className: "",
        iconSize: [40, 48],
        iconAnchor: [20, 44],
        popupAnchor: [0, -48],
      });

      const marker = L.marker([camera.latitude, camera.longitude], { icon }).addTo(markersLayer);

      const popupHtml = `
        <div style="background:#1a1d2e;border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:12px 14px;min-width:200px;font-family:Inter,sans-serif;color:white;">
          <div style="font-size:11px;color:rgba(255,255,255,0.4);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px">
            ${camera.cameraCode} | ${camera.street}
          </div>
          <div style="font-size:13px;font-weight:600;margin-bottom:8px">
            ${analysis ? getIncidentLabel(analysis.incidentType) : "Brak analizy"}
          </div>
          <div style="margin-bottom:10px">
            <span style="display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:20px;font-size:11px;font-weight:500;background:${ring}22;color:${ring};border:1px solid ${ring}44;">
              <span style="width:6px;height:6px;border-radius:50%;background:${ring};display:inline-block;"></span>
              ${getPriorityLabel(priority)}
            </span>
          </div>
          <button
            onclick="window.__mapClick && window.__mapClick('${report.id}')"
            style="width:100%;padding:8px 0;border-radius:8px;background:#6366f1;color:white;border:none;font-size:12px;font-weight:600;cursor:pointer;"
          >
            Otworz zgloszenie ->
          </button>
        </div>`;

      marker.bindPopup(popupHtml, {
        className: "incident-popup",
        maxWidth: 240,
      });

      markerPoints.push([camera.latitude, camera.longitude]);
    });

    if (markerPoints.length === 1) {
      map.setView(markerPoints[0], 15);
      return;
    }

    if (markerPoints.length > 1) {
      map.fitBounds(markerPoints, {
        padding: [24, 24],
        maxZoom: 15,
      });
    }
  }, [analyses, reports]);

  return (
    <>
      <style>{`
        .incident-popup .leaflet-popup-content-wrapper {
          background: transparent;
          border: none;
          padding: 0;
          box-shadow: 0 8px 32px rgba(0,0,0,0.6);
          border-radius: 12px;
        }
        .incident-popup .leaflet-popup-content { margin: 0; }
        .incident-popup .leaflet-popup-tip { background: #1a1d2e; }
        .leaflet-control-zoom a {
          background: #1a1d2e !important;
          color: rgba(255,255,255,0.7) !important;
          border-color: rgba(255,255,255,0.1) !important;
        }
        .leaflet-control-zoom a:hover {
          background: #1e2035 !important;
          color: white !important;
        }
        .leaflet-control-attribution {
          background: rgba(13,15,26,0.8) !important;
          color: rgba(255,255,255,0.2) !important;
          font-size: 9px !important;
        }
        .leaflet-control-attribution a {
          color: rgba(255,255,255,0.3) !important;
        }
      `}</style>
      <div ref={containerRef} className="h-full w-full" />
    </>
  );
}
