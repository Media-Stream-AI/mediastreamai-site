import Link from 'next/link';
import { HERO_METRICS } from '@/lib/site/config';
import { calculate, facilityDemandMw, round } from '@/lib/calc/engineering';
import { PRODUCTS } from '@/lib/spec/registry';
import { CtaBand, Figure } from '@/components/site/blocks';
import { imageBackdrop, imageTone } from '@/lib/images';
import HeroLoader from '@/components/three/HeroLoader';
import SystemPreview from '@/components/site/SystemPreview';

const base = { basis: 'generation', architecture: 'hybrid', pue: 1.2, loadFactor: 0.85, sofcEfficiency: 0.58, generationRedundancy: 'N', deliveryDays: 0 } as const;
const s4 = calculate({ ...base, targetMw: 4, system: '4mw' });
const s2 = calculate({ ...base, targetMw: 2, system: '2mw' });
const lo4 = facilityDemandMw(s4.installedItMw, 1.15);
const hi4 = facilityDemandMw(s4.installedItMw, 1.2);

export default function Home() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <HeroLoader />
        <div className="hero-content wrap">
          <div className="hero-brand">MSAI MODULAR</div>
          <h1 id="hero-title">Power. <span>Compute.</span> Deploy.</h1>
          <p className="lede">The next generation of modular AI data centre infrastructure.</p>
          <div className="actions">
            <Link href="/explorer" className="btn">Explore in 3D</Link>
            <Link href="/configurator" className="btn ghost">Configure a deployment</Link>
            <Link href="/contact" className="btn ghost">Request a proposal</Link>
          </div>
          <div className="metrics" role="list" aria-label="Key figures">
            {HERO_METRICS.map((m) => (
              <div className="metric" role="listitem" key={m.label}>
                <b>{m.value}</b>
                <span>{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div>
            <div className="eyebrow">The 4 MW reference system</div>
            <h2>Generation, power and compute — engineered as one.</h2>
            <p className="lede">Each MSAI Modular system pairs on-site solid oxide fuel cell generation with a factory-built IT Power POD and two-tier liquid-cooled GPU Compute PODs.</p>
            <ul className="list" style={{ margin: '24px 0' }}>
              <li><b>2 × 2 MW SOFC Arrays</b> — 8 × 500 kW = {s4.sofcGenerationMw} MW AC nameplate generation</li>
              <li><b>4.8 MW IT Power POD</b> with five battery containers — UPS-protected distribution</li>
              <li><b>2 × GPU Compute PODs</b> — 16 × 230 kW + 4 × 20 kW = {s4.installedItMw} MW installed IT</li>
              <li>Facility demand at PUE 1.15–1.20: {lo4}–{hi4} MW, so {round((lo4 - s4.sofcGenerationMw) * 1000, 0)}–{round((hi4 - s4.sofcGenerationMw) * 1000, 0)} kW is supplied from the grid or additional generation</li>
            </ul>
            <div className="actions">
              <Link href="/modular-systems" className="btn ghost">System architecture</Link>
              <Link href="/explorer?model=system-4mw" className="btn ghost">Open in 3D</Link>
            </div>
          </div>
          <Figure src="/images/msai-modular-4mw-system" alt="MSAI Modular 4 MW system: two SOFC arrays, an IT Power POD with battery containers and two GPU Compute PODs" caption="MSAI Modular 4 MW reference system (visualisation)" />
        </div>
      </section>

      <section className="section navy">
        <div className="wrap">
          <div className="eyebrow">Products</div>
          <h2>Three building blocks.</h2>
          <div className="grid g3" style={{ marginTop: 32 }}>
            {[
              { p: PRODUCTS.sofc, img: '/images/msai-modular-2mw-sofc-array', k: 'Generation' },
              { p: PRODUCTS['power-pod-48'], img: '/images/msai-modular-4-8mw-it-power-pod', k: 'Power', href: '/products/power-pod' },
              { p: PRODUCTS['gpu-pod'], img: '/images/msai-modular-gpu-compute-pod', k: 'Compute' },
            ].map(({ p, img, k, href }) => (
              <Link className="card link studio" href={href ?? p.route} key={p.id} style={{ padding: 0, ['--studio-bg' as string]: imageTone(img) }}>
                <div className="media" style={{ background: imageBackdrop(img) }}>
                  <img src={`${img}-960.webp`} alt="" loading="lazy" decoding="async" width={960} height={640} style={{ aspectRatio: '3 / 2', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: 24 }}>
                  <span className="kicker">{k}</span>
                  <h3>{p.name.replace('MSAI Modular ', '')}</h3>
                  <p className="small" style={{ marginBottom: 0 }}>{p.summary}</p>
                  <span className="product-discover">View specifications <span aria-hidden="true">↗</span></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="eyebrow">Configurations</div>
          <h2>2 MW and 4 MW systems.</h2>
          <SystemPreview systems={[
            { id: '2mw', generation: s2.sofcGenerationMw, installedIt: s2.installedItMw, facility: `${facilityDemandMw(s2.installedItMw, 1.15)}–${facilityDemandMw(s2.installedItMw, 1.2)}`, coolers: s2.dryCoolers },
            { id: '4mw', generation: s4.sofcGenerationMw, installedIt: s4.installedItMw, facility: `${lo4}–${hi4}`, coolers: s4.dryCoolers },
          ]} />
          <div className="table-wrap" style={{ marginTop: 28 }}>
            <table>
              <thead><tr><th>Item</th><th>2 MW system</th><th>4 MW system</th></tr></thead>
              <tbody>
                <tr><td>SOFC generation (nameplate)</td><td className="num">4 × 500 kW = {s2.sofcGenerationMw} MW</td><td className="num">8 × 500 kW = {s4.sofcGenerationMw} MW</td></tr>
                <tr><td>IT Power POD</td><td>2 MW IT Power POD</td><td>4.8 MW IT Power POD + 5 battery containers</td></tr>
                <tr><td>GPU Compute PODs</td><td className="num">1</td><td className="num">2</td></tr>
                <tr><td>Installed IT capacity</td><td className="num">8 × 230 + 2 × 20 kW = {s2.installedItMw} MW</td><td className="num">16 × 230 + 4 × 20 kW = {s4.installedItMw} MW</td></tr>
                <tr><td>Facility demand at PUE 1.15–1.20</td><td className="num">{facilityDemandMw(s2.installedItMw, 1.15)}–{facilityDemandMw(s2.installedItMw, 1.2)} MW</td><td className="num">{lo4}–{hi4} MW</td></tr>
                <tr><td>Dry coolers (N+1, 1,250 kW)</td><td className="num">{s2.dryCoolers}</td><td className="num">{s4.dryCoolers}</td></tr>
              </tbody>
            </table>
          </div>
          <p className="small muted" style={{ marginTop: 12 }}>Installed IT is nameplate rack capacity. PUE 1.15–1.20 is a design target. The 2 MW Power POD uses two parallel UPS modules and is not a full-load N+1 UPS configuration.</p>
        </div>
      </section>

      <section className="section navy">
        <div className="wrap split">
          <div>
            <div className="eyebrow">Delivery</div>
            <h2>Initial delivery 120 days from order date.</h2>
            <p className="lede">Additional 8 MW every 30 days + delivery. Factory-built PODs arrive pre-integrated and tested, ready for site connection.</p>
            <ol className="timeline" style={{ marginTop: 28, padding: 0 }}>
              <li><b>DAY 0</b><br />Order and site engineering begins</li>
              <li><b>DAY 120</b><br />Initial system delivered (+ delivery)</li>
              <li><b>EVERY 30 DAYS</b><br />Additional 8 MW released (+ delivery)</li>
            </ol>
            <Link className="btn ghost" href="/deployment">Deployment process</Link>
          </div>
          <Figure src="/images/msai-modular-gpu-pods-warehouse" alt="Two-tier GPU Compute PODs in a factory build hall" caption="Two-tier GPU Compute PODs (visualisation)" />
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div>
            <div className="eyebrow">MOTHER SENTINEL</div>
            <h2>Operational intelligence, built in.</h2>
            <p className="lede">MSAI Modular systems are designed to report generation, power, cooling and environmental telemetry to MOTHER SENTINEL for monitoring and operational analytics.</p>
            <div className="actions">
              <Link className="btn ghost" href="/sentinel">See the simulated dashboard</Link>
            </div>
          </div>
          <div className="card">
            <span className="kicker">Integration scope</span>
            <ul className="list">
              <li>SOFC unit output, fuel and status</li>
              <li>UPS, battery and switchboard metering</li>
              <li>Liquid-loop temperatures, flow and CDU status</li>
              <li>Cold-aisle environment, leak detection and fire system status</li>
            </ul>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
