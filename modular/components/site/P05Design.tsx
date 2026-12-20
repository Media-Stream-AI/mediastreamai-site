import Link from 'next/link';
import { Figure, PageHead, CtaBand } from './blocks';
import { P05, P05_ASSETS, P05_SYSTEMS, P05_PRODUCTS, P05_NOTE, type P05Product } from '@/lib/spec/p05';

export function DesignNote() {
  return <p className="small muted" style={{ marginTop: 16 }}><b>{P05.status}.</b> {P05_NOTE}</p>;
}

export function P05Comparison({ gallery = 'systems' }: { gallery?: 'systems' | 'gpu' }) {
  return (
    <section className="section" id="p05-design">
      <div className="wrap">
        <div className="eyebrow">{P05.revision} design</div>
        <h2>2 MW and 4 MW of IT capacity.</h2>
        <p className="lede">One repeatable compute block, or two coordinated blocks. Capacity refers to IT load rather than generation nameplate.</p>
        <div className="grid g2" style={{ marginTop: 28 }}>
          {P05_SYSTEMS.map((s, i) => (
            <article key={s.blocks} className="card">
              <Figure src={gallery === 'gpu' ? (i ? P05_ASSETS.gpu4 : P05_ASSETS.gpu) : (i ? P05_ASSETS.system4 : P05_ASSETS.system2)} alt={`MSAI Modular P05 ${s.itMw} MW IT ${gallery === 'gpu' ? 'GPU POD allocation' : 'system exterior arrangement'}`} caption="P05 candidate 3D visualisation" />
              <h3 style={{ marginTop: 20 }}>{s.itMw} MW IT system</h3>
              <p className="small">{s.gpuPods} GPU POD{s.gpuPods > 1 ? 's' : ''} · {s.gpuRacks} compute racks · {s.managementRacks} management racks</p>
              <dl className="spec-stack">
                <div><dt>SOFC generation nameplate</dt><dd>{s.sofcMw} MW</dd><p>{s.sofcUnits} × {P05.sofcUnitKw} kW packages</p></div>
                <div><dt>Power trains / battery enclosures</dt><dd>{s.powerTrains} / {s.batteryEnclosures}</dd></div>
                <div><dt>Dry coolers / CDUs</dt><dd>{s.dryCoolers} / {s.cdus}</dd></div>
                <div><dt>Facility demand at target PUE</dt><dd>{s.targetFacilityMw.toFixed(2)} MW</dd><p>Design ceiling: {s.ceilingFacilityMw.toFixed(2)} MW</p></div>
              </dl>
              <div className="actions"><Link className="btn ghost sm" href={`/explorer?model=system-${s.itMw}mw`}>Explore 3D</Link><a className="btn ghost sm" href={`/api/datasheets/system-${s.itMw}mw`}>P05 datasheet (PDF)</a></div>
            </article>
          ))}
        </div>
        <DesignNote />
      </div>
    </section>
  );
}

export function P05ProductPage({ product }: { product: P05Product }) {
  const p = P05_PRODUCTS[product];
  return <>
    <PageHead eyebrow={p.eyebrow + ' / P05'} title={p.title} lede={p.summary}>
      <div className="actions"><Link href="/contact" className="btn">Request a proposal</Link><a href={`/api/datasheets/${p.id}`} className="btn ghost">P05 datasheet (PDF)</a><Link href={`/explorer?model=${product}`} className="btn ghost">Open 3D model</Link></div>
    </PageHead>
    <section className="section">
      <div className="wrap split" style={{ alignItems: 'start' }}>
        <Figure src={p.asset} alt={`MSAI Modular P05 ${p.title}`} caption="P05 candidate visualisation" priority />
        <div>
          <h2>Design specification.</h2>
          <div className="table-wrap"><table><thead><tr><th>Parameter</th><th>Candidate basis</th></tr></thead><tbody>{p.specs.map(([label,value])=><tr key={label}><td>{label}</td><td>{value}</td></tr>)}</tbody></table></div>
          <DesignNote />
        </div>
      </div>
    </section>
    {product === 'gpu' && <P05Comparison gallery="gpu" />}
    <CtaBand />
  </>;
}
