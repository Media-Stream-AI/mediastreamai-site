import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Liveness for MSAI HOST (readiness and liveness probes call GET /health). */
export function GET() {
  return NextResponse.json(
    { status: "ok", service: "mediastreamai-site", commit: process.env.GIT_SHA ?? null, time: new Date().toISOString() },
    { headers: { "cache-control": "no-store" } },
  );
}
