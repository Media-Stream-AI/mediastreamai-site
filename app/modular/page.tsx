// app/modular/page.tsx — MSAI Modular division landing.
// Centrepiece: an animated 3D build-up of a real P11 GPU POD.

import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Boxes, Snowflake, Zap, Factory } from 'lucide-react';
import Reveal from '../../components/Reveal';
import PodAssemblyLazy from '../../components/site/PodAssemblyLazy';

export const metadata: Metadata = {
  title: 'MSAI Modular — sovereign AI data centres, built as PODs',
  description:
    'MSAI Modular P11: 2 MW and 4 MW AI data centre systems from factory-built GPU, Cooling and A/B Power PODs, with SOFC generation included. From £3.63m ex VAT. Watch the digital twin assemble, stage by stage.',
  alternates: { canonical: '/modular' },
};

const PRODUCTS = [
  { icon: Boxes, name: 'GPU POD', detail: '2 MW compute enclosure: eight 245 kW GPU positions and two network positions.' },
  { icon: Zap, name: 'Power POD', detail: 'Independent A/B protected power: MV switchgear, transformer, modular UPS and battery per path.' },
  { icon: Snowflake, name: 'Cooling POD', detail: 'Direct liquid cooling with two CDUs per 2 MW cell, room air units and external heat rejection.' },
  { icon: Factory, name: 'SOFC Generation', detail: 'On-site solid oxide fuel cell power, included: 4 × 500 kW per 2 MW cell.' },
];

// P11 design-basis figures, matching modular.mediastreamai.com (modular/lib/spec/p11.ts). Not a construction release.
const FACTS = [
  { k: '2 / 4 MW', v: 'IT per system, in repeatable 2 MW cells' },
  { k: '8 × 245 kW', v: 'GPU positions per 2 MW cell' },
  { k: 'A + B', v: 'independent protected power paths' },
  { k: '£3.63m', v: 'complete 2 MW system, ex VAT' },
];

// Table 2: POD equipment and configuration (public).
const CONFIG: [string, string, string][] = [
  ['GPU POD', '1 × 2 MW compute enclosure, 8 GPU positions and 2 network positions', '2 × 2 MW enclosures, 16 GPU positions and 4 network positions'],
  ['Power POD', 'Independent A/B protected power, UPS, transformers, switchgear, batteries and distribution', 'Two independent 2 MW power systems with A/B protection'],
  ['Cooling POD / Plant', 'Liquid cooling with 2 CDUs, supporting air cooling and external heat rejection', '4 CDUs and doubled thermal capacity'],
  ['SOFC Generation', '4 × 500 kW', '8 × 500 kW'],
  ['Controls & Safety', 'Local monitoring, safety interfaces, detection and protection provisions', 'Replicated across both independent 2 MW cells'],
];

