import type { Metadata } from 'next';
import ProductPage from '@/components/site/ProductPage';

export const metadata: Metadata = {
  title: 'GPU Compute POD',
  description: 'MSAI Modular two-tier GPU Compute POD: eight 230 kW liquid-cooled GPU rack positions plus two 20 kW network racks — 1.88 MW installed IT per POD.',
  alternates: { canonical: '/products/gpu-pod' },
};

export default function Page() {
  return (
    <ProductPage
      ids={['gpu-pod']}
      model="gpu"
      variants={[{ id: 'gpu', label: 'GPU POD', explorer: '/explorer?model=gpu' }]}
      poster="/images/msai-modular-gpu-compute-pod-1536.webp"
      eyebrow="Compute"
      title="GPU Compute POD"
      lede="Up to 230 kW per rack, liquid-cooled — 8 × 230 kW + 2 × 20 kW = 1.88 MW of installed IT in two stacked containers."
      datasheets={[{ id: 'gpu-pod', label: 'GPU POD datasheet' }]}
      intro={
        <>
          <h2>Built for rack-scale accelerated compute</h2>
          <p>The lower tier houses the compute aisle: eight GPU rack positions rated up to 230 kW, two network and management racks, coolant distribution units and in-row air cooling for residual heat. The upper tier carries primary liquid-cooling headers, power feeders and services distribution, keeping the compute floor clear.</p>
          <p>GPU racks are liquid-cooled to the rack; around 3% of rack power (PSU losses), network racks and CDU losses are handled by in-row air cooling. Liquid heat is rejected through external dry coolers arranged N+1. GPU servers and racks are customer-supplied; positions, power and cooling are pre-engineered.</p>
        </>
      }
    />
  );
}
