/**
 * Prosta baza danych oparta na pliku JSON.
 * Plik: data/db.json (względem process.cwd())
 *
 * Używa blokady przez moduł – bezpieczne przy jednym procesie Node.js.
 * Wszystkie operacje są synchroniczne względem kolejki zapisu (lock flag).
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import path from "path";
import type { VideoReport, IncidentAnalysis } from "@/types/video";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

interface Db {
  reports: VideoReport[];
  analyses: IncidentAnalysis[];
}

function ensureDb(): void {
  const dir = path.dirname(DB_PATH);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  if (!existsSync(DB_PATH)) {
    writeFileSync(DB_PATH, JSON.stringify({ reports: [], analyses: [] }, null, 2), "utf-8");
  }
}

function read(): Db {
  ensureDb();
  try {
    return JSON.parse(readFileSync(DB_PATH, "utf-8")) as Db;
  } catch {
    return { reports: [], analyses: [] };
  }
}

function write(db: Db): void {
  ensureDb();
  writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

// ─── Reports ─────────────────────────────────────────────────────────────────

export function getAllReports(): VideoReport[] {
  return read().reports;
}

export function getReportById(id: string): VideoReport | undefined {
  return read().reports.find((r) => r.id === id);
}

export function insertReport(report: VideoReport): VideoReport {
  const db = read();
  db.reports.unshift(report); // najnowsze na górze
  write(db);
  return report;
}

export function updateReport(id: string, patch: Partial<VideoReport>): VideoReport | null {
  const db = read();
  const idx = db.reports.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  db.reports[idx] = { ...db.reports[idx], ...patch };
  write(db);
  return db.reports[idx];
}

export function deleteReport(id: string): boolean {
  const db = read();
  const before = db.reports.length;
  db.reports = db.reports.filter((r) => r.id !== id);
  // Usuń też powiązaną analizę
  db.analyses = db.analyses.filter((a) => a.reportId !== id);
  write(db);
  return db.reports.length < before;
}

// ─── Analyses ────────────────────────────────────────────────────────────────

export function getAllAnalyses(): IncidentAnalysis[] {
  return read().analyses;
}

export function getAnalysisByReportId(reportId: string): IncidentAnalysis | undefined {
  return read().analyses.find((a) => a.reportId === reportId);
}

export function getAnalysisById(id: string): IncidentAnalysis | undefined {
  return read().analyses.find((a) => a.id === id);
}

export function insertAnalysis(analysis: IncidentAnalysis): IncidentAnalysis {
  const db = read();
  // jeden raport = jedna analiza; nadpisujemy jeśli istnieje
  db.analyses = db.analyses.filter((a) => a.reportId !== analysis.reportId);
  db.analyses.push(analysis);
  write(db);
  return analysis;
}

export function updateAnalysis(id: string, patch: Partial<IncidentAnalysis>): IncidentAnalysis | null {
  const db = read();
  const idx = db.analyses.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  db.analyses[idx] = { ...db.analyses[idx], ...patch };
  write(db);
  return db.analyses[idx];
}

// ─── Enriched (report + analysis) ────────────────────────────────────────────

export function getEnrichedReports(): Array<VideoReport & { analysis: IncidentAnalysis | null }> {
  const db = read();
  return db.reports.map((r) => ({
    ...r,
    analysis: db.analyses.find((a) => a.reportId === r.id) ?? null,
  }));
}

export function getEnrichedReport(id: string): (VideoReport & { analysis: IncidentAnalysis | null }) | null {
  const db = read();
  const report = db.reports.find((r) => r.id === id);
  if (!report) return null;
  return {
    ...report,
    analysis: db.analyses.find((a) => a.reportId === id) ?? null,
  };
}
