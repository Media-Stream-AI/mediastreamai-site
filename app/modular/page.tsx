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
    'MSAI Modular builds sovereign AI data centres from factory-built PODs: GPU PODs with direct liquid cooling, solid-oxide fuel-cell power, and a digital twin of every site. Watch a GPU POD assemble, stage by stage.',
  alternates: { canonical: '/modular' },
};

const PRODUCTS = [
  { icon: Boxes, name: 'Modular AI data centres', detail: '2 MW and 4 MW IT blocks, factory-built and shipped to site.' },
  { icon: Snowflake, name: 'GPU PODs', detail: 'High-density, direct liquid-cooled racks with coolant distribution units.' },
  { icon: Zap, name: 'Power PODs · SOFC', detail: 'Solid-oxide fuel-cell energy, island-mode capable, with battery and UPS.' },
  { icon: Factory, name: 'Digital twins', detail: 'Every POD and site modelled and tag-addressable before it ships.' },
];

// Design-data figures, drawn from the P11 twin. Not a construction release.
const FACTS = [
  { k: '6 MW', v: 'IT at the Glasgow P05-S02 design' },
  { k: '2 MW', v: 'per block · three blocks' },
  { k: '12', v: 'assembly stages per POD' },
  { k: '1,105', v: 'tagged components in the twin' },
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
              power and direct liquid cooling, shipped to site and assembled in weeks, not years. Below is a real
              P11 GPU POD from our Glasgow design, built up stage by stage. Drag to look around; scrub or jump to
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
                  <Link href="/colocation" className="btn-ghost px-6 py-3 text-sm">Colocation & capacity <ArrowUpRight className="h-4 w-4" /></Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
