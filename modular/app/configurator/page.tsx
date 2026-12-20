import type { Metadata } from 'next';
import { PageHead, CtaBand } from '@/components/site/blocks';
import { DesignNote } from '@/components/site/P05Design';
import P05Configurator from '@/components/P05Configurator';
export const metadata: Metadata = { title: 'P05 IT capacity configurator', description: 'Configure repeatable MSAI Modular P05 IT-load blocks and export a candidate capacity summary.', alternates: { canonical: '/configurator' } };
export default function Page(){return <><PageHead eyebrow="P05 Configurator" title="Size your IT deployment." lede="Select the number of 2 MW IT blocks. Calculations use the current P05 candidate design basis."/><section className="section tight"><div className="wrap"><P05Configurator/><DesignNote/></div></section><CtaBand/></>;}
