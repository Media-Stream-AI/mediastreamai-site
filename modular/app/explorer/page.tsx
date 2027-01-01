import type { Metadata } from 'next';
import { PageHead, CtaBand } from '@/components/site/blocks';
import { DesignNote, TwinLegend } from '@/components/site/P11Design';
import P11Explorer, { type P11Model, MODEL_LABELS } from '@/components/three/P11Explorer';
export const metadata: Metadata = { title: 'P11 digital twin explorer', description: 'Explore the MSAI Modular P11 digital twin: the 2 MW and 4 MW IT systems, GPU, Cooling, Power and SOFC PODs, with the assembly sequence.', alternates: { canonical: '/explorer' } };
export default async function Page({ searchParams }: { searchParams: Promise<{ model?: string }> }) {
  const {model}=await searchParams;
  const selected=(model && model in MODEL_LABELS ? model : 'system-2mw') as P11Model;
  return <><PageHead eyebrow="P11 digital twin" title="Explore the modular system." lede="Turn, step through and identify the P11 equipment, item by item. Colour follows system."/><section className="section tight"><div className="wrap"><P11Explorer initialModel={selected}/><TwinLegend/><DesignNote/></div></section><CtaBand/></>;
}
