import Link from 'next/link';
import { PRODUCTS, type ProductId } from '@/lib/spec/registry';
import { PageHead, SpecTable, ComponentTable, CtaBand, BasisLegend } from './blocks';
import ProductViewerLoader from '../three/ProductViewerLoader';
import type { InteriorVariant } from '@/lib/three/interiors';
import type { ModelId } from '@/lib/three/models';

export default function ProductPage({ ids, model, variants, poster, eyebrow, title, lede, intro, datasheets }: {
  ids: ProductId[];
  model: ModelId;
  variants: { id: InteriorVariant; label: string; explorer: string }[];
  poster: string;
  eyebrow: string;
  title: string;
  lede: string;
  intro: React.ReactNode;
  datasheets: { id: string; label: string }[];
}) {
  const products = ids.map((i) => PRODUCTS[i]);
  return (
    <>
      <PageHead eyebrow={eyebrow} title={title} lede={lede} crumbs={[{ href: '/modular-systems', label: 'Products' }]}>
        <div className="actions">
          <Link href="/contact" className="btn">Request a proposal</Link>
          {datasheets.map((d) => (
            <a key={d.id} href={`/api/datasheets/${d.id}`} className="btn ghost" target="_blank" rel="noopener">{d.label} (PDF)</a>
          ))}
        </div>
      </PageHead>
      <section className="section tight">
        <div className="wrap">
          <ProductViewerLoader model={model} variants={variants} poster={poster} posterAlt={title} />
          <p className="small muted" style={{ marginTop: 10 }}>Exterior from the supplied 3D model. Cut-away and X-ray reveal an indicative interior rebuilt from supplier layouts; see the component table for what each element represents.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap prose" style={{ maxWidth: 900 }}>{intro}</div>
      </section>
      {products.map((p) => (
        <section className="section" key={p.id} id={p.id}>
          <div className="wrap">
            <div className="eyebrow">{p.shortName}</div>
            <h2>{p.name.replace('MSAI Modular ', '')}</h2>
            <p className="lede">{p.summary}</p>
            <h3 style={{ marginTop: 36 }}>Specification</h3>
            <BasisLegend />
            <SpecTable specs={p.specs} caption={`${p.name} specification`} />
            <h3 style={{ marginTop: 40 }}>Components</h3>
            <ComponentTable components={p.components} />
            {p.notes.length > 0 && (
              <div className="callout">
                {p.notes.map((n) => <p key={n} className="small">{n}</p>)}
              </div>
            )}
          </div>
        </section>
      ))}
      <CtaBand />
    </>
  );
}
