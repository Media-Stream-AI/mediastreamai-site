import type { Metadata } from 'next';
import { P05ProductPage } from '@/components/site/P05Design';
export const metadata: Metadata = { title: 'P05 IT Power POD', description: 'MSAI Modular P05 independent protected power trains and battery enclosures for AI compute.', alternates: { canonical: '/products/power-pod' } };
export default function Page() { return <P05ProductPage product="power" />; }
