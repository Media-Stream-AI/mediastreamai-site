import type { Metadata } from 'next';
import { P05ProductPage } from '@/components/site/P05Design';
export const metadata: Metadata = { title: 'P05 GPU Compute POD', description: 'MSAI Modular P05 2 MW IT two-tier liquid-cooled GPU Compute POD candidate design.', alternates: { canonical: '/products/gpu-pod' } };
export default function Page() { return <P05ProductPage product="gpu" />; }
