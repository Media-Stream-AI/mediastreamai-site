'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Simulated MOTHER SENTINEL telemetry. No real infrastructure data, APIs or
 * network topology are used: values are generated in the browser around
 * design-point figures from the specification registry.
 */
interface Frame {
  t: number;
  sofcKw: number[];
  itKw: number;
  pue: number;
  supplyC: number;
  returnC: number;
  inletC: number;
  batterySoc: number;
  gasNm3h: number;
  alarms: string[];
}

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function step(prev: Frame, rnd: () => number): Frame {
  const drift = (v: number, sd: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v + (rnd() - 0.5) * sd));
  const sofcKw = prev.sofcKw.map((k) => drift(k, 6, 440, 500));
  const itKw = drift(prev.itKw, 30, 3000, 3700);
  const pue = drift(prev.pue, 0.004, 1.15, 1.2);
  const supplyC = drift(prev.supplyC, 0.15, 44.2, 45.8);
  const returnC = drift(supplyC + 10, 0.3, supplyC + 9, supplyC + 11);
  const inletC = drift(prev.inletC, 0.2, 22, 26);
  const batterySoc = drift(prev.batterySoc, 0.2, 96, 100);
  const total = sofcKw.reduce((a, b) => a + b, 0);
  const gasNm3h = (total / 0.58 / 10) * (1 + (rnd() - 0.5) * 0.01);
  const alarms: string[] = [];
  if (inletC > 25.5) alarms.push('GPU POD 2 cold-aisle inlet above 25.5 °C (simulated)');
  if (sofcKw.some((k) => k < 450)) alarms.push('SOFC unit output below 90% (simulated)');
  return { t: prev.t + 1, sofcKw, itKw, pue, supplyC, returnC, inletC, batterySoc, gasNm3h, alarms };
}

export default function SentinelDemo() {
  const rnd = useRef(seeded(20261218));
  const [f, setF] = useState<Frame>({ t: 0, sofcKw: [488, 492, 485, 490, 487, 491, 489, 486], itKw: 3350, pue: 1.17, supplyC: 45, returnC: 55, inletC: 23.5, batterySoc: 99, gasNm3h: 0, alarms: [] });
  const [history, setHistory] = useState<number[]>([]);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = setInterval(() => {
      setF((p) => {
        const n = step(p, rnd.current);
        setHistory((h) => [...h.slice(-59), n.itKw * n.pue]);
        return n;
      });
    }, reduce ? 5000 : 1500);
    return () => clearInterval(id);
  }, [paused]);

  const gen = f.sofcKw.reduce((a, b) => a + b, 0);
  const facility = f.itKw * f.pue;
  const max = Math.max(4600, ...history);
  const min = Math.min(3400, ...history);
  const path = history.map((v, i) => `${i === 0 ? 'M' : 'L'} ${(i / 59) * 100} ${40 - ((v - min) / (max - min)) * 36}`).join(' ');

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14, marginBottom: 16 }}>
        <span className="sim-flag">● Simulated data — not a live system</span>
        <span className="small muted mono">4 MW reference system · frame {f.t}</span>
        <button className="tool" onClick={() => setPaused((p) => !p)} aria-pressed={paused} style={{ marginLeft: 'auto' }}>{paused ? 'Resume' : 'Pause'}</button>
      </div>
      <div className="telemetry">
        <div className="tile"><div className="k">SOFC generation</div><div className="v">{(gen / 1000).toFixed(3)}<small>MW</small></div></div>
        <div className="tile"><div className="k">IT load</div><div className="v">{(f.itKw / 1000).toFixed(3)}<small>MW</small></div></div>
        <div className="tile"><div className="k">Facility demand</div><div className="v">{(facility / 1000).toFixed(3)}<small>MW</small></div></div>
        <div className="tile"><div className="k">Supplementary import</div><div className="v">{Math.max(0, (facility - gen) / 1000).toFixed(3)}<small>MW</small></div></div>
        <div className="tile ok"><div className="k">PUE (instantaneous)</div><div className="v">{f.pue.toFixed(3)}</div></div>
        <div className="tile"><div className="k">Liquid loop supply / return</div><div className="v">{f.supplyC.toFixed(1)} / {f.returnC.toFixed(1)}<small>°C</small></div></div>
        <div className={`tile ${f.inletC > 25.5 ? 'warn' : ''}`}><div className="k">Cold-aisle inlet</div><div className="v">{f.inletC.toFixed(1)}<small>°C</small></div></div>
        <div className="tile"><div className="k">Gas flow</div><div className="v">{f.gasNm3h.toFixed(0)}<small>Nm³/h</small></div></div>
      </div>
      <div className="grid g2" style={{ marginTop: 20 }}>
        <div className="card">
          <span className="kicker">Facility demand — last 60 frames</span>
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" style={{ width: '100%', height: 120 }} role="img" aria-label="Simulated facility demand trend">
            <path d={path} fill="none" stroke="var(--cyan)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div className="card">
          <span className="kicker">SOFC units (8 × 500 kW)</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {f.sofcKw.map((k, i) => (
              <div key={i} className="small mono" style={{ border: '1px solid var(--line)', padding: '8px 10px' }}>
                U{i + 1}<br /><b style={{ color: k < 450 ? 'var(--amber)' : 'var(--white)' }}>{k.toFixed(0)} kW</b>
              </div>
            ))}
          </div>
          <p className="small muted" style={{ marginTop: 12, marginBottom: 0 }}>Alarms: {f.alarms.length ? f.alarms.join('; ') : 'none'}</p>
        </div>
      </div>
    </div>
  );
}
