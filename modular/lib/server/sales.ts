/**
 * Forwarding of stored enquiries to the MSAI Sales Platform.
 *
 * The live Sales Platform lead contract has not been verified (the endpoint
 * requires authentication). The payload mapping is isolated in `toSalesLead`
 * so it can be aligned with the confirmed contract without touching storage.
 * Credentials are read server-side only and never sent to the browser.
 */
import type { EnquiryRecord, EnquiryStore } from './store';

export const BACKOFF_MINUTES = [1, 5, 15, 60, 180, 360, 720, 1440];
export const MAX_ATTEMPTS = BACKOFF_MINUTES.length + 1;

export interface SalesConfig {
  url: string | undefined;
  token: string | undefined;
  timeoutMs: number;
}

export function salesConfig(): SalesConfig {
  return {
    url: process.env.SALES_API_URL || undefined,
    token: process.env.SALES_API_TOKEN || undefined,
    timeoutMs: Number(process.env.SALES_API_TIMEOUT_MS ?? 8000),
  };
}

export function salesConfigured(c = salesConfig()): boolean {
  return !!(c.url && c.token);
}

export function toSalesLead(rec: EnquiryRecord) {
  const d = rec.data;
  return {
    source: 'modular.mediastreamai.com',
    product: 'MSAI Modular',
    reference: rec.id,
    submittedAt: rec.createdAt,
    name: d.name,
    email: d.email,
    company: d.organisation,
    role: d.role ?? null,
    country: d.country ?? null,
    phone: d.phone ?? null,
    interest: d.interest,
    capacityMw: d.capacityMw ?? null,
    timeline: d.timeline ?? null,
    message: d.message,
    configuration: d.configuration ?? null,
    consent: { processing: true, at: rec.createdAt },
  };
}

export type ForwardOutcome = { ok: true; remoteId: string | null } | { ok: false; error: string; retryable: boolean };

export async function postLead(rec: EnquiryRecord, c = salesConfig(), fetchImpl: typeof fetch = fetch): Promise<ForwardOutcome> {
  if (!c.url || !c.token) return { ok: false, error: 'sales-api-not-configured', retryable: false };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), c.timeoutMs);
  try {
    const res = await fetchImpl(c.url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        authorization: `Bearer ${c.token}`,
        'idempotency-key': rec.idempotencyKey,
        'user-agent': 'msai-modular-site/1.0',
      },
      body: JSON.stringify(toSalesLead(rec)),
      signal: ctrl.signal,
    });
    if (res.ok) {
      let remoteId: string | null = null;
      try {
        const j = (await res.json()) as Record<string, unknown>;
        const v = j.id ?? (j.data as Record<string, unknown> | undefined)?.id ?? j.leadId;
        remoteId = v !== undefined && v !== null ? String(v).slice(0, 120) : null;
      } catch {
        /* non-JSON success body */
      }
      return { ok: true, remoteId };
    }
    // 4xx other than 408/409/425/429 will not succeed on retry without a change.
    const retryable = res.status >= 500 || [408, 409, 425, 429].includes(res.status);
    return { ok: false, error: `http-${res.status}`, retryable };
  } catch (e) {
    return { ok: false, error: (e as Error).name === 'AbortError' ? 'timeout' : 'network-error', retryable: true };
  } finally {
    clearTimeout(timer);
  }
}

export function nextForwardState(rec: EnquiryRecord, outcome: ForwardOutcome, now = new Date()): EnquiryRecord['forward'] {
  const attempts = rec.forward.attempts + 1;
  if (outcome.ok) {
    return { status: 'forwarded', attempts, nextAttemptAt: null, lastError: null, forwardedAt: now.toISOString(), remoteId: outcome.remoteId };
  }
  if (outcome.error === 'sales-api-not-configured') {
    return { ...rec.forward, status: 'not-configured', lastError: outcome.error, nextAttemptAt: null };
  }
  if (!outcome.retryable || attempts >= MAX_ATTEMPTS) {
    return { ...rec.forward, status: 'failed', attempts, lastError: outcome.error, nextAttemptAt: null };
  }
  const mins = BACKOFF_MINUTES[Math.min(attempts - 1, BACKOFF_MINUTES.length - 1)]!;
  return { ...rec.forward, status: 'pending', attempts, lastError: outcome.error, nextAttemptAt: new Date(now.getTime() + mins * 60_000).toISOString() };
}

export async function forwardOne(store: EnquiryStore, rec: EnquiryRecord, fetchImpl?: typeof fetch) {
  const outcome = await postLead(rec, salesConfig(), fetchImpl);
  const next = nextForwardState(rec, outcome);
  await store.updateForward(rec.id, next);
  return { id: rec.id, ...next };
}

/** Process due outbox items. Called by the internal endpoint (CronJob). */
export async function drainOutbox(store: EnquiryStore, limit = 25, fetchImpl?: typeof fetch) {
  const due = await store.due(new Date(), limit);
  const results = [];
  for (const rec of due) results.push(await forwardOne(store, rec, fetchImpl));
  return results;
}
