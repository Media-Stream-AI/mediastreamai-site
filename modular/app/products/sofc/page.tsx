import type { Metadata } from 'next';
import { P11ProductPage } from '@/components/site/P11Design';
export const metadata: Metadata = { title: 'P11 SOFC Generation POD', description: 'MSAI Modular P11 optional solid oxide fuel cell generation: 1 MW enclosures of two 500 kW trains on natural gas.', alternates: { canonical: '/products/sofc' } };
export default function Page() { return <P11ProductPage product="sofc" />; }
