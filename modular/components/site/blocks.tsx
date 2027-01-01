import Link from 'next/link';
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

export function Figure({ src, alt, caption, sizes = '(max-width: 900px) 100vw, 50vw', priority, parallax }: { src: string; alt: string; caption?: string; sizes?: string; priority?: boolean; parallax?: boolean }) {
  // src is the base path without width suffix; derivatives exist at -960 and full width.
  const full = FULL[src] ?? 1536;
  return (
    <figure className={imageTone(src) ? 'figure studio' : 'figure'} style={{ margin: 0, ['--studio-bg' as string]: imageTone(src) }}>
      <div className="media" style={{ background: imageBackdrop(src) }}>
        <img {...(parallax ? { 'data-parallax': '0.06', className: 'parallax' } : {})} src={`${src}-${full}.webp`} srcSet={`${src}-960.webp 960w, ${src}-${full}.webp ${full}w`} sizes={sizes} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" width={full} height={Math.round(full * (RATIO[src] ?? DEFAULT_RATIO))} />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

const FULL: Record<string, number> = {};

const RATIO: Record<string, number> = {
  '/images/msai-modular-p11-photo-gpu': 2 / 3,
  '/images/msai-modular-p11-photo-power': 2 / 3,
  '/images/msai-modular-p11-photo-sofc': 2 / 3,
  '/images/msai-modular-p11-diagram-power': 0.3567,
  '/images/msai-modular-p11-diagram-cooling': 0.3371,
  '/images/msai-modular-p11-diagram-sofc': 0.2978,
};
const DEFAULT_RATIO = 0.5625; // P11 twin renders are 16:9
