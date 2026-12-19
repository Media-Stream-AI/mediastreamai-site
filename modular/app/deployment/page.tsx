import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead, CtaBand, Figure } from '@/components/site/blocks';
import { toneStyle } from '@/lib/images';

export const metadata: Metadata = {
  title: 'Deployment',
  description: 'MSAI Modular deployment: initial delivery 120 days from order date, additional 8 MW every 30 days + delivery. Site requirements, process and responsibilities.',
  alternates: { canonical: '/deployment' },
};

const STEPS: [string, string][] = [
  ['Discovery', 'Capacity, site, grid and gas availability, permitting route and programme constraints.'],
  ['Site engineering', 'Layout, foundations, single-line diagram, gas connection, thermal design and protection studies.'],
  ['Order', 'Contract, specification freeze and manufacturing slot. The delivery programme starts at the order date.'],
  ['Factory build and test', 'PODs and arrays are built and tested in the factory before shipment.'],
  ['Initial delivery — day 120', 'First system delivered 120 days from order date (+ delivery logistics).'],
  ['Additional capacity', 'Additional 8 MW every 30 days + delivery, to the agreed campus size.'],
  ['Installation and commissioning', 'Placement, connection, integrated systems testing and handover; durations are site-specific.'],
  ['Operations', 'Telemetry to MOTHER SENTINEL, maintenance planning and lifecycle support.'],
];

export default function Page() {
  return (
    <>
      <PageHead eyebrow="Deployment" title="Initial delivery 120 days from order date." lede="Additional 8 MW every 30 days + delivery. Factory-built systems arrive pre-integrated, so site work focuses on foundations, connections and commissioning." />
      <section className="section tone" style={toneStyle('/images/msai-modular-gpu-pods-warehouse')}>
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div>
            <div className="eyebrow">Process</div>
            <h2>From enquiry to operation.</h2>
            <ol className="timeline" style={{ padding: 0, marginTop: 24 }}>
              {STEPS.map(([t, d], i) => (
                <li key={t}><b>{String(i + 1).padStart(2, '0')} · {t.toUpperCase()}</b><br /><span className="small">{d}</span></li>
              ))}
            </ol>
          </div>
          <div className="grid" style={{ gap: 20 }}>
            <Figure src="/images/msai-modular-gpu-pods-warehouse" alt="GPU Compute PODs during factory build" caption="Factory build (visualisation)" />
            <div className="card">
              <span className="kicker">Site requirements</span>
              <ul className="list small">
                <li>Level hardstanding or foundations designed for POD and array loads (stacked SOFC units are subject to structural approval)</li>
                <li>Natural gas supply at 0.2–0.3 MPa with methane ≥ 95% and total sulphur ≤ 10 ppm, or hydrogen ≥ 99.97%</li>
                <li>Grid or additional supply for supplementary demand and start-up</li>
                <li>Fibre connectivity, site security and access for delivery vehicles and cranage</li>
                <li>Ambient conditions within −10 °C to 45 °C for SOFC operation, or site-specific mitigation</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      <section className="section navy">
        <div className="wrap">
          <div className="eyebrow">Programme</div>
          <h2>What the programme does — and does not — include.</h2>
          <div className="grid g2" style={{ marginTop: 20 }}>
            <div className="card"><h3>Included</h3><p className="small">Manufacturing and release of systems: initial delivery 120 days from order date, then additional 8 MW every 30 days, each plus delivery logistics.</p></div>
            <div className="card"><h3>Site-specific</h3><p className="small">Planning consent, grid and gas connections, civil works, installation, integration testing and commissioning. These are programmed per project.</p></div>
          </div>
          <div className="actions"><Link className="btn" href="/configurator">Model a programme</Link></div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
