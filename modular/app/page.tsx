import Link from 'next/link';
import { P05, P05_ASSETS, P05_PRODUCTS, P05_SYSTEMS } from '@/lib/spec/p05';
import { CtaBand, Figure } from '@/components/site/blocks';
import { P05Comparison } from '@/components/site/P05Design';
import { toneStyle } from '@/lib/images';

export default function Home() {
  const hero = P05_ASSETS.gpu;
  const metrics = [
    {value: '2 MW / 4 MW', label: 'IT load design capacity'},
    {value: P05.gpuRackKw+' kW', label:'Compute rack design capacity'},
    {value: P05_SYSTEMS.map(s=>s.sofcMw).join(' / ')+' MW', label:'SOFC nameplate generation'},
    {value: P05.pueTarget.toFixed(2), label:'PUE design target'},
  ];
  return <>
    <section className="hero studio-hero" aria-labelledby="hero-title" style={toneStyle(hero)}>
      <div className="wrap hero-grid">
        <div className="hero-content">
          <div className="hero-brand">MSAI MODULAR · P05</div>
          <h1 id="hero-title" className="kinetic" data-split aria-label="Power. Compute. Deploy.">
            <span className="w" aria-hidden="true"><span>Power.</span></span>
            <span className="w outline" aria-hidden="true"><span>Compute.</span></span>
            <span className="w accent" aria-hidden="true"><span>Deploy.</span></span>
          </h1>
          <p className="lede">Modular AI infrastructure engineered around true IT load capacity, protected power and liquid-cooled compute.</p>
          <div className="actions"><Link href="/modular-systems" className="btn">Explore the systems</Link><Link href="/configurator" className="btn ghost">Configure a deployment</Link></div>
        </div>
        <div className="hero-visual">
          <img src={hero+'-1536.webp'} srcSet={hero+'-960.webp 960w, '+hero+'-1536.webp 1536w'} sizes="(max-width: 900px) 100vw, 60vw" alt="MSAI Modular P05 2 MW IT GPU POD, with lower rack deck and upper technical deck" width={1536} height={893} fetchPriority="high" decoding="async" />
        </div>
      </div>
      <div className="wrap"><div className="metrics" role="list" aria-label="P05 design figures">{metrics.map(m=><div className="metric" role="listitem" key={m.label}><b>{m.value}</b><span>{m.label}</span></div>)}</div></div>
    </section>
    <P05Comparison />
    <section className="section navy">
      <div className="wrap">
        <div className="eyebrow">Three building blocks</div><h2>Generation. Power. Compute.</h2>
        <div className="grid g3" style={{ marginTop: 24 }}>
          {(['sofc','power','gpu'] as const).map(key=>{
            const p=P05_PRODUCTS[key];
            return <article className="card" key={key}><Figure src={p.asset} alt={'MSAI Modular P05 '+p.title} /><div className="kicker" style={{ marginTop: 20 }}>{p.eyebrow}</div><h3>{p.title}</h3><p>{p.summary}</p><Link className="btn ghost sm" href={'/products/'+(key==='gpu'?'gpu-pod':key==='power'?'power-pod':'sofc')}>View design</Link></article>;
          })}
        </div>
      </div>
    </section>
    <section className="section"><div className="wrap split"><div><div className="eyebrow">MOTHER SENTINEL</div><h2>Operational intelligence.</h2><p className="lede">Generation, protected power, cooling and environmental telemetry are planned for integration with MOTHER SENTINEL.</p><Link className="btn ghost" href="/sentinel">Explore integration</Link></div><div className="card"><h3>Designed for coordinated operation</h3><ul className="list"><li>SOFC and source status</li><li>UPS and battery metering</li><li>Liquid-loop and CDU telemetry</li><li>Rack environment and safety monitoring</li></ul></div></div></section>
    <CtaBand />
  </>;
}
