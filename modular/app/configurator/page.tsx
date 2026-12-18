import type { Metadata } from 'next';
import { PageHead } from '@/components/site/blocks';
import Configurator from '@/components/Configurator';

export const metadata: Metadata = {
  title: 'Campus configurator',
  description: 'Configure an MSAI Modular deployment: systems, SOFC units, GPU PODs, facility demand, supplementary supply, fuel, heat rejection and delivery programme — with a PDF summary.',
  alternates: { canonical: '/configurator' },
};

export default function Page() {
  return (
    <>
      <PageHead eyebrow="Configurator" title="Size a deployment." lede="Set a target capacity and operating assumptions. Every figure is calculated transparently from the specification registry; workings and assumptions are shown below the results." />
      <section className="section tight">
        <div className="wrap">
          <Configurator />
        </div>
      </section>
    </>
  );
}
