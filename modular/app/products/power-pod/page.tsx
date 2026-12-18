import type { Metadata } from 'next';
import ProductPage from '@/components/site/ProductPage';

export const metadata: Metadata = {
  title: 'IT Power POD — 2 MW and 4.8 MW',
  description: 'MSAI Modular IT Power PODs: factory-built MV/LV power, UPS and lithium-ion battery systems. 2 MW POD for the 2 MW system; 4.8 MW POD with five battery containers for the 4 MW system.',
  alternates: { canonical: '/products/power-pod' },
};

export default function Page() {
  return (
    <ProductPage
      ids={['power-pod-48', 'power-pod-2']}
      model="pod"
      variants={[
        { id: 'power-48', label: '4.8 MW', explorer: '/explorer?model=power-48' },
        { id: 'power-2', label: '2 MW', explorer: '/explorer?model=power-2' },
      ]}
      poster="/images/msai-modular-4-8mw-it-power-pod-1536.webp"
      eyebrow="Power"
      title="IT Power POD"
      lede="Protected power for AI compute in a factory-built enclosure — 4.8 MW for the 4 MW system, 2 MW for the 2 MW system."
      datasheets={[
        { id: 'power-pod-48', label: '4.8 MW datasheet' },
        { id: 'power-pod-2', label: '2 MW datasheet' },
      ]}
      intro={
        <>
          <h2>Two PODs, one role</h2>
          <p>The IT Power POD takes generation from the SOFC arrays and supplementary supply, and delivers conditioned, UPS-protected power to the GPU Compute PODs.</p>
          <p>The <b>4.8 MW IT Power POD</b> integrates four modular UPS units, combiner cabinets, two integrated power modules and precision cooling, with twenty lithium battery units housed in five adjacent battery containers. The <b>2 MW IT Power POD</b> combines a medium-voltage ring main unit, cast-resin transformer, low-voltage switchboard, two parallel double-conversion UPS modules and lithium-ion battery cabinets, with separate MV and LV fire cells.</p>
          <p>Redundancy is stated as designed: the 2 MW POD&apos;s two parallel UPS modules are not described as full-load N+1. Project-specific ratings are confirmed in the supplier design for each site.</p>
        </>
      }
    />
  );
}
