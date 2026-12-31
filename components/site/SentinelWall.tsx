// SentinelWall — a live-feeling MOTHER SENTINEL camera wall for the homepage
// strip. Feeds only: the P&ID / BOM digital-twin panels from the ops screen are
// deliberately left out. This is a representative operations view; the real
// operations wall lives behind sign-in at sentinel.motherai.uk.
'use client';

import { useEffect, useState } from 'react';

type Feed = { id: string; name: string; state: 'live' | 'blocked' | 'offline' };

// Open-source / public camera feeds, mirroring the Glasgow ops wall layout.
const FEEDS: Feed[] = [
  { id: 'cam-myb8nhnb', name: 'Camera 1', state: 'live' },
  { id: 'cam-myb8-2ol', name: 'Looe Harbour', state: 'live' },
  { id: 'cam-myb8-69l', name: 'Tenby Harbour', state: 'live' },
  { id: 'cam-myb8-3dm', name: 'The River', state: 'live' },
  { id: 'cam-myb8-33z', name: 'Delaware N', state: 'live' },
  { id: 'cam-myb8--ok', name: 'Delaware S', state: 'live' },
  { id: 'cam-myb8-4qy', name: 'Germany W', state: 'blocked' },
  { id: 'cam-myb8-2cs', name: 'Germany E', state: 'blocked' },
  { id: 'cam-myb8-cas', name: 'Castle St', state: 'live' },
  { id: 'cam-myb8-brd', name: 'Blue Ridge', state: 'offline' },
  { id: 'cam-myb8-1ua', name: 'Annapolis', state: 'live' },
];

const KPIS = [
  { k: 'People on site', v: '12' },
  { k: 'Active incidents', v: '0' },
  { k: 'Security events (live)', v: '3' },
  { k: 'Feeds online', v: '9 / 11' },
];

function Clock() {
  const [t, setT] = useState('--:--:--');
  useEffect(() => {
    const tick = () => setT(new Date().toLocaleTimeString('en-GB', { hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="font-mono text-sm text-teal-300 tabular-nums">{t}</span>;
}

export default function SentinelWall() {
  return (
    <div className="rounded-2xl border border-teal-400/20 bg-[#04100f] p-3 shadow-2xl sm:p-4">
      <style>{`
        @keyframes sentinel-scan { 0%{transform:translateY(-100%)} 100%{transform:translateY(400%)} }
        @keyframes sentinel-flicker { 0%,100%{opacity:.5} 50%{opacity:.85} }
      `}</style>

      {/* Wall header */}
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-teal-400/15 pb-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-teal-400" />
          </span>
          <span className="font-display text-sm tracking-wide text-teal-200">MOTHER SENTINEL</span>
          <span className="hidden text-[11px] uppercase tracking-[0.18em] text-teal-400/50 sm:inline">Camera wall · MSAI Glasgow</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded border border-teal-400/25 px-2 py-0.5 text-[11px] text-teal-300">11 feeds</span>
          <Clock />
        </div>
      </div>

      {/* Camera grid */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {FEEDS.map((f) => (
          <div key={f.id} className="relative aspect-[3/4] overflow-hidden rounded-md border border-teal-400/15 bg-black">
            {/* simulated signal */}
            {f.state === 'live' && (
              <>
                <div
                  className="absolute inset-0 opacity-50"
                  style={{ background: 'linear-gradient(135deg,#0b2b28,#06181a 40%,#0a2422 70%,#04100f)', animation: 'sentinel-flicker 3.2s ease-in-out infinite' }}
                />
                <div className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-teal-300/20 to-transparent" style={{ animation: 'sentinel-scan 4.5s linear infinite' }} />
              </>
            )}
            {f.state === 'offline' && <div className="absolute inset-0 bg-[#0a0a0a]" />}
            {f.state === 'blocked' && <div className="absolute inset-0 bg-[#140d0d]" />}

            {/* status dot */}
            <span className="absolute right-1.5 top-1.5 flex h-1.5 w-1.5">
              {f.state === 'live' && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />}
              <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${f.state === 'live' ? 'bg-emerald-400' : f.state === 'blocked' ? 'bg-amber-400' : 'bg-rose-500'}`} />
            </span>

            {/* blocked overlay */}
            {f.state === 'blocked' && (
              <div className="absolute inset-0 flex items-center justify-center p-1 text-center">
                <span className="text-[8px] leading-tight text-amber-300/80">insecure http stream · blocked on https</span>
              </div>
            )}

            {/* labels */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-1">
              <div className="truncate font-mono text-[8px] text-teal-300/70">{f.id}</div>
              <div className="truncate text-[10px] text-mist">{f.name}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Site KPIs row */}
      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-teal-400/15 pt-3 sm:grid-cols-4">
        {KPIS.map((k) => (
          <div key={k.k} className="rounded-md border border-teal-400/10 bg-[#061815] px-2.5 py-2">
            <div className="font-display text-lg text-teal-100">{k.v}</div>
            <div className="text-[10px] leading-tight text-teal-400/60">{k.k}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
