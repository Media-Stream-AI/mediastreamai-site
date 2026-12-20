import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead, CtaBand } from '@/components/site/blocks';
import { P05Comparison } from '@/components/site/P05Design';
export const metadata: Metadata = { title: 'P05 modular systems', description: 'MSAI Modular P05 2 MW and 4 MW IT load candidate systems, with on-site SOFC generation, protected power and liquid-cooled compute.', alternates: { canonical: '/modular-systems' } };
export default function Page() {
  return <><PageHead eyebrow="Modular systems / P05" title="Power and compute, in repeatable blocks." lede="A coordinated design for 2 MW or 4 MW of IT load, with separate generation, power, battery, cooling and compute modules." /><P05Comparison /><section className="section navy"><div className="wrap split"><div><h2>Designed as a system.</h2><p>Generation connects through coordinated source interfaces and protected power trains. Direct liquid cooling rejects rack heat through the dedicated cooling plant. Independent support structures and site interfaces are developed for each installation.</p></div><div className="actions"><Link className="btn" href="/configurator">Size a campus</Link><Link className="btn ghost" href="/engineering">Engineering basis</Link></div></div></section><CtaBand /></>;
}
