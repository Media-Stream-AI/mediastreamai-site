import type { Metadata } from 'next';
import ExplorerLoader from '@/components/three/ExplorerLoader';

export const metadata: Metadata = {
  title: '3D Explorer',
  description: 'Interactive 3D explorer for MSAI Modular systems: SOFC arrays, IT Power PODs and GPU Compute PODs, with cut-away interiors, component isolation and energy-flow layers.',
  alternates: { canonical: '/explorer' },
};

export default function Page() {
  return (
    <>
      <h1 className="sr-only">MSAI Modular 3D Explorer</h1>
      <ExplorerLoader />
    </>
  );
}
