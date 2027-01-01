import type { Metadata } from 'next';
import { PageHead, CtaBand } from '@/components/site/blocks';
import { DesignNote } from '@/components/site/P11Design';
import P11Configurator from '@/components/P11Configurator';
export const metadata: Metadata = { title: 'P11 IT capacity configurator', description: 'Configure repeatable MSAI Modular P11 IT-load blocks and export a capacity summary.', alternates: { canonical: '/configurator' } };
export default function Page(){return <><PageHead eyebrow="P11 Configurator" title="Size your IT deployment." lede="Select the number of 2 MW IT blocks. Calculations use the current P11 design basis. Published prices cover the 2 MW and 4 MW systems."/><section className="section tight"><div className="wrap"><P11Configurator/><DesignNote/></div></section><CtaBand/></>;}
