import type { Metadata } from 'next';
import { PageHead, CtaBand } from '@/components/site/blocks';
import EnergyCalculator from '@/components/EnergyCalculator';

export const metadata: Metadata = {
  title: 'Sustainability',
  description: 'MSAI Modular energy efficiency: high-efficiency SOFC generation, liquid cooling and heat-recovery potential — with an energy calculator using your own factors and a stated calculation boundary.',
  alternates: { canonical: '/sustainability' },
};

export default function Page() {
  return (
    <>
      <PageHead eyebrow="Sustainability" title="Efficiency you can verify." lede="We publish the inputs, not slogans. MSAI Modular is engineered for efficient generation and cooling; the impact for your site depends on your fuel, grid and heat-use factors." />
      <section className="section">
        <div className="wrap grid g3">
          <div className="card"><span className="kicker">Generation</span><h3>≥ 58% electrical efficiency</h3><p className="small">SOFC nameplate efficiency (LHV, natural gas, rated conditions). Electrochemical conversion without combustion. Natural-gas operation produces CO₂.</p></div>
          <div className="card"><span className="kicker">Cooling</span><h3>Liquid-first thermal design</h3><p className="small">Direct liquid cooling to GPU racks with warm-water loops and dry coolers, supporting the 1.15–1.20 PUE design target.</p></div>
          <div className="card"><span className="kicker">Fuel pathway</span><h3>Hydrogen-capable</h3><p className="small">The SOFC units are specified for natural gas, reformed gas and high-purity hydrogen (≥ 99.97%), subject to fuel availability and site engineering.</p></div>
        </div>
      </section>
      <section className="section navy">
        <div className="wrap">
          <div className="eyebrow">Energy calculator</div>
          <h2>Compare on a defined boundary.</h2>
          <p className="lede" style={{ marginBottom: 28 }}>Enter your own tariffs and emission factors. The calculator states exactly what is and is not included.</p>
          <EnergyCalculator />
        </div>
      </section>
      <section className="section">
        <div className="wrap prose">
          <h2>Our approach to claims</h2>
          <ul>
            <li>We do not describe SOFC generation on natural gas as zero-carbon.</li>
            <li>Comparative carbon, cost or combined heat and power figures are published only with a defined calculation boundary and stated factors.</li>
            <li>Heat-recovery potential depends on the site heat-recovery design and on genuine heat demand; useful heat is reported separately and not netted off emissions.</li>
            <li>Design targets such as PUE are labelled as targets, not measured performance.</li>
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
