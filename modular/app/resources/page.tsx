import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead, CtaBand } from '@/components/site/blocks';
import { REGISTRY_VERSION } from '@/lib/spec/registry';

export const metadata: Metadata = {
  title: 'Resources and datasheets',
  description: 'Download MSAI Modular datasheets (PDF) for the 2 MW and 4 MW systems, SOFC Array, IT Power PODs and GPU Compute POD.',
  alternates: { canonical: '/resources' },
};

const SHEETS = [
  { id: 'system-4mw', title: '4 MW reference system', desc: 'Composition, capacities, workings and programme.' },
  { id: 'system-2mw', title: '2 MW reference system', desc: 'Composition, capacities, workings and programme.' },
  { id: 'sofc', title: '2 MW SOFC Array', desc: 'Electrical, fuel, operating and safety parameters.' },
  { id: 'power-pod-48', title: '4.8 MW IT Power POD', desc: 'Integrated power system and battery containers.' },
  { id: 'power-pod-2', title: '2 MW IT Power POD', desc: 'MV/LV, UPS, battery, cooling and fire systems.' },
  { id: 'gpu-pod', title: 'GPU Compute POD', desc: 'Racks, liquid and air cooling, power and services.' },
];

export default function Page() {
  return (
    <>
      <PageHead eyebrow="Resources" title="Datasheets." lede={`Generated directly from the specification registry (${REGISTRY_VERSION}), so every value carries its basis and source.`} />
      <section className="section">
        <div className="wrap grid g3">
          {SHEETS.map((s) => (
            <a key={s.id} className="card link" href={`/api/datasheets/${s.id}`} target="_blank" rel="noopener">
              <span className="kicker">PDF datasheet</span>
              <h3>{s.title}</h3>
              <p className="small" style={{ marginBottom: 0 }}>{s.desc}</p>
            </a>
          ))}
        </div>
      </section>
      <section className="section navy">
        <div className="wrap grid g3">
          <Link className="card link" href="/configurator"><span className="kicker">Tool</span><h3>Configurator</h3><p className="small" style={{ marginBottom: 0 }}>Size a campus and export a PDF summary.</p></Link>
          <Link className="card link" href="/explorer"><span className="kicker">Tool</span><h3>3D Explorer</h3><p className="small" style={{ marginBottom: 0 }}>Inspect each POD with cut-away interiors.</p></Link>
          <Link className="card link" href="/sustainability"><span className="kicker">Tool</span><h3>Energy calculator</h3><p className="small" style={{ marginBottom: 0 }}>Compare energy, cost and emissions on a stated boundary.</p></Link>
        </div>
        <div className="wrap">
          <p className="small muted" style={{ marginTop: 24 }}>Detailed drawings, single-line diagrams and supplier documentation are shared under NDA during project engagement.</p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
