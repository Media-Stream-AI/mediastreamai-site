/** Enquiry submission service (framework-independent, unit tested). */
import { createHash, randomUUID } from 'node:crypto';
import { enquirySchema, spamReason, idempotencyKeySchema } from './validation';
import { enquiryReference } from './reference';
import { RateLimiter } from './ratelimit';
import { getStore, type EnquiryRecord, type EnquiryStore } from './store';
import { forwardOne, salesConfigured } from './sales';

export const enquiryLimiter = new RateLimiter(Number(process.env.ENQUIRY_RATE_LIMIT ?? 5), 10 * 60 * 1000);

export interface SubmitResult {
  status: number;
  body: Record<string, unknown>;
  headers?: Record<string, string>;
}

function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT ?? 'msai-modular';
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 24);
}

export async function submitEnquiry(
  raw: unknown,
  ctx: { ip: string; userAgent: string; idempotencyKey?: string | null; now?: number },
  store: EnquiryStore = getStore(),
  fetchImpl?: typeof fetch,
): Promise<SubmitResult> {
  const rl = enquiryLimiter.hit(ctx.ip, ctx.now);
  if (!rl.allowed) {
    return { status: 429, body: { ok: false, error: 'Too many submissions. Please try again later.' }, headers: { 'retry-after': String(rl.retryAfterS) } };
  }
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? 'form');
      fields[k] ??= issue.message;
    }
    return { status: 422, body: { ok: false, error: 'Please check the highlighted fields.', fields } };
  }
  const spam = spamReason(parsed.data, ctx.now);
  if (spam) {
    // Respond indistinguishably from success-shaped rejection without storing.
    return { status: 400, body: { ok: false, error: 'Your submission could not be accepted. Please try again, or email us directly.' } };
  }
  const keyCheck = ctx.idempotencyKey ? idempotencyKeySchema.safeParse(ctx.idempotencyKey) : null;
  if (keyCheck && !keyCheck.success) return { status: 400, body: { ok: false, error: 'Invalid idempotency key.' } };
  const idempotencyKey = keyCheck?.data ?? randomUUID().replace(/-/g, '');

  const { website: _w, startedAt: _s, ...data } = parsed.data;
  const configured = salesConfigured();
  const rec: EnquiryRecord = {
    id: enquiryReference(ctx.now ? new Date(ctx.now) : new Date()),
    idempotencyKey,
    createdAt: new Date(ctx.now ?? Date.now()).toISOString(),
    data,
    meta: { ipHash: hashIp(ctx.ip), userAgent: ctx.userAgent.slice(0, 200) },
    forward: { status: configured ? 'pending' : 'not-configured', attempts: 0, nextAttemptAt: null, lastError: configured ? null : 'sales-api-not-configured', forwardedAt: null, remoteId: null },
  };
  const { created, record } = await store.insert(rec);

  // Immediate forward attempt (bounded by the Sales client timeout); failures stay in the outbox.
  let forwardStatus = record.forward.status;
  if (created && configured) {
    try {
      const r = await forwardOne(store, record, fetchImpl);
      forwardStatus = r.status;
    } catch {
      forwardStatus = 'pending';
    }
  }
  return {
    status: created ? 201 : 200,
    body: {
      ok: true,
      reference: record.id,
      duplicate: !created,
      // Honest status for the UI: stored durably; forwarded only when confirmed.
      delivery: forwardStatus === 'forwarded' ? 'forwarded' : 'stored',
    },
  };
}
