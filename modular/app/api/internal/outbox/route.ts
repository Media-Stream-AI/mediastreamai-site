import { NextResponse, type NextRequest } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { getStore } from '@/lib/server/store';
import { drainOutbox, salesConfigured } from '@/lib/server/sales';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function authorised(req: NextRequest): boolean {
  const expected = process.env.OUTBOX_TOKEN;
  if (!expected || expected.length < 24) return false;
  const got = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  const a = Buffer.from(got);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Process due outbox items. Invoked by the in-cluster CronJob only. */
export async function POST(req: NextRequest) {
  if (!authorised(req)) return NextResponse.json({ ok: false }, { status: 404 });
  const store = getStore();
  const results = salesConfigured() ? await drainOutbox(store) : [];
  return NextResponse.json({ ok: true, salesConfigured: salesConfigured(), processed: results.length, results: results.map((r) => ({ id: r.id, status: r.status, attempts: r.attempts, lastError: r.lastError })), stats: await store.stats() });
}

export async function GET(req: NextRequest) {
  if (!authorised(req)) return NextResponse.json({ ok: false }, { status: 404 });
  const store = getStore();
  return NextResponse.json({ ok: true, store: store.kind, salesConfigured: salesConfigured(), stats: await store.stats() });
}
