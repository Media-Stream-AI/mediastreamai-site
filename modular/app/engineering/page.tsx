import type { Metadata } from 'next';
import { PageHead, CtaBand, BasisLegend, SpecTable } from '@/components/site/blocks';
import { calculate, facilityDemandMw, podHeatKw, round } from '@/lib/calc/engineering';
import { BALANCE_OF_PLANT, TARGETS, SOURCES, CONSTANTS as C, REGISTRY_VERSION } from '@/lib/spec/registry';

export const metadata: Metadata = {
  title: 'Engineering',
  description: 'MSAI Modular engineering basis: capacity calculations, electrical architecture, liquid and air cooling, heat rejection, redundancy statements and the specification registry.',
  alternates: { canonical: '/engineering' },
};

export default function Page() {
  const r4 = calculate({ targetMw: 4, basis: 'generation', system: '4mw', architecture: 'hybrid', pue: 1.2, loadFactor: 0.85, sofcEfficiency: 0.58, generationRedundancy: 'N', deliveryDays: 0 });
  const heat = podHeatKw(8, 2, 2);
  return (
    <>
      <PageHead eyebrow="Engineering" title="Engineering basis." lede="How MSAI Modular capacities are derived, what each value means, and where it comes from. Values distinguish nameplate, design, target and calculated figures." />
      <section className="section">
        <div className="wrap">
          <div className="eyebrow">Capacity arithmetic</div>
          <h2>The numbers, worked.</h2>
          <div className="table-wrap" style={{ marginTop: 24 }}>
            <table>
              <thead><tr><th>Quantity</th><th>Calculation</th><th>Result</th></tr></thead>
              <tbody>
                <tr><td>2 MW SOFC array</td><td className="mono small">4 × 500 kW</td><td className="num">2.0 MW</td></tr>
                <tr><td>4 MW generation</td><td className="mono small">8 × 500 kW</td><td className="num">4.0 MW</td></tr>
                <tr><td>GPU POD installed IT</td><td className="mono small">8 × 230 kW + 2 × 20 kW</td><td className="num">1.88 MW</td></tr>
                <tr><td>4 MW system installed IT</td><td className="mono small">16 × 230 kW + 4 × 20 kW</td><td className="num">{r4.installedItMw} MW</td></tr>
                <tr><td>Facility demand</td><td className="mono small">3.76 MW × PUE 1.15–1.20</td><td className="num">{facilityDemandMw(3.76, 1.15)}–{facilityDemandMw(3.76, 1.2)} MW</td></tr>
                <tr><td>Supplementary supply</td><td className="mono small">facility demand − 4.0 MW generation</td><td className="num">{round((facilityDemandMw(3.76, 1.15) - 4) * 1000, 0)}–{round((facilityDemandMw(3.76, 1.2) - 4) * 1000, 0)} kW</td></tr>
                <tr><td>SOFC fuel input</td><td className="mono small">4.0 MW ÷ 0.58 (LHV)</td><td className="num">{r4.fuelInputMwLhv} MW</td></tr>
                <tr><td>GPU POD liquid heat</td><td className="mono small">8 × 230 kW</td><td className="num">{heat.liquidKw.toLocaleString('en-GB')} kW</td></tr>
                <tr><td>GPU POD air heat</td><td className="mono small">8 × 230 × 3% + 2 × 20 + 2 × 15 kW</td><td className="num">{heat.airKw} kW</td></tr>
                <tr><td>Dry coolers, 4 MW system</td><td className="mono small">ceil(3,680 ÷ 1,250) + 1</td><td className="num">{r4.dryCoolers}</td></tr>
              </tbody>
            </table>
          </div>
          <p className="small muted" style={{ marginTop: 12 }}>Installed IT is nameplate rack capacity; real IT load depends on the deployed hardware. Generation is rated AC output before site auxiliaries and reserve.</p>
        </div>
      </section>
      <section className="section navy">
        <div className="wrap grid g2">
          <div>
            <div className="eyebrow">Electrical</div>
            <h2>Power architecture.</h2>
            <ul className="list">
              <li>SOFC units deliver 380 V ±10% three-phase AC (power factor ≥ 0.98, THD ≤ 3%) and support grid-connected or stand-alone operation.</li>
              <li>The IT Power POD conditions generation and supplementary supply through double-conversion UPS with lithium-ion battery ride-through.</li>
              <li>GPU PODs receive dual feeders; power distribution to the racks is pre-engineered. The UPS output topology for GPU PODs (AC 400 V or DC 800 V) is selected per project.</li>
              <li>SOFC cold start takes up to 8 hours: generation is base load, and UPS/battery systems — not the fuel cells — provide ride-through.</li>
            </ul>
          </div>
          <div>
            <div className="eyebrow">Thermal</div>
            <h2>Cooling architecture.</h2>
            <ul className="list">
              <li>Direct liquid cooling to GPU racks via two CDUs per POD (2,000 kW rated each).</li>
              <li>Secondary loop 45 °C supply / 55 °C return at the rack; primary loop to external dry coolers.</li>
              <li>Residual heat (≈ 3% of GPU rack power, network racks, CDU losses) handled by {C.inRowCoolerKw} kW in-row air units.</li>
              <li>Dry coolers at {C.dryCoolerKw.toLocaleString('en-GB')} kW each, N+1, with thermal storage and UPS-backed pumps.</li>
            </ul>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="eyebrow">Redundancy statements</div>
          <h2>What we do — and do not — claim.</h2>
          <div className="grid g2" style={{ marginTop: 24 }}>
            <div className="callout"><p><b>2 MW IT Power POD.</b> Two parallel UPS modules. This configuration is not described as full-load N+1 UPS redundancy.</p></div>
            <div className="callout"><p><b>Generation.</b> Reference systems are sized at N. The configurator can model N+1 by counting one 500 kW unit per array as unavailable.</p></div>
            <div className="callout"><p><b>PUE.</b> 1.15–1.20 is a design target range. Achieved PUE depends on climate, load profile and site design.</p></div>
            <div className="callout"><p><b>Heat recovery.</b> Supplier-stated total efficiency with heat recovery (≥ 85%) depends on the heat-recovery design and site heat demand and is not an MSAI guarantee.</p></div>
          </div>
        </div>
      </section>
      <section className="section navy">
        <div className="wrap">
          <div className="eyebrow">Balance of plant and targets</div>
          <h2>Site-level values.</h2>
          <BasisLegend />
          <SpecTable specs={[...BALANCE_OF_PLANT, ...TARGETS]} />
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="eyebrow">Specification registry</div>
          <h2>Sources.</h2>
          <p className="lede">All published values are held in a single versioned registry ({REGISTRY_VERSION}) and referenced by source. Supplier documentation is held under NDA and is not published.</p>
          <div className="table-wrap" style={{ marginTop: 20 }}>
            <table>
              <thead><tr><th>ID</th><th>Document</th><th>Type</th><th>Revision</th></tr></thead>
              <tbody>
                {Object.values(SOURCES).map((s) => (
                  <tr key={s.id}><td className="mono small">{s.id}</td><td>{s.title}<span className="note">{s.note}</span></td><td className="small">{s.kind.replace(/-/g, ' ')}</td><td className="small">{s.revision} · {s.date}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <CtaBand title="Talk to engineering" text="Site studies, single-line diagrams and thermal design are prepared per project." />
    </>
  );
}
