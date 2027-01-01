import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead, CtaBand } from '@/components/site/blocks';
import { P11Comparison, P11ConfigTable, P11Inputs, P11Pricing } from '@/components/site/P11Design';
export const metadata: Metadata = { title: 'P11 modular systems', description: 'MSAI Modular P11 2 MW and 4 MW IT systems: GPU, Cooling and A/B Power PODs with optional SOFC generation. From £3.63m ex VAT.', alternates: { canonical: '/modular-systems' } };
export default function Page() {
  return <>
    <PageHead eyebrow="Modular systems / P11" title="Power and compute, in repeatable cells." lede="A coordinated design for 2 MW or 4 MW of IT load. Each 2 MW cell has its own GPU POD, Cooling POD and independent A/B Power POD, with optional SOFC generation." />
    <P11Comparison />
    <section className="section navy"><div className="wrap"><div className="eyebrow">Table 2</div><h2>POD equipment and configuration.</h2><P11ConfigTable /></div></section>
    <section className="section"><div className="wrap"><div className="eyebrow">Inputs</div><h2>Power, fuel and cooling.</h2><P11Inputs /></div></section>
    <section className="section navy"><div className="wrap"><div className="eyebrow">Commercials</div><h2>Pricing.</h2><P11Pricing /></div></section>
    <section className="section"><div className="wrap split"><div><h2>Designed as a system.</h2><p>Power trains A and B sit at opposite ends of the cell and stay independent to the rack terminals. Direct liquid cooling carries rack heat to the Cooling POD and out to external dry coolers. Optional SOFC generation connects through its own collection on each path.</p></div><div className="actions"><Link className="btn" href="/configurator">Size a deployment</Link><Link className="btn ghost" href="/engineering">Engineering basis</Link></div></div></section>
    <CtaBand />
  </>;
}