export default function ModularPage() {
  return (
    <div className="overflow-x-clip">
      {/* Hero */}
      <section className="section-padding pt-28 md:pt-32">
        <div className="container-custom">
          <Reveal className="mb-8 max-w-3xl">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-electric" />
              <span className="text-sm font-medium text-electric">MSAI Modular</span>
            </div>
            <h1 className="mt-5 font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[0.95] text-mist">
              Data centres you can watch being built.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              MSAI Modular builds sovereign AI capacity from factory-made PODs: GPU halls, solid-oxide fuel-cell
              power and direct liquid cooling, shipped to site and assembled in weeks, not years. Below is the P11
              2 MW cell from our digital twin, built up stage by stage. Drag to look around; scrub or jump to
              any stage.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="https://modular.mediastreamai.com"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glow px-6 py-3 text-sm"
              >
                Launch modular.mediastreamai.com <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </Reveal>

          {/* The animated POD */}
          <Reveal>
            <PodAssemblyLazy />
          </Reveal>

          {/* Facts row */}
          <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-hair bg-hair md:grid-cols-4">
            {FACTS.map((f) => (
              <div key={f.v} className="bg-night-800/80 px-4 py-5">
                <div className="font-display text-2xl text-mist md:text-3xl">{f.k}</div>
                <div className="mt-1 text-[11px] leading-tight text-muted">{f.v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it's built — stage narrative (light) */}
      <section className="bg-[#F5F6F8] text-[#0B0E16]">
        <div className="container-custom py-16 md:py-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl leading-tight md:text-4xl">How a POD comes together.</h2>
              <p className="mt-4 text-[#51607A]">
                Every POD is engineered as a sequence: structure first, then compute, then the systems that keep it
                cool, powered and controlled. Modelling the full build before fabrication is how we de-risk a site and
                move fast once steel is on the ground.
              </p>
              <p className="mt-4 text-[#51607A]">
                The model opposite is design data from the P11 revision. It is not released for construction, and it
                carries no live telemetry; every value is labelled as design intent until real tags are mapped.
              </p>
            </div>
            <ol className="grid gap-3 sm:grid-cols-2">
              {[
                'Structural frame and floor',
                'GPU rack modules',
                'Coolant distribution units',
                'Upper gallery decks',
                'Cooling pipework and manifolds',
                'Gallery decks and cable trays',
                'Power train A — MV, transformer, UPS',
                'Power train B — MV, transformer, UPS',
                'Fuel-cell enclosures and gas',
                'Zone cooling plant and chillers',
                'Wet service modules and batteries',
                'Secondary headers and interconnect',
              ].map((label, i) => (
                <li key={label} className="flex items-start gap-3 rounded-xl border border-[#E2E6EC] bg-white p-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B0E16] text-[11px] font-semibold text-white">{i + 1}</span>
                  <span className="text-sm leading-snug text-[#2A3647]">{label}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="section-padding">
        <div className="container-custom">
          <h2 className="mb-10 font-display text-3xl leading-tight text-mist md:text-4xl">What we build.</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PRODUCTS.map((p) => (
              <div key={p.name} className="card-night p-6">
                <p.icon className="h-6 w-6 text-electric" />
                <h3 className="mt-4 font-display text-lg text-mist">{p.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* P11 configurations and commercials */}
      <section className="section-padding pt-0">
        <div className="container-custom">
          <h2 className="mb-6 font-display text-3xl leading-tight text-mist md:text-4xl">2 MW and 4 MW systems.</h2>
          <div className="overflow-x-auto rounded-2xl border border-hair">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-night-800/80 text-mist">
                <tr><th className="px-4 py-3 font-semibold">POD</th><th className="px-4 py-3 font-semibold">2 MW</th><th className="px-4 py-3 font-semibold">4 MW</th></tr>
              </thead>
              <tbody className="text-muted">
                {CONFIG.map(([pod, a, b]) => (
                  <tr key={pod} className="border-t border-hair"><td className="px-4 py-3 font-medium text-mist">{pod}</td><td className="px-4 py-3">{a}</td><td className="px-4 py-3">{b}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              ['£3.63m', '2 MW IT system', '2 MW SOFC', '£156k', '£1.82m'],
              ['£6.91m', '4 MW IT system', '4 MW SOFC', '£299k', '£1.73m'],
            ].map(([price, label, sofc, delivery, perMw]) => (
              <div key={label} className="card-night p-6">
                <div className="text-xs font-medium uppercase tracking-widest text-electric">{label}</div>
                <div className="mt-2 font-display text-4xl text-mist">{price}</div>
                <div className="mt-1 text-sm text-muted">System price, excluding VAT, including {sofc} generation</div>
                <dl className="mt-4 grid gap-2 border-t border-hair pt-4 text-sm">
                  <div className="flex justify-between gap-4"><dt className="text-muted">Estimated delivery</dt><dd className="text-mist">{delivery}, in addition</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-muted">Lead time</dt><dd className="text-mist">120 days from order</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-muted">Equivalent rate</dt><dd className="text-mist">{perMw} per MW of IT</dd></div>
                </dl>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            System prices include SOFC generation and exclude VAT, delivery and active IT equipment. They are subject to contract, site survey and final specification.
            The per MW rate is an equivalent for comparison only: orders are priced per complete 2 MW or 4 MW system.
            Estimated delivery is to a UK mainland site and is indicative until packed dimensions, route and Incoterms are confirmed; it excludes duty, VAT, unloading and installation.
            Initial delivery 120 days from order date. Additional 8 MW every 30 days + Delivery.
          </p>
        </div>
      </section>

      {/* MSAI Scotland + colocation */}
      <section className="section-padding pt-0">
        <div className="container-custom">
          <div className="bg-foundation relative overflow-hidden rounded-3xl border border-hair p-8 md:p-12">
            <div className="grid gap-8 md:grid-cols-[auto_1fr] md:items-center">
              <Image src="/brand/msai-scotland-white.png" alt="MSAI Scotland" width={240} height={80} className="h-12 w-auto" />
              <div>
                <h2 className="font-display text-2xl leading-tight text-mist md:text-3xl">A sovereign campus in Scotland.</h2>
                <p className="mt-3 max-w-2xl text-ice-muted">
                  Our Glasgow design sites these PODs on a real plot: GPU halls, power and SOFC bays, batteries and
                  cooling, all fitted to the ground. Colocation and build-to-suit capacity is available.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/contact" className="btn-glow px-6 py-3 text-sm">Talk to our team <ArrowRight className="h-4 w-4" /></Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
