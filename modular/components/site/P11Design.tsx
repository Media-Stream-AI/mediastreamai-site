import Link from 'next/link';
import { Figure, PageHead, CtaBand } from './blocks';
import { P11, P11_ASSETS, P11_SYSTEMS, P11_PRODUCTS, P11_NOTE, P11_CONFIG_TABLE, P11_PRICING, type P11Product } from '@/lib/spec/p11';

export function DesignNote() {
  return <p className="small muted" style={{ marginTop: 16 }}><b>{P11.status}.</b> {P11_NOTE}</p>;
}

/** System colour key, shared with the P11 digital twin and the 3D explorer. */
export const TWIN_SYSTEMS: readonly (readonly [label: string, colour: string])[] = [
  ['GPU racks', '#24364b'], ['Power path A', '#1f77d0'], ['Power path B', '#e8891c'],
  ['Secondary supply', '#12a5a5'], ['Secondary return', '#e0523f'], ['Primary loop', '#2e9e48'],
  ['CDUs and dry coolers', '#3d8b8b'], ['UPS', '#2f5f9e'], ['Transformers and MV', '#6d7a45'],
  ['Batteries', '#2b7a5b'], ['Fuel cell process', '#8a5a44'], ['Fuel gas', '#d8b400'],
];

export function TwinLegend() {
  return <ul className="twin-legend" aria-label="Digital twin system colours">
    {TWIN_SYSTEMS.map(([label, colour]) => <li key={label}><i style={{ background: colour }} aria-hidden="true" />{label}</li>)}
  </ul>;
}

export function P11Comparison({ gallery = 'systems' }: { gallery?: 'systems' | 'gpu' }) {
  return (
    <section className="section" id="p11-design">
      <div className="wrap">
        <div className="eyebrow">{P11.revision} design</div>
        <h2>2 MW and 4 MW of IT capacity.</h2>
        <p className="lede">One repeatable 2 MW cell, or two independent cells. Each cell carries its own GPU POD, Cooling POD and A/B Power POD, with SOFC generation included.</p>
        <div className="grid g2" style={{ marginTop: 28 }}>
          {P11_SYSTEMS.map((s, i) => (
            <article key={s.blocks} className="card">
              <Figure src={gallery === 'gpu' ? (i ? P11_ASSETS.gpuCooling : P11_ASSETS.gpu) : (i ? P11_ASSETS.system4 : P11_ASSETS.system2)} alt={`MSAI Modular P11 ${s.itMw} MW IT ${gallery === 'gpu' ? 'GPU and Cooling POD' : 'system, from the digital twin'}`} caption="P11 digital twin view" />
              <h3 style={{ marginTop: 20 }}>{s.itMw} MW IT system</h3>
              <p className="small">{s.gpuPods} GPU POD{s.gpuPods > 1 ? 's' : ''} · {s.gpuRacks} GPU positions · {s.networkRacks} network positions</p>
              <dl className="spec-stack">
                <div><dt>Power trains / UPS modules</dt><dd>{s.powerTrains} / {s.upsModules}</dd><p>{s.batteryKwh.toLocaleString('en-GB')} kWh battery (AC, end of life)</p></div>
                <div><dt>CDUs / room air units</dt><dd>{s.cdus} / {s.roomAirUnits}</dd><p>{s.dryCoolers} dry coolers ({s.dutyCoolers}+1), indicative</p></div>
                <div><dt>Facility supply, sizing basis</dt><dd>{s.sizingFacilityMw.toFixed(2)} MW</dd><p>PUE {P11.pueSizing.toFixed(2)}; annual target {P11.pueTarget.toFixed(2)}</p></div>
                <div><dt>SOFC generation (included)</dt><dd>{s.sofcMw} MW</dd><p>{s.sofcUnits} × {P11.sofcUnitKw} kW, about {s.fuelMw.toFixed(2)} MW fuel input (LHV)</p></div>
                {s.price && <div><dt>Complete system</dt><dd>{s.price}</dd><p>Excluding VAT</p></div>}
              </dl>
              <div className="actions"><Link className="btn ghost sm" href={`/explorer?model=system-${s.itMw}mw`}>Explore 3D</Link><a className="btn ghost sm" href={`/api/datasheets/system-${s.itMw}mw`}>P11 datasheet (PDF)</a></div>
            </article>
          ))}
        </div>
        <DesignNote />
      </div>
    </section>
  );
}

