import type { Metadata } from 'next';
import { PageHead, CtaBand } from '@/components/site/blocks';
import { DesignNote } from '@/components/site/P05Design';
import P05Explorer, { type P05Model } from '@/components/three/P05Explorer';
export const metadata: Metadata = { title: 'P05 3D Explorer', description: 'Explore the MSAI Modular P05 candidate 2 MW and 4 MW IT layouts and individual PODs.', alternates: { canonical: '/explorer' } };
export default async function Page({ searchParams }: { searchParams: Promise<{ model?: string }> }) {
  const {model}=await searchParams;
  const accepted=['system-2mw','system-4mw','gpu','power','sofc'];
  const selected=(model && accepted.includes(model) ? model : 'system-2mw') as P05Model;
  return <><PageHead eyebrow="P05 3D Explorer" title="Explore the modular system." lede="Inspect the current candidate equipment geometry and compare the two IT-load configurations."/><section className="section tight"><div className="wrap"><P05Explorer initialModel={selected}/><DesignNote/></div></section><CtaBand/></>;
}
