import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { enquirySchema, spamReason } from '@/lib/server/validation';
import { enquiryReference } from '@/lib/server/reference';
import { RateLimiter } from '@/lib/server/ratelimit';
import { JsonlStore } from '@/lib/server/store';
import { submitEnquiry, enquiryLimiter } from '@/lib/server/enquiries';
import { nextForwardState, drainOutbox, MAX_ATTEMPTS, toSalesLead } from '@/lib/server/sales';
import { winAnsi } from '@/lib/server/pdf';
import { datasheetPdf, configurationPdf, DATASHEET_IDS } from '@/lib/server/documents';
import { DEFAULT_CONFIG } from '@/lib/calc/engineering';

const NOW = Date.parse('2026-12-18T12:00:00Z');
const valid = () => ({
  name: 'Ada Lovelace',
  email: 'Ada@Example.com',
  organisation: 'Analytical Engines Ltd',
  interest: '4mw-system',
  message: 'We need 16 MW of liquid-cooled capacity by Q3.',
  consent: true,
  website: '',
  startedAt: NOW - 20_000,
});

function tmpStore() {
  return new JsonlStore(mkdtempSync(path.join(tmpdir(), 'msai-store-')));
}

describe('validation', () => {
  it('accepts a valid enquiry and normalises email', () => {
    const r = enquirySchema.parse(valid());
    expect(r.email).toBe('ada@example.com');
  });
  it('requires consent', () => {
    expect(enquirySchema.safeParse({ ...valid(), consent: false }).success).toBe(false);
  });
  it('rejects unknown interest and oversize message', () => {
    expect(enquirySchema.safeParse({ ...valid(), interest: 'x' }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...valid(), message: 'x'.repeat(4001) }).success).toBe(false);
  });
  it('strips control characters', () => {
    expect(enquirySchema.parse({ ...valid(), name: 'Ada\u0007 L' }).name).toBe('Ada L');
  });
  it('flags honeypot, fast and link-spam submissions', () => {
    expect(spamReason(enquirySchema.parse({ ...valid(), website: 'http://spam' }), NOW)).toBe('honeypot');
    expect(spamReason(enquirySchema.parse({ ...valid(), startedAt: NOW - 500 }), NOW)).toBe('too-fast');
    expect(spamReason(enquirySchema.parse({ ...valid(), message: 'http://a http://b http://c http://d' }), NOW)).toBe('too-many-links');
    expect(spamReason(enquirySchema.parse(valid()), NOW)).toBeNull();
  });
});

describe('reference and rate limit', () => {
  it('formats references', () => {
    expect(enquiryReference(new Date(NOW))).toMatch(/^MSM-20261218-[0-9A-HJKMNP-TV-Z]{6}$/);
  });
  it('limits per key within a window', () => {
    const rl = new RateLimiter(2, 1000);
    expect(rl.hit('a', 0).allowed).toBe(true);
    expect(rl.hit('a', 1).allowed).toBe(true);
    expect(rl.hit('a', 2).allowed).toBe(false);
    expect(rl.hit('b', 2).allowed).toBe(true);
    expect(rl.hit('a', 1001).allowed).toBe(true);
  });
});

