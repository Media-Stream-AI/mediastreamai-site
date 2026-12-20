'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { INTERESTS, TIMELINES } from '@/lib/server/validation-shared';

const INTEREST_LABEL: Record<(typeof INTERESTS)[number], string> = {
  '2mw-system': '2 MW IT system',
  '4mw-system': '4 MW IT system',
  'multi-system-campus': 'Multi-system campus',
  'sofc-array': 'SOFC Array',
  'power-pod': 'Power POD',
  'gpu-pod': 'GPU POD',
  sentinel: 'MOTHER SENTINEL integration',
  partnership: 'Partnership',
  other: 'Other',
};
const TIMELINE_LABEL: Record<(typeof TIMELINES)[number], string> = {
  '0-6-months': 'Within 6 months',
  '6-12-months': '6–12 months',
  '12-24-months': '12–24 months',
  exploratory: 'Exploratory',
};

type Config = Record<string, string | number>;

function newKey() {
  const a = new Uint8Array(16);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
}

export default function EnquiryForm() {
  const started = useRef(0);
  const key = useRef<string>('');
  const [config, setConfig] = useState<Config | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [reference, setReference] = useState('');

  useEffect(() => {
    started.current = Date.now();
    key.current = newKey();
    try {
      const raw = sessionStorage.getItem('msai-modular-p05-config');
      // Browser-only state (session storage) applied after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw && new URLSearchParams(window.location.search).get('from') === 'configurator') setConfig(JSON.parse(raw) as Config);
    } catch {
      /* ignore */
    }
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body: Record<string, unknown> = Object.fromEntries(fd.entries());
    body.consent = fd.get('consent') === 'on';
    if (!body.capacityMw) delete body.capacityMw;
    if (!body.timeline) delete body.timeline;
    body.startedAt = started.current;
    if (config) body.configuration = config;
    setState('sending');
    setErrors({});
    setMessage('');
    try {
      const res = await fetch('/api/enquiries', { method: 'POST', headers: { 'content-type': 'application/json', 'idempotency-key': key.current }, body: JSON.stringify(body) });
      const j = (await res.json()) as { ok: boolean; reference?: string; error?: string; fields?: Record<string, string> };
      if (res.ok && j.ok && j.reference) {
        setReference(j.reference);
        setState('done');
        sessionStorage.removeItem('msai-modular-config');
        return;
      }
      setErrors(j.fields ?? {});
      setMessage(j.error ?? 'Your enquiry could not be sent.');
      setState('error');
    } catch {
      setMessage('Network error — your enquiry was not sent. Please try again.');
      setState('error');
    }
  }

  if (state === 'done') {
    return (
      <div className="card" role="status">
        <span className="kicker">Enquiry received</span>
        <h3>Thank you. Your reference is <span className="mono accent">{reference}</span></h3>
        <p>Your enquiry has been stored securely and passed to the MSAI Modular team. Please quote this reference in any correspondence.</p>
        <p className="small muted">We will respond by email. If your request is urgent, contact us at contact@mediastreamai.com with your reference.</p>
      </div>
    );
  }

  const f = (name: string) => ({ 'data-invalid': errors[name] ? 'true' : undefined });
  const err = (name: string) => (errors[name] ? <span className="err" id={`${name}-err`}>{errors[name]}</span> : null);

  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-describedby="form-status">
      <div className="grid g2">
        <div className="field" {...f('name')}>
          <label htmlFor="name">Full name *</label>
          <input id="name" name="name" required minLength={2} maxLength={120} autoComplete="name" aria-invalid={!!errors.name} />
          {err('name')}
        </div>
        <div className="field" {...f('email')}>
          <label htmlFor="email">Work email *</label>
          <input id="email" name="email" type="email" required maxLength={254} autoComplete="email" aria-invalid={!!errors.email} />
          {err('email')}
        </div>
        <div className="field" {...f('organisation')}>
          <label htmlFor="organisation">Organisation *</label>
          <input id="organisation" name="organisation" required maxLength={160} autoComplete="organization" aria-invalid={!!errors.organisation} />
          {err('organisation')}
        </div>
        <div className="field" {...f('role')}>
          <label htmlFor="role">Role</label>
          <input id="role" name="role" maxLength={120} autoComplete="organization-title" />
        </div>
        <div className="field" {...f('country')}>
          <label htmlFor="country">Country / region of deployment</label>
          <input id="country" name="country" maxLength={80} autoComplete="country-name" />
        </div>
        <div className="field" {...f('phone')}>
          <label htmlFor="phone">Telephone</label>
          <input id="phone" name="phone" type="tel" maxLength={40} autoComplete="tel" />
          {err('phone')}
        </div>
        <div className="field" {...f('interest')}>
          <label htmlFor="interest">Interest *</label>
          <select id="interest" name="interest" required defaultValue={config ? (config.system === '2mw' ? '2mw-system' : Number(config.systems) > 1 ? 'multi-system-campus' : '4mw-system') : ''}>
            <option value="" disabled>Select…</option>
            {INTERESTS.map((i) => <option key={i} value={i}>{INTEREST_LABEL[i]}</option>)}
          </select>
          {err('interest')}
        </div>
        <div className="field" {...f('capacityMw')}>
          <label htmlFor="capacityMw">Indicative capacity (MW)</label>
          <input id="capacityMw" name="capacityMw" type="number" min={0} max={1000} step={0.5} defaultValue={config?.targetMw ?? ''} />
          {err('capacityMw')}
        </div>
        <div className="field" {...f('timeline')}>
          <label htmlFor="timeline">Timeline</label>
          <select id="timeline" name="timeline" defaultValue="">
            <option value="">Not specified</option>
            {TIMELINES.map((t) => <option key={t} value={t}>{TIMELINE_LABEL[t]}</option>)}
          </select>
        </div>
      </div>
      <div className="field" {...f('message')}>
        <label htmlFor="message">Project requirements *</label>
        <textarea id="message" name="message" required minLength={10} maxLength={4000} placeholder="Site, power availability, target IT load, cooling constraints, programme…" aria-invalid={!!errors.message} />
        {err('message')}
      </div>
      {config && (
        <div className="callout info small">
          <p><b>Configuration attached:</b> {String(config.systems)} × {config.system === '2mw' ? '2 MW' : '4 MW'} system(s), {String(config.installedItMw)} MW installed IT, PUE {String(config.pue)}, {String(config.architecture)} architecture.</p>
        </div>
      )}
      <div className="hp" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="check" {...f('consent')}>
        <input type="checkbox" name="consent" required aria-invalid={!!errors.consent} />
        <span>
          I agree to Media Stream AI Limited processing these details to respond to my enquiry, as described in the <Link href="/privacy">privacy notice</Link>. *
        </span>
      </label>
      {err('consent')}
      <div>
        <button className="btn" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Submit enquiry'}</button>
      </div>
      <p id="form-status" role="status" className="small" style={{ color: state === 'error' ? '#fca5a5' : undefined }}>{message}</p>
    </form>
  );
}
