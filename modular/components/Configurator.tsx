'use client';
import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { calculate, DEFAULT_CONFIG, type ConfigInput } from '@/lib/calc/engineering';

const CampusView = dynamic(() => import('./three/CampusView'), { ssr: false, loading: () => <div className="viewer" style={{ height: 460 }}><div className="loading">Loading 3D…</div></div> });

const fmt = (n: number, dp = 2) => n.toLocaleString('en-GB', { maximumFractionDigits: dp });

function fromQuery(): Partial<ConfigInput> {
  if (typeof window === 'undefined') return {};
  const q = new URLSearchParams(window.location.search);
  const out: Partial<ConfigInput> = {};
  const num = (k: string) => (q.has(k) && Number.isFinite(+q.get(k)!) ? +q.get(k)! : undefined);
  const t = num('mw');
  if (t !== undefined) out.targetMw = Math.min(400, Math.max(0.5, t));
  if (q.get('basis') === 'it' || q.get('basis') === 'generation') out.basis = q.get('basis') as ConfigInput['basis'];
  if (q.get('system') === '2mw' || q.get('system') === '4mw') out.system = q.get('system') as ConfigInput['system'];
  if (['onsite', 'grid', 'hybrid'].includes(q.get('arch') ?? '')) out.architecture = q.get('arch') as ConfigInput['architecture'];
  const pue = num('pue');
  if (pue !== undefined) out.pue = Math.min(2, Math.max(1, pue));
  const lf = num('lf');
  if (lf !== undefined) out.loadFactor = Math.min(1, Math.max(0.05, lf));
  if (q.get('red') === 'N+1') out.generationRedundancy = 'N+1';
  return out;
}

