import Link from 'next/link';
import { HERO_METRICS } from '@/lib/site/config';
import { calculate, facilityDemandMw, round } from '@/lib/calc/engineering';
import { PRODUCTS } from '@/lib/spec/registry';
import { CtaBand, Figure } from '@/components/site/blocks';
import { imageBackdrop, toneStyle } from '@/lib/images';
import FlyThrough from '@/components/three/FlyThrough';
import SystemPreview from '@/components/site/SystemPreview';

const base = { basis: 'generation', architecture: 'hybrid', pue: 1.2, loadFactor: 0.85, sofcEfficiency: 0.58, generationRedundancy: 'N', deliveryDays: 0 } as const;
const s4 = calculate({ ...base, targetMw: 4, system: '4mw' });
const s2 = calculate({ ...base, targetMw: 2, system: '2mw' });
const lo4 = facilityDemandMw(s4.installedItMw, 1.15);
const hi4 = facilityDemandMw(s4.installedItMw, 1.2);

const HERO_IMG = '/images/msai-modular-gpu-compute-pod';

const TICKER = [
  `8 × 500 kW SOFC = ${s4.sofcGenerationMw} MW nameplate`,
  `16 × 230 kW + 4 × 20 kW = ${s4.installedItMw} MW installed IT`,
  'Up to 230 kW per GPU rack',
  'Two-tier liquid-cooled GPU Compute PODs',
  'Target PUE 1.15–1.20 (design target)',
  'Initial delivery 120 days from order date',
  'Additional 8 MW every 30 days + delivery',
  'MOTHER SENTINEL telemetry built in',
];

const STATEMENT = 'Generation, power and compute, factory built as one system and ready for site connection.';

const STORY = [
  {
    k: 'Generation',
    title: PRODUCTS.sofc.name.replace('MSAI Modular ', ''),
    body: PRODUCTS.sofc.summary,
    facts: [`8 × 500 kW = ${s4.sofcGenerationMw} MW AC nameplate (4 MW system)`, '≥ 58% electrical efficiency (LHV, nameplate)'],
    href: PRODUCTS.sofc.route,
    img: '/images/msai-modular-2mw-sofc-array',
    alt: 'MSAI Modular 2 MW SOFC Array (visualisation)',
  },
  {
    k: 'Power',
    title: PRODUCTS['power-pod-48'].name.replace('MSAI Modular ', ''),
    body: PRODUCTS['power-pod-48'].summary,
    facts: ['4.8 MW IT Power POD with five battery containers', 'UPS-protected distribution to the compute halls'],
    href: '/products/power-pod',
    img: '/images/msai-modular-4-8mw-it-power-pod',
    alt: 'MSAI Modular 4.8 MW IT Power POD (visualisation)',
  },
  {
    k: 'Compute',
    title: PRODUCTS['gpu-pod'].name.replace('MSAI Modular ', ''),
    body: PRODUCTS['gpu-pod'].summary,
    facts: ['Up to 230 kW per GPU rack', `16 × 230 kW + 4 × 20 kW = ${s4.installedItMw} MW installed IT (4 MW system)`],
    href: PRODUCTS['gpu-pod'].route,
    img: '/images/msai-modular-gpu-compute-pod',
    alt: 'MSAI Modular GPU Compute POD (visualisation)',
  },
];

