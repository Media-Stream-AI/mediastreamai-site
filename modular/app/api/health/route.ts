import { NextResponse } from 'next/server';
import { P11 } from '@/lib/spec/p11';

export const dynamic = 'force-dynamic';

/** Liveness: the process is serving requests. */
export function GET() {
  return NextResponse.json(
    { status: 'ok', service: 'msai-modular', version: process.env.APP_VERSION ?? 'dev', commit: process.env.GIT_SHA ?? null, registry: P11.revision, time: new Date().toISOString() },
    { headers: { 'cache-control': 'no-store' } },
  );
}
