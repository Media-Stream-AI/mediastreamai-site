import type { Metadata } from 'next';
import { PageHead, CtaBand } from '@/components/site/blocks';
import SentinelDemo from '@/components/SentinelDemo';
import { SITE } from '@/lib/site/config';

export const metadata: Metadata = {
  title: 'MOTHER SENTINEL integration',
  description: 'MSAI Modular systems report generation, power, cooling and environmental telemetry to MOTHER SENTINEL. Explore a simulated operations dashboard.',
  alternates: { canonical: '/sentinel' },
};

export default function Page() {
  return (
    <>
      <PageHead eyebrow="MOTHER SENTINEL" title="Every system, observed." lede="MSAI Modular is designed to integrate with MOTHER SENTINEL for monitoring, alarm management and operational analytics across generation, power, cooling and compute.">
        <div className="actions">
          <a className="btn" href={SITE.sentinelUrl} rel="noopener">Visit MOTHER SENTINEL</a>
        </div>
      </PageHead>
      <section className="section">
        <div className="wrap">
          <div className="eyebrow">Demonstration</div>
          <h2>Simulated operations view.</h2>
          <p className="lede" style={{ marginBottom: 24 }}>The dashboard below is generated in your browser around 4 MW reference-system design points. It is not connected to any live facility, network or monitoring system.</p>
          <SentinelDemo />
        </div>
      </section>
      <section className="section navy">
        <div className="wrap grid g3">
          <div className="card"><span className="kicker">Generation</span><h3>SOFC arrays</h3><p className="small">Unit output, operating mode, fuel flow and pressure, stack temperature and protection status.</p></div>
          <div className="card"><span className="kicker">Power</span><h3>IT Power POD</h3><p className="small">Switchboard metering, UPS state, battery state of charge and temperature, fire-cell status.</p></div>
          <div className="card"><span className="kicker">Compute</span><h3>GPU PODs and cooling</h3><p className="small">Rack power, CDU flow and temperatures, cold-aisle environment, leak detection, dry-cooler status.</p></div>
        </div>
        <div className="wrap">
          <p className="small muted" style={{ marginTop: 24 }}>Integration interfaces, data models and security architecture are agreed per project and are not published.</p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