export function P11ConfigTable() {
  return <div className="table-wrap"><table>
    <caption className="sr-only">MSAI Modular POD equipment and configuration</caption>
    <thead><tr><th>POD</th><th>2 MW configuration</th><th>4 MW configuration</th></tr></thead>
    <tbody>{P11_CONFIG_TABLE.map(([pod, a, b]) => <tr key={pod}><td><b>{pod}</b></td><td>{a}</td><td>{b}</td></tr>)}</tbody>
  </table></div>;
}

/** Power, fuel and cooling inputs per configuration. */
export function P11Inputs() {
  const [a, b] = P11_SYSTEMS;
  const rows: [string, string, string][] = [
    ['IT load', `${a.itMw} MW`, `${b.itMw} MW`],
    ['Facility supply, sizing basis (PUE 1.20)', `${a.sizingFacilityMw.toFixed(1)} MW`, `${b.sizingFacilityMw.toFixed(1)} MW`],
    ['MV supply', `${P11.mvKv} kV class to each of ${a.powerTrains} power trains`, `${P11.mvKv} kV class to each of ${b.powerTrains} power trains`],
    ['SOFC generation (included)', `${a.sofcMw} MW (${a.sofcUnits} × ${P11.sofcUnitKw} kW)`, `${b.sofcMw} MW (${b.sofcUnits} × ${P11.sofcUnitKw} kW)`],
    ['Supply beyond SOFC at sizing basis', `${a.supplementaryMw.toFixed(1)} MW`, `${b.supplementaryMw.toFixed(1)} MW`],
    ['Natural gas fuel input (planning, LHV)', `about ${a.fuelMw.toFixed(2)} MW, up to ${a.gasNm3h} Nm³/h`, `about ${b.fuelMw.toFixed(2)} MW, up to ${b.gasNm3h} Nm³/h`],
    ['Liquid cooling', `${a.cdus} × ${P11.cduMw} MW CDUs; primary PG25 ${P11.primaryC[0]}/${P11.primaryC[1]} °C`, `${b.cdus} × ${P11.cduMw} MW CDUs; doubled thermal capacity`],
    ['Heat rejection', `${a.dryCoolers} dry coolers (${a.dutyCoolers}+1) at ${P11.dryCoolerMw} MW`, `${b.dryCoolers} dry coolers (${b.dutyCoolers}+1) at ${P11.dryCoolerMw} MW`],
    ['Room air plant demand (design day, estimate)', `${a.roomAirPlantKw[0]} to ${a.roomAirPlantKw[1]} kW`, `${b.roomAirPlantKw[0]} to ${b.roomAirPlantKw[1]} kW`],
  ];
  return <div className="table-wrap"><table>
    <caption className="sr-only">Power, fuel and cooling inputs</caption>
    <thead><tr><th>Input</th><th>2 MW</th><th>4 MW</th></tr></thead>
    <tbody>{rows.map(([k, x, y]) => <tr key={k}><td>{k}</td><td>{x}</td><td>{y}</td></tr>)}</tbody>
  </table>
  <p className="small muted">Dry cooler count is indicative (duty plus one standby). Fuel input is a planning figure on a lower heating value basis and depends on the certified SOFC package and gas quality. Grid and gas connections are confirmed for each site.</p></div>;
}

