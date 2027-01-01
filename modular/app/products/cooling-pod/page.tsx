import type { Metadata } from 'next';
import { P11ProductPage } from '@/components/site/P11Design';
export const metadata: Metadata = { title: 'P11 Cooling POD', description: 'MSAI Modular P11 Cooling POD: two 2.2 MW CDUs, five room air units and external dry-cooler heat rejection for each 2 MW cell.', alternates: { canonical: '/products/cooling-pod' } };
export default function Page() { return <P11ProductPage product="cooling" />; }
