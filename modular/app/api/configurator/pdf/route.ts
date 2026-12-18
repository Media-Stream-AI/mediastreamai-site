import { type NextRequest } from 'next/server';
import { configInputSchema } from '@/lib/server/validation';
import { configurationPdf } from '@/lib/server/documents';
import { RateLimiter, clientIp } from '@/lib/server/ratelimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const limiter = new RateLimiter(30, 10 * 60 * 1000);

export async function POST(req: NextRequest) {
  if (!limiter.hit(clientIp(req.headers)).allowed) return new Response('Too many requests', { status: 429 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response('Invalid JSON', { status: 400 });
  }
  const parsed = configInputSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: 'Invalid configuration', issues: parsed.error.issues.map((i) => i.path.join('.')) }, { status: 422 });
  const bytes = await configurationPdf(parsed.data);
  return new Response(Buffer.from(bytes), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="msai-modular-configuration-${parsed.data.targetMw}mw.pdf"`,
      'cache-control': 'no-store',
    },
  });
}