export function P11Pricing({ compact = false }: { compact?: boolean }) {
  const [a, b] = P11_SYSTEMS;
  return <div className={compact ? '' : 'grid g2'} style={{ gap: 24 }}>
    <div className="price-cards">
      {[a, b].map(s => <div className="price-card" key={s.blocks}>
        <span className="kicker">{s.itMw} MW IT system</span>
        <b>{s.price}</b>
        <span>System price, ex VAT, including {s.sofcMw} MW SOFC generation</span>
        <dl className="price-meta">
          <div><dt>Estimated delivery</dt><dd>{s.delivery} <small>in addition</small></dd></div>
          <div><dt>Lead time</dt><dd>120 days <small>from order</small></dd></div>
          <div><dt>Equivalent rate</dt><dd>{s.perMw} <small>per MW of IT, comparison only</small></dd></div>
        </dl>
      </div>)}
    </div>
    {!compact && <div className="table-wrap"><table>
      <caption className="sr-only">Individual POD pricing</caption>
      <thead><tr><th>POD</th><th>Individual sale price</th></tr></thead>
      <tbody>{P11_PRICING.pods.map(([pod, v]) => <tr key={pod}><td>{pod}</td><td>{v}</td></tr>)}</tbody>
    </table></div>}
    <p className="small muted" style={{ gridColumn: '1 / -1' }}>{P11_PRICING.note} {P11_PRICING.perMwNote} {P11_PRICING.deliveryNote} {P11_PRICING.leadTime}</p>
  </div>;
}

export function P11ProductPage({ product }: { product: P11Product }) {
  const p = P11_PRODUCTS[product];
  const isPhoto = p.asset.includes('-photo-');
  return <>
    <PageHead eyebrow={p.eyebrow + ' / P11'} title={p.title} lede={p.summary}>
      <div className="actions"><Link href="/contact" className="btn">Request a proposal</Link><a href={`/api/datasheets/${p.id}`} className="btn ghost">P11 datasheet (PDF)</a><Link href={`/explorer?model=${product}`} className="btn ghost">Open 3D model</Link></div>
    </PageHead>
    <section className="section">
      <div className="wrap split" style={{ alignItems: 'start' }}>
        <Figure src={p.asset} alt={`MSAI Modular ${p.title}${isPhoto ? ', product visualisation' : ', P11 digital twin view'}`} caption={isPhoto ? 'Product visualisation. Final finishes and arrangement follow the P11 design.' : 'P11 digital twin view. Colour follows system.'} priority />
        <div>
          <h2>Design specification.</h2>
          <div className="table-wrap"><table><thead><tr><th>Parameter</th><th>P11 design basis</th></tr></thead><tbody>{p.specs.map(([label, value]) => <tr key={label}><td>{label}</td><td>{value}</td></tr>)}</tbody></table></div>
          <p className="small muted">Individual sale price: {P11_PRICING.pods.find(([n]) => n.startsWith(p.title.split(' ')[0] ?? ''))?.[1] ?? 'Not separately quoted'}. Complete systems from {P11_SYSTEMS[0].price} ex VAT.</p>
          <DesignNote />
        </div>
      </div>
    </section>
    <section className="section navy">
      <div className="wrap">
        <div className="eyebrow">Engineering view</div>
        <h2>{p.diagramTitle}.</h2>
        <Figure src={p.diagram} alt={`MSAI Modular P11 ${p.title}: ${p.diagramTitle}, simplified line diagram`} caption="Simplified public diagram, not a construction drawing. Ratings follow the P11 design basis." />
        <div className="grid g2" style={{ marginTop: 24 }}>
          <Figure src={p.twin} alt={`MSAI Modular P11 ${p.title}, digital twin render`} caption="P11 digital twin view" />
          {product === 'power' ? <Figure src={P11_ASSETS.photoPowerAB} alt="MSAI Modular Power POD with path A at grade and path B above" caption="Product visualisation: path A below, path B above" />
            : product === 'gpu' ? <Figure src={P11_ASSETS.photoHall} alt="MSAI Modular GPU POD with its upper cooling gallery, installed in a hall" caption="Product visualisation: GPU POD installed indoors" />
            : product === 'cooling' ? <Figure src={P11_ASSETS.gpuCooling} alt="MSAI Modular P11 GPU POD and Cooling POD side by side with secondary headers in the gallery" caption="GPU and Cooling PODs, P11 digital twin view" />
            : <Figure src={P11_ASSETS.diagramPower} alt="MSAI Modular P11 single line, paths A and B" caption="SOFC output is collected on each power path" />}
        </div>
      </div>
    </section>
    {product === 'gpu' && <P11Comparison gallery="gpu" />}
    <CtaBand />
  </>;
}
