import type { Metadata } from 'next';
import { P11ProductPage } from '@/components/site/P11Design';
export const metadata: Metadata = { title: 'P11 GPU POD', description: 'MSAI Modular P11 2 MW liquid-cooled GPU POD: eight 245 kW GPU positions, two network positions and an open upper technical gallery.', alternates: { canonical: '/products/gpu-pod' } };
export default function Page() { return <P11ProductPage product="gpu" />; }
