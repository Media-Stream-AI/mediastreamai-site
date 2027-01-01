import type { Metadata } from 'next';
import { P11ProductPage } from '@/components/site/P11Design';
export const metadata: Metadata = { title: 'P11 Power POD', description: 'MSAI Modular P11 independent A/B power trains: MV switchgear, transformer, modular UPS, low-voltage distribution and battery for each path.', alternates: { canonical: '/products/power-pod' } };
export default function Page() { return <P11ProductPage product="power" />; }
