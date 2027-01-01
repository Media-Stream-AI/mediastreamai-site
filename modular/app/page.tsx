import Link from 'next/link';
import { P11, P11_ASSETS, P11_PRODUCTS, P11_PRODUCT_ORDER, P11_SYSTEMS } from '@/lib/spec/p11';
import { CtaBand, Figure } from '@/components/site/blocks';
import { P11Comparison, P11ConfigTable, P11Pricing, TwinLegend } from '@/components/site/P11Design';
import { toneStyle } from '@/lib/images';

export default function Home() {
  const hero = P11_ASSETS.system2;
  const metrics = [
    {value: '2 MW / 4 MW', label: 'IT load per system'},
    {value: `${P11.gpuRacks} × ${P11.gpuRackKw} kW`, label: 'GPU positions per 2 MW cell'},
    {value: 'A + B', label: 'Independent protected power paths'},
    {value: P11_SYSTEMS[0].price ?? '', label: 'Complete 2 MW system, ex VAT'},
  ];
  return <>
    <section className="hero studio-hero" aria-labelledby="hero-title" style={toneStyle(hero)}>
      <div className="wrap hero-grid">
        <div className="hero-content">
          <div className="hero-brand">MSAI MODULAR · P11</div>
          <h1 id="hero-title" className="kinetic" data-split aria-label="Power. Compute. Deploy.">
            <span className="w" aria-hidden="true"><span>Power.</span></span>
            <span className="w outline" aria-hidden="true"><span>Compute.</span></span>
            <span className="w accent" aria-hidden="true"><span>Deploy.</span></span>
          </h1>
          <p className="lede">The next generation of modular AI data centre infrastructure. Factory-built GPU, Cooling and Power PODs in repeatable 2 MW cells, with optional on-site SOFC generation.</p>
          <div className="actions"><Link href="/modular-systems" className="btn">Explore the systems</Link><Link href="/explorer" className="btn ghost">Open the digital twin</Link></div>
        </div>
        <div className="hero-visual">
          <img src={P11_ASSETS.photoHall+'-1536.webp'} srcSet={P11_ASSETS.photoHall+'-960.webp 960w, '+P11_ASSETS.photoHall+'-1536.webp 1536w'} sizes="(max-width: 900px) 100vw, 60vw" alt="MSAI Modular GPU POD with its upper cooling gallery, installed in a hall (product visualisation)" width={1536} height={864} fetchPriority="high" decoding="async" style={{ borderRadius: 12 }} />
        </div>
      </div>
      <div className="wrap"><div className="metrics" role="list" aria-label="P11 design figures">{metrics.map(m=><div className="metric" role="listitem" key={m.label}><b>{m.value}</b><span>{m.label}</span></div>)}</div></div>
    </section>
    <P11Comparison />
    <section className="section navy">
      <div className="wrap">
        <div className="eyebrow">Four building blocks</div><h2>Compute. Power. Cooling. Generation.</h2>
        <div className="grid g2" style={{ marginTop: 24 }}>
          {P11_PRODUCT_ORDER.map(key=>{
            const p=P11_PRODUCTS[key];
            return <article className="card" key={key}><Figure src={p.asset} alt={'MSAI Modular P11 '+p.title+', digital twin view'} /><div className="kicker" style={{ marginTop: 20 }}>{p.eyebrow}</div><h3>{p.title}</h3><p>{p.summary}</p><Link className="btn ghost sm" href={p.href}>View design</Link></article>;
          })}
        </div>
      </div>
    </section>
    <section className="section">
      <div className="wrap">
        <div className="eyebrow">POD equipment and configuration</div>
        <h2>What ships in each system.</h2>
        <P11ConfigTable />
      </div>
    </section>
    <section className="section tone" style={toneStyle(P11_ASSETS.twin)}>
      <div className="wrap split">
        <div>
          <div className="eyebrow">Digital twin</div>
          <h2>Every item tagged before it ships.</h2>
          <p className="lede">The P11 twin models the 2 MW cell, fuel cell enclosure and heat rejection plant item by item, with a twelve-step assembly sequence. Colour follows system, so power paths, coolant loops and fuel are readable at a glance.</p>
          <TwinLegend />
          <div className="actions"><Link className="btn ghost" href="/explorer">Open the 3D explorer</Link><Link className="btn ghost" href="/sentinel">MOTHER SENTINEL</Link></div>
        </div>
        <Figure src={P11_ASSETS.twin} alt="MSAI Modular P11 digital twin: one 2 MW cell, a fuel cell enclosure and the heat rejection plant" caption="Design data. No live telemetry." />
      </div>
    </section>
    <section className="section navy">
      <div className="wrap">
        <div className="eyebrow">Commercials</div>
        <h2>Complete systems, one price.</h2>
        <p className="lede">Initial delivery 120 days from order date. Additional 8 MW every 30 days + Delivery.</p>
        <div style={{ marginTop: 24 }}><P11Pricing /></div>
      </div>
    </section>
    <section className="section"><div className="wrap split"><div><div className="eyebrow">MOTHER SENTINEL</div><h2>Operational intelligence.</h2><p className="lede">Generation, protected power, cooling and environmental telemetry are planned for read-only integration with MOTHER SENTINEL, on the same tags as the digital twin.</p><Link className="btn ghost" href="/sentinel">Explore integration</Link></div><div className="card"><h3>Designed for coordinated operation</h3><ul className="list"><li>SOFC and source status</li><li>UPS, battery and A/B path metering</li><li>CDU, coolant and room air telemetry</li><li>Leak, fire and gas detection status</li></ul></div></div></section>
    <CtaBand />
  </>;
}
