import { NextResponse, type NextRequest } from 'next/server';
import { submitEnquiry } from '@/lib/server/enquiries';
import { clientIp } from '@/lib/server/ratelimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY = 32 * 1024;

export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ ok: false, error: 'Cross-origin submissions are not accepted.' }, { status: 403 });
  }
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) {
    return NextResponse.json({ ok: false, error: 'Expected JSON.' }, { status: 415 });
  }
  const text = await req.text();
  if (text.length > MAX_BODY) return NextResponse.json({ ok: false, error: 'Submission too large.' }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 });
  }
  try {
    const r = await submitEnquiry(body, {
      ip: clientIp(req.headers),
      userAgent: req.headers.get('user-agent') ?? '',
      idempotencyKey: req.headers.get('idempotency-key'),
    });
    return NextResponse.json(r.body, { status: r.status, headers: { 'cache-control': 'no-store', ...r.headers } });
  } catch (e) {
    console.error('[enquiries] storage failure', (e as Error).message);
    return NextResponse.json(
      { ok: false, error: 'We could not store your enquiry just now. Please try again shortly or email contact@mediastreamai.com.' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  }
}
