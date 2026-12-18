/**
 * Durable enquiry storage with an outbox for forwarding to the MSAI Sales
 * Platform.
 *
 *  - PostgreSQL when DATABASE_URL is set (table created on first use).
 *  - Otherwise an append-only JSONL event log in DATA_DIR (fsync on every
 *    write) — suitable for a single replica with a persistent volume.
 *
 * Every state change is recorded, so forwarding is auditable.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { EnquiryInput } from './validation';

export type ForwardStatus = 'pending' | 'forwarded' | 'failed' | 'not-configured';

export interface EnquiryRecord {
  id: string; // reference
  idempotencyKey: string;
  createdAt: string;
  data: Omit<EnquiryInput, 'website' | 'startedAt'>;
  meta: { ipHash: string; userAgent: string };
  forward: {
    status: ForwardStatus;
    attempts: number;
    nextAttemptAt: string | null;
    lastError: string | null;
    forwardedAt: string | null;
    remoteId: string | null;
  };
}

export interface EnquiryStore {
  readonly kind: 'postgres' | 'jsonl';
  init(): Promise<void>;
  insert(rec: EnquiryRecord): Promise<{ created: boolean; record: EnquiryRecord }>;
  get(id: string): Promise<EnquiryRecord | null>;
  due(now: Date, limit: number): Promise<EnquiryRecord[]>;
  updateForward(id: string, forward: EnquiryRecord['forward']): Promise<void>;
  ping(): Promise<void>;
  stats(): Promise<Record<ForwardStatus, number>>;
}

// ---------------------------------------------------------------------------
// JSONL
// ---------------------------------------------------------------------------

type Event = { t: 'create'; rec: EnquiryRecord } | { t: 'forward'; id: string; forward: EnquiryRecord['forward']; at: string };

export class JsonlStore implements EnquiryStore {
  readonly kind = 'jsonl' as const;
  private records = new Map<string, EnquiryRecord>();
  private byKey = new Map<string, string>();
  private file: string;
  private ready: Promise<void> | null = null;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly dir: string) {
    this.file = path.join(dir, 'enquiries.jsonl');
  }

  init() {
    this.ready ??= (async () => {
      await fs.mkdir(this.dir, { recursive: true, mode: 0o700 });
      let raw = '';
      try {
        raw = await fs.readFile(this.file, 'utf8');
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
      }
      for (const line of raw.split('\n')) {
        if (!line.trim()) continue;
        try {
          this.apply(JSON.parse(line) as Event);
        } catch {
          // A torn final line (crash mid-write) is ignored; earlier lines are intact.
        }
      }
    })();
    return this.ready;
  }

  private apply(ev: Event) {
    if (ev.t === 'create') {
      this.records.set(ev.rec.id, ev.rec);
      this.byKey.set(ev.rec.idempotencyKey, ev.rec.id);
    } else {
      const r = this.records.get(ev.id);
      if (r) r.forward = ev.forward;
    }
  }

  private append(ev: Event): Promise<void> {
    const run = async () => {
      const fh = await fs.open(this.file, 'a', 0o600);
      try {
        await fh.write(JSON.stringify(ev) + '\n');
        await fh.sync();
      } finally {
        await fh.close();
      }
      this.apply(ev);
    };
    const p = this.queue.then(run, run);
    this.queue = p.catch(() => undefined);
    return p;
  }

  async insert(rec: EnquiryRecord) {
    await this.init();
    // Serialise the idempotency check with the write.
    const existingId = this.byKey.get(rec.idempotencyKey);
    if (existingId) return { created: false, record: this.records.get(existingId)! };
    await this.append({ t: 'create', rec });
    return { created: true, record: rec };
  }

  async get(id: string) {
    await this.init();
    return this.records.get(id) ?? null;
  }

  async due(now: Date, limit: number) {
    await this.init();
    const out: EnquiryRecord[] = [];
    for (const r of this.records.values()) {
      if (r.forward.status !== 'pending') continue;
      if (r.forward.nextAttemptAt && new Date(r.forward.nextAttemptAt) > now) continue;
      out.push(r);
      if (out.length >= limit) break;
    }
    return out;
  }

  async updateForward(id: string, forward: EnquiryRecord['forward']) {
    await this.init();
    await this.append({ t: 'forward', id, forward, at: new Date().toISOString() });
  }

  async ping() {
    await this.init();
    await fs.access(this.dir, fs.constants?.W_OK ?? 2);
  }

  async stats() {
    await this.init();
    const s: Record<ForwardStatus, number> = { pending: 0, forwarded: 0, failed: 0, 'not-configured': 0 };
    for (const r of this.records.values()) s[r.forward.status] += 1;
    return s;
  }
}

// ---------------------------------------------------------------------------
// PostgreSQL
// ---------------------------------------------------------------------------

export class PgStore implements EnquiryStore {
  readonly kind = 'postgres' as const;
  private pool: import('pg').Pool | null = null;
  private ready: Promise<void> | null = null;

  constructor(private readonly url: string) {}

  init() {
    this.ready ??= (async () => {
      const { Pool } = await import('pg');
      this.pool = new Pool({ connectionString: this.url, max: 4, idleTimeoutMillis: 30_000 });
      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS modular_enquiries (
          id TEXT PRIMARY KEY,
          idempotency_key TEXT NOT NULL UNIQUE,
          created_at TIMESTAMPTZ NOT NULL,
          data JSONB NOT NULL,
          meta JSONB NOT NULL,
          forward_status TEXT NOT NULL,
          forward_attempts INT NOT NULL DEFAULT 0,
          next_attempt_at TIMESTAMPTZ,
          last_error TEXT,
          forwarded_at TIMESTAMPTZ,
          remote_id TEXT
        );
        CREATE INDEX IF NOT EXISTS modular_enquiries_due ON modular_enquiries (forward_status, next_attempt_at);
        CREATE TABLE IF NOT EXISTS modular_enquiry_events (
          id BIGSERIAL PRIMARY KEY,
          enquiry_id TEXT NOT NULL REFERENCES modular_enquiries(id),
          at TIMESTAMPTZ NOT NULL DEFAULT now(),
          event JSONB NOT NULL
        );`);
    })();
    return this.ready;
  }

  private row(r: Record<string, unknown>): EnquiryRecord {
    const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);
    return {
      id: r.id as string,
      idempotencyKey: r.idempotency_key as string,
      createdAt: iso(r.created_at)!,
      data: r.data as EnquiryRecord['data'],
      meta: r.meta as EnquiryRecord['meta'],
      forward: {
        status: r.forward_status as ForwardStatus,
        attempts: r.forward_attempts as number,
        nextAttemptAt: iso(r.next_attempt_at),
        lastError: (r.last_error as string) ?? null,
        forwardedAt: iso(r.forwarded_at),
        remoteId: (r.remote_id as string) ?? null,
      },
    };
  }

  async insert(rec: EnquiryRecord) {
    await this.init();
    const res = await this.pool!.query(
      `INSERT INTO modular_enquiries (id, idempotency_key, created_at, data, meta, forward_status, forward_attempts, next_attempt_at)
       VALUES ($1,$2,$3,$4,$5,$6,0,$7) ON CONFLICT (idempotency_key) DO NOTHING RETURNING *`,
      [rec.id, rec.idempotencyKey, rec.createdAt, rec.data, rec.meta, rec.forward.status, rec.forward.nextAttemptAt],
    );
    if (res.rowCount === 1) {
      await this.pool!.query(`INSERT INTO modular_enquiry_events (enquiry_id, event) VALUES ($1, $2)`, [rec.id, { t: 'create' }]);
      return { created: true, record: rec };
    }
    const existing = await this.pool!.query(`SELECT * FROM modular_enquiries WHERE idempotency_key = $1`, [rec.idempotencyKey]);
    return { created: false, record: this.row(existing.rows[0]) };
  }

  async get(id: string) {
    await this.init();
    const r = await this.pool!.query(`SELECT * FROM modular_enquiries WHERE id = $1`, [id]);
    return r.rows[0] ? this.row(r.rows[0]) : null;
  }

  async due(now: Date, limit: number) {
    await this.init();
    const r = await this.pool!.query(
      `SELECT * FROM modular_enquiries WHERE forward_status = 'pending' AND (next_attempt_at IS NULL OR next_attempt_at <= $1)
       ORDER BY created_at LIMIT $2`,
      [now.toISOString(), limit],
    );
    return r.rows.map((x) => this.row(x));
  }

  async updateForward(id: string, f: EnquiryRecord['forward']) {
    await this.init();
    await this.pool!.query(
      `UPDATE modular_enquiries SET forward_status=$2, forward_attempts=$3, next_attempt_at=$4, last_error=$5, forwarded_at=$6, remote_id=$7 WHERE id=$1`,
      [id, f.status, f.attempts, f.nextAttemptAt, f.lastError, f.forwardedAt, f.remoteId],
    );
    await this.pool!.query(`INSERT INTO modular_enquiry_events (enquiry_id, event) VALUES ($1, $2)`, [id, { t: 'forward', ...f }]);
  }

  async ping() {
    await this.init();
    await this.pool!.query('SELECT 1');
  }

  async stats() {
    await this.init();
    const r = await this.pool!.query(`SELECT forward_status, count(*)::int AS n FROM modular_enquiries GROUP BY forward_status`);
    const s: Record<ForwardStatus, number> = { pending: 0, forwarded: 0, failed: 0, 'not-configured': 0 };
    for (const row of r.rows) s[row.forward_status as ForwardStatus] = row.n;
    return s;
  }
}

let singleton: EnquiryStore | null = null;

export function getStore(): EnquiryStore {
  if (!singleton) {
    const url = process.env.DATABASE_URL;
    singleton = url ? new PgStore(url) : new JsonlStore(process.env.DATA_DIR ?? path.join(process.cwd(), 'data'));
  }
  return singleton;
}

/** Test hook. */
export function setStoreForTests(s: EnquiryStore | null) {
  singleton = s;
}
