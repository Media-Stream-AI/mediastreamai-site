import Link from 'next/link';
import { BASIS_LABEL, STATUS_LABEL, SOURCES, type SpecValue, type Component } from '@/lib/spec/registry';
import { imageBackdrop, imageTone } from '@/lib/images';

export function PageHead({ eyebrow, title, lede, crumbs, children }: { eyebrow: string; title: React.ReactNode; lede?: React.ReactNode; crumbs?: { href: string; label: string }[]; children?: React.ReactNode }) {
  return (
    <section className="page-head">
      <div className="wrap">
        {crumbs && (
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            {crumbs.map((c) => (
              <span key={c.href}> / <Link href={c.href}>{c.label}</Link></span>
            ))}
          </nav>
        )}
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        {lede && <p className="lede">{lede}</p>}
        {children}
      </div>
    </section>
  );
}

export function SpecTable({ specs, caption }: { specs: SpecValue[]; caption?: string }) {
  return (
    <div className="table-wrap">
      <table>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr><th>Parameter</th><th>Value</th><th>Basis</th><th>Source</th></tr>
        </thead>
        <tbody>
          {specs.map((s) => (
            <tr key={s.id}>
              <td>{s.label}</td>
              <td>
                {s.display}
                {s.note && <span className="note">{s.note}</span>}
              </td>
              <td>
                <span className={`badge ${s.basis}`}>{BASIS_LABEL[s.basis]}</span>
                {s.status === 'supplier-to-confirm' && <span className={`badge supplier-to-confirm`} style={{ marginTop: 4 }}>{STATUS_LABEL[s.status]}</span>}
              </td>
              <td className="small muted" title={SOURCES[s.source].title}>{s.source}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const REP: Record<Component['representation'], string> = {
  'model-geometry': '3D model',
  'interior-rebuild': 'Interior rebuild',
  conceptual: 'Conceptual',
  'not-shown': '—',
};

export function ComponentTable({ components }: { components: Component[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Component</th><th>Qty</th><th>Description</th><th>In 3D</th></tr>
        </thead>
        <tbody>
          {components.map((c) => (
            <tr key={c.id + c.name}>
              <td>{c.name}</td>
              <td className="num">{c.qty}</td>
              <td className="small">{c.description}{c.status === 'supplier-to-confirm' && <span className="note">Supplier to confirm</span>}</td>
              <td><span className="badge">{REP[c.representation]}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CtaBand({ title = 'Plan your deployment', text = 'Share your site, power and capacity requirements. We respond with an engineering-led proposal.' }: { title?: string; text?: string }) {
  return (
    <section className="cta-band">
      <div className="wrap">
        <div>
          <h2>{title}</h2>
          <p className="muted" style={{ margin: '8px 0 0' }}>{text}</p>
        </div>
        <div className="actions" style={{ marginTop: 0 }}>
          <Link href="/contact" className="btn">Request a proposal</Link>
          <Link href="/configurator" className="btn ghost">Open configurator</Link>
        </div>
      </div>
    </section>
  );
}

export function BasisLegend() {
  return (
    <p className="small muted" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
      <span className="badge nameplate">Nameplate</span> supplier rated value
      <span className="badge design">Design</span> supplier design value
      <span className="badge target">Target</span> design objective, not guaranteed
      <span className="badge calculated">Calculated</span> derived by the calculation library
      <span className="badge commercial">Commercial</span> programme terms
    </p>
  );
}

export function Figure({ src, alt, caption, sizes = '(max-width: 900px) 100vw, 50vw', priority, parallax }: { src: string; alt: string; caption?: string; sizes?: string; priority?: boolean; parallax?: boolean }) {
  // src is the base path without width suffix; derivatives exist at -960 and full width.
  const full = FULL[src] ?? 1536;
  return (
    <figure className={imageTone(src) ? 'figure studio' : 'figure'} style={{ margin: 0, ['--studio-bg' as string]: imageTone(src) }}>
      <div className="media" style={{ background: imageBackdrop(src) }}>
        <img {...(parallax ? { 'data-parallax': '0.06', className: 'parallax' } : {})} src={`${src}-${full}.webp`} srcSet={`${src}-960.webp 960w, ${src}-${full}.webp ${full}w`} sizes={sizes} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" width={full} height={Math.round(full * (RATIO[src] ?? 2 / 3))} />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

const FULL: Record<string, number> = {
  '/images/msai-modular-4mw-system': 1600,
  '/images/msai-modular-gpu-pods-warehouse': 1570,
};

const RATIO: Record<string, number> = {
  '/images/msai-modular-4mw-system': 0.5,
  '/images/msai-modular-gpu-pods-warehouse': 612 / 960,
};
