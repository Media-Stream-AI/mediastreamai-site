import type { Metadata } from 'next';
import { P05ProductPage } from '@/components/site/P05Design';
export const metadata: Metadata = { title: 'P05 SOFC Generation Array', description: 'MSAI Modular P05 candidate solid oxide fuel cell generation for the 2 MW and 4 MW IT systems.', alternates: { canonical: '/products/sofc' } };
export default function Page() { return <P05ProductPage product="sofc" />; }