describe('enquiry submission', () => {
  beforeEach(() => {
    delete process.env.SALES_API_URL;
    delete process.env.SALES_API_TOKEN;
  });

  it('stores durably, is idempotent and reports honest delivery status', async () => {
    const store = tmpStore();
    const ctx = { ip: '203.0.113.1', userAgent: 'vitest', idempotencyKey: 'abcdefabcdefabcdef01', now: NOW };
    const a = await submitEnquiry(valid(), ctx, store);
    expect(a.status).toBe(201);
    expect(a.body.delivery).toBe('stored');
    const b = await submitEnquiry(valid(), { ...ctx, ip: '203.0.113.2' }, store);
    expect(b.status).toBe(200);
    expect(b.body.reference).toBe(a.body.reference);
    expect(b.body.duplicate).toBe(true);
    const rec = await store.get(a.body.reference as string);
    expect(rec?.forward.status).toBe('not-configured');
    expect(rec?.meta.ipHash).not.toContain('203.0.113');
    // Survives a restart (fresh store over the same file).
    const file = readFileSync(path.join((store as unknown as { dir: string }).dir, 'enquiries.jsonl'), 'utf8');
    expect(file.trim().split('\n')).toHaveLength(1);
    expect(file).not.toContain('"website"');
  });

  it('rejects invalid and spam submissions without storing', async () => {
    const store = tmpStore();
    const bad = await submitEnquiry({ name: 'x' }, { ip: '198.51.100.9', userAgent: '', now: NOW }, store);
    expect(bad.status).toBe(422);
    const spam = await submitEnquiry({ ...valid(), website: 'x' }, { ip: '198.51.100.10', userAgent: '', now: NOW }, store);
    expect(spam.status).toBe(400);
    expect(await store.stats()).toEqual({ pending: 0, forwarded: 0, failed: 0, 'not-configured': 0 });
  });

  it('rate limits by IP', async () => {
    const store = tmpStore();
    let last = 0;
    for (let i = 0; i < 7; i++) last = (await submitEnquiry({ ...valid(), message: `Project message number ${i}` }, { ip: '192.0.2.77', userAgent: '', now: NOW }, store)).status;
    expect(last).toBe(429);
    enquiryLimiter.hit('reset', NOW);
  });

  it('forwards when configured and retries on failure', async () => {
    process.env.SALES_API_URL = 'https://sales.invalid/api/leads';
    process.env.SALES_API_TOKEN = 'test-token';
    const store = tmpStore();
    let calls = 0;
    const failing: typeof fetch = async () => {
      calls++;
      return new Response('down', { status: 503 });
    };
    const r = await submitEnquiry(valid(), { ip: '192.0.2.200', userAgent: '', now: NOW }, store, failing);
    expect(r.body.delivery).toBe('stored');
    const rec = (await store.get(r.body.reference as string))!;
    expect(rec.forward.status).toBe('pending');
    expect(rec.forward.attempts).toBe(1);
    expect(rec.forward.lastError).toBe('http-503');
    expect(rec.forward.nextAttemptAt).not.toBeNull();

    let sent: RequestInit | undefined;
    const okFetch: typeof fetch = async (_u, init) => {
      sent = init;
      return Response.json({ id: 'lead-42' }, { status: 201 });
    };
    await store.updateForward(rec.id, { ...rec.forward, nextAttemptAt: new Date(0).toISOString() });
    const results = await drainOutbox(store, 10, okFetch);
    expect(results[0]?.status).toBe('forwarded');
    expect((await store.get(rec.id))!.forward.remoteId).toBe('lead-42');
    const headers = sent!.headers as Record<string, string>;
    expect(headers.authorization).toBe('Bearer test-token');
    expect(headers['idempotency-key']).toBe(rec.idempotencyKey);
    expect(calls).toBe(1);
  });
});

describe('outbox state machine', () => {
  const base = { id: 'MSM-1', idempotencyKey: 'k', createdAt: '', data: {} as never, meta: { ipHash: '', userAgent: '' }, forward: { status: 'pending' as const, attempts: 0, nextAttemptAt: null, lastError: null, forwardedAt: null, remoteId: null } };
  it('backs off on retryable errors and fails after max attempts', () => {
    const s1 = nextForwardState(base, { ok: false, error: 'timeout', retryable: true }, new Date(NOW));
    expect(s1.status).toBe('pending');
    expect(Date.parse(s1.nextAttemptAt!) - NOW).toBe(60_000);
    const last = nextForwardState({ ...base, forward: { ...base.forward, attempts: MAX_ATTEMPTS - 1 } }, { ok: false, error: 'timeout', retryable: true });
    expect(last.status).toBe('failed');
  });
  it('fails immediately on non-retryable client errors', () => {
    expect(nextForwardState(base, { ok: false, error: 'http-400', retryable: false }).status).toBe('failed');
  });
  it('maps leads without anti-spam fields', () => {
    const lead = toSalesLead({ ...base, data: { ...enquirySchema.parse(valid()) } as never });
    expect(lead).not.toHaveProperty('website');
    expect(lead.source).toBe('modular.mediastreamai.com');
  });
});

describe('pdf', () => {
  it('sanitises to WinAnsi', () => {
    expect(winAnsi('≥ 58% → 2 MW · CO₂ ±5 °C')).toBe('>= 58% -> 2 MW · CO2 ±5 °C');
  });
  it('renders every datasheet and a configuration summary', async () => {
    for (const id of DATASHEET_IDS) {
      const b = await datasheetPdf(id);
      expect(Buffer.from(b.slice(0, 5)).toString()).toBe('%PDF-');
    }
    const c = await configurationPdf({ ...DEFAULT_CONFIG, targetMw: 100 });
    expect(c.length).toBeGreaterThan(3000);
  });
});
