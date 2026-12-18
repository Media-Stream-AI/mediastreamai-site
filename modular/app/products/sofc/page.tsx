import type { Metadata } from 'next';
import ProductPage from '@/components/site/ProductPage';

export const metadata: Metadata = {
  title: '2 MW SOFC Array',
  description: 'MSAI Modular 2 MW solid oxide fuel cell array: four 500 kW units, ≥ 58% electrical efficiency (LHV, nameplate), 380 V three-phase output, natural gas or hydrogen.',
  alternates: { canonical: '/products/sofc' },
};

export default function Page() {
  return (
    <ProductPage
      ids={['sofc']}
      model="sofc"
      variants={[{ id: 'sofc', label: 'SOFC Array', explorer: '/explorer?model=sofc' }]}
      poster="/images/msai-modular-2mw-sofc-array-1536.webp"
      eyebrow="Generation"
      title="2 MW SOFC Array"
      lede="Four 500 kW solid oxide fuel cell units on a two-tier steel structure — continuous on-site generation for AI compute."
      datasheets={[{ id: 'sofc', label: 'SOFC datasheet' }]}
      intro={
        <>
          <h2>Electrochemical generation, without combustion</h2>
          <p>Solid oxide fuel cells convert the chemical energy of natural gas, reformed gas or high-purity hydrogen directly into electricity at around 750 °C. Each array combines four 500 kW units — two per tier — with fuel processing, power conversion, control and safety systems.</p>
          <p>SOFC is base-load generation: a cold start to full power takes up to eight hours, so arrays run continuously and are paired with the IT Power POD&apos;s UPS and battery systems for ride-through. Natural-gas operation produces CO₂; the sustainability page sets out how to compare options on a defined boundary.</p>
        </>
      }
    />
  );
}
