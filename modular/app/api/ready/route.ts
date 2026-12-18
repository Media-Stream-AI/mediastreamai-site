import { NextResponse } from 'next/server';
import { getStore } from '@/lib/server/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Readiness: enquiry storage is reachable and writable. */
export async function GET() {
  const store = getStore();
  try {
    await store.ping();
    return NextResponse.json({ status: 'ready', store: store.kind }, { headers: { 'cache-control': 'no-store' } });
  } catch (e) {
    console.error('[ready] store unavailable', (e as Error).message);
    return NextResponse.json({ status: 'not-ready', store: store.kind }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
