import { NextResponse } from 'next/server';
import { REGISTRY_VERSION } from '@/lib/spec/registry';

export const dynamic = 'force-dynamic';

/** Liveness: the process is serving requests. */
export function GET() {
  return NextResponse.json(
    { status: 'ok', service: 'msai-modular', version: process.env.APP_VERSION ?? 'dev', commit: process.env.GIT_SHA ?? null, registry: REGISTRY_VERSION, time: new Date().toISOString() },
    { headers: { 'cache-control': 'no-store' } },
  );
}
