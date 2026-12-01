import { NextResponse } from "next/server";
import { getEnrichedReports } from "@/lib/db";

/** GET /api/reports — lista wszystkich zgłoszeń z analizą */
export async function GET() {
  const reports = getEnrichedReports();
  return NextResponse.json({ reports });
}