export default function Configurator() {
  const router = useRouter();
  const [cfg, setCfg] = useState<ConfigInput>(DEFAULT_CONFIG);
  const [day, setDay] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  // Apply shared-link parameters after hydration (the page is statically prerendered).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setCfg((c) => ({ ...c, ...fromQuery() })), []);

  const r = useMemo(() => calculate(cfg), [cfg]);
  const lastDay = r.tranches[r.tranches.length - 1]?.deliveredDay ?? 120;
  const viewDay = day === null ? lastDay : Math.min(day, lastDay);
  const builtAtDay = r.tranches.filter((t) => t.deliveredDay <= viewDay).reduce((a, t) => Math.max(a, t.cumulativeSystems), 0);

  const set = <K extends keyof ConfigInput>(k: K, v: ConfigInput[K]) => {
    setCfg((c) => ({ ...c, [k]: v }));
    setDay(null);
  };

  const shareUrl = () => {
    const q = new URLSearchParams({ mw: String(cfg.targetMw), basis: cfg.basis, system: cfg.system, arch: cfg.architecture, pue: String(cfg.pue), lf: String(cfg.loadFactor), red: cfg.generationRedundancy });
    return `${window.location.origin}/configurator?${q}`;
  };

  async function downloadPdf() {
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/configurator/pdf', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cfg) });
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `msai-modular-configuration-${cfg.targetMw}mw.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      setMsg('PDF downloaded.');
    } catch {
      setMsg('The PDF could not be generated. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function requestProposal() {
    const summary = {
      targetMw: cfg.targetMw,
      basis: cfg.basis,
      system: cfg.system,
      architecture: cfg.architecture,
      pue: cfg.pue,
      redundancy: cfg.generationRedundancy,
      systems: r.systems,
      installedItMw: r.installedItMw,
      sofcGenerationMw: r.sofcGenerationMw,
      facilityDemandMw: r.facilityDemandMw,
      supplementaryMw: r.supplementaryMw,
      programmeDays: r.programmeDays,
    };
    sessionStorage.setItem('msai-modular-config', JSON.stringify(summary));
    router.push('/contact?from=configurator');
  }

  return (
    <div className="grid" style={{ gridTemplateColumns: 'minmax(280px, 360px) 1fr', alignItems: 'start' }} data-configurator>
      <form className="card form" onSubmit={(e) => e.preventDefault()} aria-label="Configuration inputs" style={{ position: 'sticky', top: 'calc(var(--header-h) + 16px)' }}>
        <div className="field">
          <label htmlFor="cf-mw">Target capacity (MW)</label>
          <div className="range-row">
            <input type="range" min={2} max={100} step={1} value={Math.min(100, cfg.targetMw)} onChange={(e) => set('targetMw', +e.target.value)} aria-label="Target capacity slider" />
            <input id="cf-mw" type="number" min={0.5} max={400} step={0.5} value={cfg.targetMw} onChange={(e) => set('targetMw', Math.max(0.5, Math.min(400, +e.target.value || 0.5)))} style={{ width: 90 }} />
          </div>
        </div>
        <div className="field">
          <span className="small" style={{ fontWeight: 600 }}>Capacity basis</span>
          <div className="seg" role="group" aria-label="Capacity basis">
            <button type="button" aria-pressed={cfg.basis === 'generation'} onClick={() => set('basis', 'generation')}>SOFC generation</button>
            <button type="button" aria-pressed={cfg.basis === 'it'} onClick={() => set('basis', 'it')}>IT capacity</button>
          </div>
        </div>
        <div className="field">
          <span className="small" style={{ fontWeight: 600 }}>Reference system</span>
          <div className="seg" role="group" aria-label="Reference system">
            <button type="button" aria-pressed={cfg.system === '4mw'} onClick={() => set('system', '4mw')}>4 MW system</button>
            <button type="button" aria-pressed={cfg.system === '2mw'} onClick={() => set('system', '2mw')}>2 MW system</button>
          </div>
        </div>
        <div className="field">
          <label htmlFor="cf-arch">Energy architecture</label>
          <select id="cf-arch" value={cfg.architecture} onChange={(e) => set('architecture', e.target.value as ConfigInput['architecture'])}>
            <option value="hybrid">Hybrid — SOFC primary, grid supplementary</option>
            <option value="onsite">On-site — SOFC only (islanded)</option>
            <option value="grid">Grid — no on-site generation</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="cf-pue">PUE</label>
          <div className="range-row">
            <input id="cf-pue" type="range" min={1.05} max={1.5} step={0.01} value={cfg.pue} onChange={(e) => set('pue', +e.target.value)} />
            <span className="mono small">{cfg.pue.toFixed(2)}</span>
          </div>
          <span className="small muted">Design target 1.15–1.20</span>
        </div>
        <div className="field">
          <label htmlFor="cf-lf">Load factor</label>
          <div className="range-row">
            <input id="cf-lf" type="range" min={0.3} max={1} step={0.01} value={cfg.loadFactor} onChange={(e) => set('loadFactor', +e.target.value)} />
            <span className="mono small">{Math.round(cfg.loadFactor * 100)}%</span>
          </div>
        </div>
        <div className="field">
          <span className="small" style={{ fontWeight: 600 }}>Generation redundancy</span>
          <div className="seg" role="group" aria-label="Generation redundancy">
            <button type="button" aria-pressed={cfg.generationRedundancy === 'N'} onClick={() => set('generationRedundancy', 'N')}>N</button>
            <button type="button" aria-pressed={cfg.generationRedundancy === 'N+1'} onClick={() => set('generationRedundancy', 'N+1')}>N+1 unit per array</button>
          </div>
        </div>
        <div className="field">
          <label htmlFor="cf-del">Delivery allowance (days)</label>
          <input id="cf-del" type="number" min={0} max={180} value={cfg.deliveryDays} onChange={(e) => set('deliveryDays', Math.max(0, Math.min(180, Math.round(+e.target.value || 0))))} />
          <span className="small muted">Logistics time added to each release (&ldquo;+ delivery&rdquo;)</span>
        </div>
      </form>

      <div className="grid" style={{ gap: 20, minWidth: 0 }}>
        <CampusView system={cfg.system} count={r.systems} built={builtAtDay} />
        <div className="field">
          <label htmlFor="cf-day">Programme — day {viewDay}: {builtAtDay} of {r.systems} systems delivered</label>
          <input id="cf-day" type="range" min={0} max={lastDay} step={1} value={viewDay} onChange={(e) => setDay(+e.target.value)} />
        </div>

        <div className="result-grid" aria-live="polite">
          <div><div className="k">Reference systems</div><div className="v">{r.systems}</div></div>
          <div><div className="k">SOFC arrays / units</div><div className="v">{r.sofcArrays} / {r.sofcUnits}</div></div>
          <div><div className="k">GPU PODs / racks</div><div className="v">{r.gpuPods} / {r.gpuRacks + r.mgmtRacks}</div></div>
          <div><div className="k">Installed IT</div><div className="v">{fmt(r.installedItMw, 3)} MW</div></div>
          <div><div className="k">SOFC generation (nameplate)</div><div className="v">{fmt(r.sofcGenerationMw, 3)} MW</div></div>
          <div><div className="k">Facility demand</div><div className="v">{fmt(r.facilityDemandMw, 3)} MW</div></div>
          <div><div className="k">Supplementary supply</div><div className="v">{fmt(r.supplementaryMw, 3)} MW</div></div>
          <div><div className="k">Fuel input (LHV)</div><div className="v">{fmt(r.fuelInputMwLhv, 2)} MW</div></div>
          <div><div className="k">Gas flow (estimate)</div><div className="v">{fmt(r.gasFlowEstimateNm3h, 0)} Nm³/h</div></div>
          <div><div className="k">Annual facility energy</div><div className="v">{fmt(r.annualEnergyMwh, 0)} MWh</div></div>
          <div><div className="k">Heat — liquid / air</div><div className="v">{fmt(r.liquidHeatKw, 0)} / {fmt(r.airHeatKw, 0)} kW</div></div>
          <div><div className="k">Dry coolers (N+1)</div><div className="v">{r.dryCoolers}</div></div>
        </div>
        <p className="small muted" style={{ margin: 0 }}>Supplementary supply: {r.supplementarySource}</p>

        {r.warnings.length > 0 && (
          <div className="callout">
            {r.warnings.map((w) => (
              <p key={w} className="small">{w}</p>
            ))}
          </div>
        )}

        <div>
          <h3>Deployment programme</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Tranche</th><th>Systems</th><th>Cumulative generation</th><th>Cumulative IT</th><th>Release day</th><th>Delivered day</th></tr>
              </thead>
              <tbody>
                {r.tranches.map((t) => (
                  <tr key={t.index}>
                    <td className="num">{t.index}</td><td className="num">{t.systems}</td><td className="num">{fmt(t.cumulativeGenerationMw, 3)} MW</td><td className="num">{fmt(t.cumulativeItMw, 3)} MW</td><td className="num">{t.manufacturingReleaseDay}</td><td className="num">{t.deliveredDay}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>Initial delivery 120 days from order date. Additional 8 MW every 30 days + delivery. Installation, connection and commissioning are site-specific.</p>
        </div>

        <details className="card">
          <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Calculation workings and assumptions</summary>
          <div className="table-wrap" style={{ marginTop: 14 }}>
            <table>
              <thead><tr><th>Item</th><th>Formula</th><th>Result</th></tr></thead>
              <tbody>
                {r.workings.map((w) => (
                  <tr key={w.label}><td>{w.label}</td><td className="mono small">{w.formula}</td><td className="num">{w.result}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="list small" style={{ marginTop: 16 }}>
            {r.assumptions.map((a) => <li key={a}>{a}</li>)}
          </ul>
        </details>

        <div className="actions" style={{ marginTop: 0 }}>
          <button className="btn" onClick={requestProposal}>Request a proposal for this configuration</button>
          <button className="btn ghost" onClick={downloadPdf} disabled={busy}>{busy ? 'Generating…' : 'Download PDF summary'}</button>
          <button className="btn ghost" onClick={() => { void navigator.clipboard?.writeText(shareUrl()); setMsg('Link copied.'); }}>Copy link</button>
        </div>
        <p className="small muted" role="status">{msg}</p>
        <p className="small muted">This configurator provides engineering estimates only. It does not include pricing; commercial proposals are prepared individually.</p>
      </div>
      <style>{`@media (max-width: 980px){ [data-configurator]{ grid-template-columns: 1fr !important; } [data-configurator] > form { position: static !important; } }`}</style>
    </div>
  );
}
