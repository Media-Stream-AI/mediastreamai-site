import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead, CtaBand } from '@/components/site/blocks';
import { SITE } from '@/lib/site/config';

export const metadata: Metadata = {
  title: 'About',
  description: 'MSAI Modular is the modular AI data centre infrastructure brand of Media Stream AI Limited, a UK sovereign AI, infrastructure, media and robotics company.',
  alternates: { canonical: '/about' },
};

export default function Page() {
  return (
    <>
      <PageHead eyebrow="About" title="MSAI Modular." lede="Modular AI data centre infrastructure from Media Stream AI Limited." />
      <section className="section">
        <div className="wrap prose">
          <p>MSAI Modular is the infrastructure brand of {SITE.legalName}, a UK company working across sovereign AI, compute infrastructure, media and robotics. MSAI Modular packages power generation, protected distribution and liquid-cooled compute into factory-built systems that can be deployed quickly and scaled predictably.</p>
          <h2>Why modular</h2>
          <ul>
            <li><b>Speed</b> — factory build and test in parallel with site works, with the planned manufacturing and delivery programme agreed against formal release.</li>
            <li><b>Predictability</b> — a repeatable P11 2 MW cell design around IT-load capacity, subject to site-specific validation.</li>
            <li><b>Power independence</b> — on-site SOFC generation reduces dependence on constrained grid connections.</li>
            <li><b>Sovereignty</b> — infrastructure that customers own and operate, supporting UK and European deployment.</li>
          </ul>
          <h2>Part of Media Stream AI</h2>
          <p>MSAI Modular works alongside the wider Media Stream AI group, including MOTHER SENTINEL for operational intelligence.</p>
          <p><a href={SITE.groupUrl}>Visit mediastreamai.com</a> · <Link href="/contact">Request a proposal</Link></p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
