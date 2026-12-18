/**
 * Fixed-window rate limiter keyed by client IP (in-process).
 * One replica is deployed; with more replicas, apply the Cloudflare WAF
 * rate-limiting rule documented in RUNBOOK.md as the shared control.
 */
interface Window {
  start: number;
  count: number;
}

export class RateLimiter {
  private windows = new Map<string, Window>();
  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  /** Returns remaining requests, or -1 when the request must be rejected. */
  hit(key: string, now = Date.now()): { allowed: boolean; retryAfterS: number } {
    const w = this.windows.get(key);
    if (!w || now - w.start >= this.windowMs) {
      this.windows.set(key, { start: now, count: 1 });
      this.sweep(now);
      return { allowed: true, retryAfterS: 0 };
    }
    w.count += 1;
    if (w.count > this.limit) return { allowed: false, retryAfterS: Math.ceil((w.start + this.windowMs - now) / 1000) };
    return { allowed: true, retryAfterS: 0 };
  }

  private sweep(now: number) {
    if (this.windows.size < 5000) return;
    for (const [k, w] of this.windows) if (now - w.start >= this.windowMs) this.windows.delete(k);
  }
}

/** Client IP from Cloudflare / proxy headers. Only trusted behind the tunnel. */
export function clientIp(headers: Headers): string {
  return (
    headers.get('cf-connecting-ip') ??
    headers.get('x-real-ip') ??
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  );
}
