import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead, CtaBand, Figure } from '@/components/site/blocks';
import { toneStyle } from '@/lib/images';
import { calculate, facilityDemandMw, round } from '@/lib/calc/engineering';
import { SYSTEMS } from '@/lib/spec/registry';

export const metadata: Metadata = {
  title: 'Modular systems',
  description: 'MSAI Modular 2 MW and 4 MW reference systems: SOFC generation, IT Power POD and GPU Compute PODs, scaling in repeatable blocks to campus scale.',
  alternates: { canonical: '/modular-systems' },
};

const base = { basis: 'generation', architecture: 'hybrid', pue: 1.2, loadFactor: 0.85, sofcEfficiency: 0.58, generationRedundancy: 'N', deliveryDays: 0 } as const;

export default function Page() {
  const rows = (['2mw', '4mw'] as const).map((id) => ({ id, r: calculate({ ...base, system: id, targetMw: id === '4mw' ? 4 : 2 }) }));
  const campus = calculate({ ...base, system: '4mw', targetMw: 100 });
  return (
    <>
      <PageHead eyebrow="Modular systems" title="Repeatable blocks, from 2 MW to campus scale." lede="Every MSAI Modular system combines generation, protected power distribution and liquid-cooled compute in a fixed, engineered ratio — so capacity scales by adding systems, not by redesigning sites." />
      <section className="section tone" style={toneStyle('/images/msai-modular-4mw-system')}>
        <div className="wrap split">
          <Figure src="/images/msai-modular-4mw-system" alt="MSAI Modular 4 MW system layout" caption="4 MW reference system (visualisation)" />
          <div>
            <div className="eyebrow">Architecture</div>
            <h2>Energy flows in one direction.</h2>
            <ol className="list" style={{ counterReset: 'n' }}>
              <li><b>Fuel</b> — natural gas (or hydrogen) is supplied to the SOFC arrays at 0.2–0.3 MPa.</li>
              <li><b>Generation</b> — each array delivers 2 MW AC nameplate at 380 V to the IT Power POD.</li>
              <li><b>Protection</b> — UPS and lithium-ion batteries condition the supply and ride through disturbances; supplementary supply covers the balance.</li>
              <li><b>Compute</b> — GPU PODs distribute protected power to 230 kW racks.</li>
              <li><b>Cooling</b> — liquid loops (45 °C supply / 55 °C return at the rack) reject heat through N+1 dry coolers.</li>
              <li><b>Telemetry</b> — operational data is reported to MOTHER SENTINEL.</li>
            </ol>
            <div className="actions"><Link className="btn ghost" href="/explorer?model=system-4mw">See the flows in 3D</Link></div>
          </div>
        </div>
      </section>
      <section className="section navy">
        <div className="wrap">
          <div className="eyebrow">Reference systems</div>
          <h2>Composition and capacity.</h2>
          <div className="table-wrap" style={{ marginTop: 24 }}>
            <table>
              <thead><tr><th>Item</th>{rows.map(({ id }) => <th key={id}>{SYSTEMS[id].name.replace('MSAI Modular ', '')}</th>)}</tr></thead>
              <tbody>
                <tr><td>SOFC arrays</td>{rows.map(({ id, r }) => <td key={id} className="num">{r.sofcArrays} ({r.sofcUnits} × 500 kW)</td>)}</tr>
                <tr><td>SOFC generation (nameplate)</td>{rows.map(({ id, r }) => <td key={id} className="num">{r.sofcGenerationMw} MW</td>)}</tr>
                <tr><td>IT Power POD</td>{rows.map(({ id }) => <td key={id}>{id === '4mw' ? '4.8 MW POD + 5 battery containers' : '2 MW POD'}</td>)}</tr>
                <tr><td>GPU PODs</td>{rows.map(({ id, r }) => <td key={id} className="num">{r.gpuPods}</td>)}</tr>
                <tr><td>GPU racks / network racks</td>{rows.map(({ id, r }) => <td key={id} className="num">{r.gpuRacks} × 230 kW / {r.mgmtRacks} × 20 kW</td>)}</tr>
                <tr><td>Installed IT capacity</td>{rows.map(({ id, r }) => <td key={id} className="num">{r.installedItMw} MW</td>)}</tr>
                <tr><td>Facility demand, PUE 1.15–1.20</td>{rows.map(({ id, r }) => <td key={id} className="num">{facilityDemandMw(r.installedItMw, 1.15)}–{facilityDemandMw(r.installedItMw, 1.2)} MW</td>)}</tr>
                <tr><td>Supplementary supply, PUE 1.15–1.20</td>{rows.map(({ id, r }) => <td key={id} className="num">{round((facilityDemandMw(r.installedItMw, 1.15) - r.sofcGenerationMw) * 1000, 0)}–{round((facilityDemandMw(r.installedItMw, 1.2) - r.sofcGenerationMw) * 1000, 0)} kW</td>)}</tr>
                <tr><td>Liquid heat rejection</td>{rows.map(({ id, r }) => <td key={id} className="num">{r.liquidHeatKw.toLocaleString('en-GB')} kW</td>)}</tr>
                <tr><td>Dry coolers (1,250 kW, N+1)</td>{rows.map(({ id, r }) => <td key={id} className="num">{r.dryCoolers}</td>)}</tr>
              </tbody>
            </table>
          </div>
          <div className="actions">
            <a className="btn ghost" href="/api/datasheets/system-4mw" target="_blank" rel="noopener">4 MW system datasheet (PDF)</a>
            <a className="btn ghost" href="/api/datasheets/system-2mw" target="_blank" rel="noopener">2 MW system datasheet (PDF)</a>
          </div>
        </div>
      </section>
      <section className="section tone" style={toneStyle('/images/msai-modular-2mw-system')}>
        <div className="wrap split">
          <div>
            <div className="eyebrow">Scaling</div>
            <h2>100 MW is {campus.systems} systems.</h2>
            <p className="lede">A 100 MW generation campus uses {campus.systems} × 4 MW systems: {campus.sofcUnits} SOFC units, {campus.gpuPods} GPU PODs and {campus.installedItMw} MW of installed IT — delivered as an initial system at 120 days, then 8 MW every 30 days + delivery.</p>
            <div className="actions"><Link className="btn" href="/configurator?mw=100">Configure a campus</Link></div>
          </div>
          <Figure src="/images/msai-modular-2mw-system" alt="MSAI Modular 2 MW system" caption="2 MW reference system (visualisation)" />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