export default function Home() {
  return (
    <>
      <section className="hero studio-hero" aria-labelledby="hero-title" style={toneStyle(HERO_IMG)}>
        <div className="wrap hero-grid">
          <div className="hero-content">
            <div className="hero-brand">MSAI MODULAR</div>
            <h1 id="hero-title" className="kinetic" data-split aria-label="Power. Compute. Deploy.">
              <span className="w" aria-hidden="true"><span>Power.</span></span>
              <span className="w outline" aria-hidden="true"><span>Compute.</span></span>
              <span className="w accent" aria-hidden="true"><span>Deploy.</span></span>
            </h1>
            <p className="lede" data-reveal>The next generation of modular AI data centre infrastructure.</p>
            <div className="actions" data-reveal>
              <Link href="/explorer" className="btn">Explore in 3D</Link>
              <Link href="/configurator" className="btn ghost">Configure a deployment</Link>
            </div>
          </div>
          <div className="hero-visual" data-reveal>
            <img src={`${HERO_IMG}-1536.webp`} srcSet={`${HERO_IMG}-960.webp 960w, ${HERO_IMG}-1536.webp 1536w`} sizes="(max-width: 900px) 100vw, 60vw" alt="MSAI Modular two-tier liquid-cooled GPU Compute POD (visualisation)" width={1536} height={1024} fetchPriority="high" decoding="async" />
          </div>
        </div>
        <div className="wrap">
          <div className="metrics" role="list" aria-label="Key figures" data-reveal-stagger>
            {HERO_METRICS.map((m) => (
              <div className="metric" role="listitem" key={m.label}>
                <b {...(/^\d+ [a-z]+$/i.test(m.value) ? { 'data-count': '' } : {})}>{m.value}</b>
                <span>{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="ticker" aria-label="Key specifications">
        <div className="ticker-track">
          {[0, 1].map((n) => (
            <ul key={n} aria-hidden={n === 1 ? 'true' : undefined}>
              {TICKER.map((t) => <li key={t}>{t}</li>)}
            </ul>
          ))}
        </div>
      </div>

      <section className="statement" data-scrub aria-label="Summary">
        <div className="statement-pin">
          <p className="wrap statement-text">
            {STATEMENT.split(' ').map((w, i, all) => (
              <span key={i} style={{ ['--i' as string]: i, ['--n' as string]: all.length }}>{w} </span>
            ))}
          </p>
        </div>
      </section>

      <section className="story" data-scrub data-steps={STORY.length} data-step="0" aria-labelledby="story-title">
        <div className="story-pin">
          <div className="wrap story-grid">
            <div className="story-copy">
              <div className="eyebrow">Three building blocks</div>
              <h2 id="story-title" className="sr-only">Three building blocks</h2>
              <div className="story-rail" aria-hidden="true"><i /></div>
              {STORY.map((st, i) => (
                <article className="story-step" data-i={i} key={st.k}>
                  <span className="story-num">0{i + 1}<small> / 0{STORY.length}</small></span>
                  <span className="kicker">{st.k}</span>
                  <h3>{st.title}</h3>
                  <p>{st.body}</p>
                  <ul className="story-facts">{st.facts.map((f) => <li key={f}>{f}</li>)}</ul>
                  <Link className="btn ghost sm" href={st.href}>View {st.k.toLowerCase()} product</Link>
                </article>
              ))}
            </div>
            <div className="story-media">
              <FlyThrough />
              {STORY.map((st, i) => (
                <div className="story-img studio" data-i={i} key={st.k} style={{ background: imageBackdrop(st.img) }}>
                  <img src={`${st.img}-960.webp`} alt={st.alt} loading="lazy" decoding="async" width={960} height={640} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div data-reveal>
            <div className="eyebrow">The 4 MW reference system</div>
            <h2>Generation, power and compute — engineered as one.</h2>
            <p className="lede">Each MSAI Modular system pairs on-site solid oxide fuel cell generation with a factory-built IT Power POD and two-tier liquid-cooled GPU Compute PODs.</p>
            <div className="actions">
              <Link href="/modular-systems" className="btn ghost">System architecture</Link>
              <Link href="/explorer?model=system-4mw" className="btn ghost">Open in 3D</Link>
            </div>
          </div>
          <dl className="spec-stack" data-reveal-stagger>
            <div className="spotlight" data-spotlight><dt>Generation</dt><dd>2 × 2 MW SOFC Arrays</dd><p>8 × 500 kW = {s4.sofcGenerationMw} MW AC nameplate generation</p></div>
            <div className="spotlight" data-spotlight><dt>Power</dt><dd>4.8 MW IT Power POD</dd><p>Five battery containers, UPS-protected distribution</p></div>
            <div className="spotlight" data-spotlight><dt>Compute</dt><dd>2 × GPU Compute PODs</dd><p>16 × 230 kW + 4 × 20 kW = {s4.installedItMw} MW installed IT</p></div>
            <div className="spotlight" data-spotlight><dt>Supplementary supply</dt><dd>{round((lo4 - s4.sofcGenerationMw) * 1000, 0)}–{round((hi4 - s4.sofcGenerationMw) * 1000, 0)} kW</dd><p>Facility demand at PUE 1.15–1.20 is {lo4}–{hi4} MW; the balance comes from the grid or additional generation</p></div>
          </dl>
        </div>
      </section>

      <section className="section tone" style={toneStyle('/images/msai-modular-4mw-system')}>
        <div className="wrap" data-reveal>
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

      <section className="section tone" style={toneStyle('/images/msai-modular-gpu-pods-warehouse')}>
        <div className="wrap split">
          <div data-reveal>
            <div className="eyebrow">Delivery</div>
            <h2>Initial delivery 120 days from order date.</h2>
            <p className="lede">Additional 8 MW every 30 days + delivery. Factory-built PODs arrive pre-integrated and tested, ready for site connection.</p>
            <ol className="timeline" data-reveal-stagger style={{ marginTop: 28, padding: 0 }}>
              <li><b>DAY 0</b><br />Order and site engineering begins</li>
              <li><b>DAY 120</b><br />Initial system delivered (+ delivery)</li>
              <li><b>EVERY 30 DAYS</b><br />Additional 8 MW released (+ delivery)</li>
            </ol>
            <Link className="btn ghost" href="/deployment">Deployment process</Link>
          </div>
          <Figure parallax src="/images/msai-modular-gpu-pods-warehouse" alt="Two-tier GPU Compute PODs in a factory build hall" caption="Two-tier GPU Compute PODs (visualisation)" />
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div data-reveal>
            <div className="eyebrow">MOTHER SENTINEL</div>
            <h2>Operational intelligence, built in.</h2>
            <p className="lede">MSAI Modular systems are designed to report generation, power, cooling and environmental telemetry to MOTHER SENTINEL for monitoring and operational analytics.</p>
            <div className="actions">
              <Link className="btn ghost" href="/sentinel">See the simulated dashboard</Link>
            </div>
          </div>
          <div className="card spotlight" data-spotlight data-reveal>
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
