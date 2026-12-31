// app/page.tsx — MSAI Global corporate homepage.
//
// Server-rendered for crawlability. The job of this page is to make a visitor
// understand, in one scroll, that MSAI Global builds every layer of sovereign
// AI — infrastructure, compute, models, applications and physical intelligence
// — as one connected ecosystem, and to route them to the right division fast.
//
// Order: cinematic hero → solution navigator → five divisions → the one
// connected ecosystem → sovereignty & sustainability → MOTHER EXO flagship →
// industries → news & research → conversion.

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight, ArrowUpRight, ShieldCheck, Leaf, Lock, MapPin, Cpu, Server,
} from "lucide-react";
import Reveal from "../components/Reveal";
import {
  DIVISIONS, ACCENT, SOLUTIONS, ECOSYSTEM, INDUSTRIES, DIVISION_BY_ID,
} from "../lib/divisions";
import { CAPACITY_PHASES } from "../lib/capacity";
import { FAMILY_PARAMETERS, FAMILY_COUNT } from "../lib/mother-models";

/* Figures restate what the product pages / this repo already publish. */
const PROOF = [
  { k: FAMILY_COUNT, v: "sovereign MOTHER models" },
  { k: FAMILY_PARAMETERS, v: "parameters, owned weights" },
  ...CAPACITY_PHASES.slice(0, 2).map((p) => ({ k: p.capacity, v: `${p.phase} · ${p.when}` })),
];

export default function HomePage() {
  return (
    <div className="overflow-x-clip">
      {/* ===================== HERO ===================== */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <video
            className="h-full w-full object-cover opacity-40"
            autoPlay muted loop playsInline preload="none"
          >
            <source src="/video/datacentre-aerial.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/85 to-night" />
          <div className="grid-bg absolute inset-0 opacity-40" aria-hidden />
        </div>

        <div className="container-custom pt-36 pb-20 md:pt-44 md:pb-28">
          <div className="max-w-4xl">
            <p className="flex items-center gap-2 text-sm text-ice-muted">
              <span className="h-2 w-2 rounded-full bg-electric" /> MSAI Global · built in Britain, designed for global deployment
            </p>
            <h1 className="mt-6 font-display text-[clamp(2.6rem,7vw,5.8rem)] leading-[0.92] text-mist">
              Building the Future<br />of Intelligence.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ice-muted md:text-xl">
              Sovereign infrastructure, accelerated computing, advanced AI models, intelligent
              applications and autonomous robotics. One connected ecosystem, from the power that runs
              the racks to the humanoid the model ends up driving.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="#ecosystem" className="btn-glow px-7 py-3.5 text-base">
                Explore our technologies <ArrowRight className="h-5 w-5" />
              </Link>
              <Link href="#find" className="btn-ghost px-7 py-3.5 text-base">Find your solution</Link>
            </div>
          </div>

          {/* Proof row — restrained, not the hero's headline act. */}
          <div className="mt-16 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-hair bg-hair md:grid-cols-4">
            {PROOF.map((s) => (
              <div key={s.v} className="bg-night-800/80 px-4 py-5">
                <div className="font-display text-2xl text-mist md:text-3xl">{s.k}</div>
                <div className="mt-1 text-[11px] leading-tight text-muted">{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ SOLUTION NAVIGATOR (light) ============ */}
      <section id="find" className="bg-[#F5F6F8] text-[#0B0E16]">
        <div className="container-custom py-16 md:py-24">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl leading-tight md:text-4xl">What are you looking for?</h2>
            <p className="mt-3 text-[#51607A]">
              Tell us where you want to start. Every route leads straight to the product, platform or
              specialist that fits.
            </p>
          </div>
          <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-[#E2E6EC] bg-[#E2E6EC] sm:grid-cols-2 lg:grid-cols-4">
            {SOLUTIONS.map((s) => {
              const a = ACCENT[DIVISION_BY_ID[s.division].accent];
              return (
                <Link
                  key={s.label}
                  href={s.href}
                  target={s.external ? "_blank" : undefined}
                  rel={s.external ? "noopener noreferrer" : undefined}
                  className="group flex min-h-[120px] flex-col justify-between gap-4 bg-white p-5 transition-colors hover:bg-[#FBFCFD]"
                >
                  <span className={`h-2 w-2 rounded-full ${a.dot}`} />
                  <span className="flex items-end justify-between gap-2">
                    <span className="text-[15px] font-medium leading-snug text-[#0B0E16]">{s.label}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#9AA7B8] transition-colors group-hover:text-[#0B0E16]" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============ FIVE DIVISIONS ============ */}
      <section id="ecosystem" className="section-padding scroll-mt-20">
        <div className="container-custom">
          <Reveal className="mb-12 max-w-3xl">
            <h2 className="font-display text-4xl leading-tight md:text-5xl">
              One company. Five divisions. One stack.
            </h2>
            <p className="mt-4 text-lg text-muted">
              Use a single part of the ecosystem, or combine divisions into a complete sovereign AI
              deployment. Every division runs on the same owned foundation.
            </p>
          </Reveal>

          <div className="space-y-5">
            {DIVISIONS.map((d, i) => {
              const a = ACCENT[d.accent];
              const reverse = i % 2 === 1;
              return (
                <Reveal key={d.id}>
                  <article className="group grid overflow-hidden rounded-3xl border border-hair bg-night-800/50 lg:grid-cols-2">
                    {/* Media */}
                    <div className={`relative min-h-[240px] lg:min-h-[340px] ${reverse ? "lg:order-2" : ""} ${d.imageTone === "light" ? "bg-white" : "bg-night"}`}>
                      <Image
                        src={d.image}
                        alt={d.imageAlt}
                        fill
                        sizes="(max-width:1024px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                    {/* Copy */}
                    <div className="flex flex-col justify-center gap-5 p-8 md:p-12">
                      <div className="flex items-center gap-2.5">
                        <span className={`h-2.5 w-2.5 rounded-full ${a.dot}`} />
                        <span className={`text-sm font-medium ${a.text}`}>{d.name}</span>
                      </div>
                      <h3 className="font-display text-3xl leading-[1.05] text-mist md:text-4xl">{d.tagline}</h3>
                      <p className="max-w-xl text-[15px] leading-relaxed text-muted">{d.blurb}</p>
                      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ice-muted">
                        {d.products.slice(0, 4).map((p) => (
                          <li key={p.label} className="flex items-center gap-1.5">
                            <span className={`h-1 w-1 rounded-full ${a.dot}`} /> {p.label}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-3">
                        <Link href={d.cta.href} className={`inline-flex items-center gap-1.5 font-medium ${a.text}`}>
                          {d.cta.label} <ArrowRight className="h-4 w-4" />
                        </Link>
                        {d.platforms[0] && (
                          <a href={d.platforms[0].href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-muted hover:text-mist">
                            {d.platforms[0].label} <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============ ONE CONNECTED ECOSYSTEM (the signature flow) ============ */}
      <section className="relative border-y border-hair bg-foundation">
        <div className="grid-bg absolute inset-0 opacity-40" aria-hidden />
        <div className="container-custom relative section-padding">
          <Reveal className="mb-12 max-w-3xl">
            <h2 className="font-display text-4xl leading-tight md:text-5xl">One connected ecosystem.</h2>
            <p className="mt-4 text-lg text-ice-muted">
              Each layer feeds the next. Power becomes compute; compute trains the models; the models
              run the applications and, in the end, drive the machine.
            </p>
          </Reveal>

          <ol className="relative grid gap-y-8 md:grid-cols-4 md:gap-x-6">
            {/* connecting line */}
            <span className="pointer-events-none absolute left-0 top-[14px] hidden h-px w-full bg-gradient-to-r from-electric/50 via-iris/40 to-[color:var(--exo-gold)]/50 md:block" aria-hidden />
            {ECOSYSTEM.map((e, i) => {
              const a = e.division ? ACCENT[DIVISION_BY_ID[e.division].accent] : ACCENT.electric;
              return (
                <li key={e.step} className="relative">
                  <div className="flex items-center gap-3 md:block">
                    <span className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border border-hair bg-night-800`}>
                      <span className={`h-2.5 w-2.5 rounded-full ${a.dot}`} />
                    </span>
                    <div className="md:mt-4">
                      <p className="font-display text-lg leading-tight text-mist">{e.step}</p>
                      <p className="mt-1 text-sm text-ice-muted">{e.detail}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="mt-10 text-sm text-ice-muted">
            Take one layer, or take the whole stack.{" "}
            <Link href="/contact" className="text-cyan link-grow">Talk to our team <ArrowUpRight className="inline h-3.5 w-3.5" /></Link>
          </p>
        </div>
      </section>

      {/* ============ SOVEREIGNTY & SUSTAINABILITY (light) ============ */}
      <section className="bg-[#F5F6F8] text-[#0B0E16]">
        <div className="container-custom py-16 md:py-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl leading-tight md:text-4xl">Sovereign by design. Sustainable by engineering.</h2>
              <p className="mt-4 text-[#51607A]">
                British and European data sovereignty, customer ownership and control, private AI
                deployments and regional data residency, on infrastructure engineered for energy
                efficiency. We distinguish verified operating capability from development targets.
              </p>
              <Link href="/compliance" className="mt-7 inline-flex items-center gap-1.5 font-medium text-electric">
                How we handle sovereignty & compliance <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-px overflow-hidden rounded-2xl border border-[#E2E6EC] bg-[#E2E6EC] sm:grid-cols-2">
              {[
                { icon: Lock, k: "UK & EU sovereign", v: "Owned compute, no CLOUD Act exposure" },
                { icon: ShieldCheck, k: "Customer control", v: "Private, air-gappable deployments" },
                { icon: Leaf, k: "Energy efficient", v: "Direct liquid cooling, heat recovery" },
                { icon: MapPin, k: "Data residency", v: "Regional, by design" },
              ].map((c) => (
                <div key={c.k} className="bg-white p-6">
                  <c.icon className="h-5 w-5 text-electric" />
                  <p className="mt-3 font-display text-lg text-[#0B0E16]">{c.k}</p>
                  <p className="mt-1 text-sm text-[#51607A]">{c.v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ MOTHER EXO FLAGSHIP (dark cinematic) ============ */}
      <section className="relative isolate overflow-hidden bg-night">
        <div className="absolute inset-0 -z-10">
          <Image src="/brand/exo/exploded-wireframe.webp" alt="" fill sizes="100vw" className="object-cover opacity-30" aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-r from-night via-night/80 to-night/40" />
        </div>
        <div className="container-custom section-padding">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[color:var(--exo-gold)]" />
              <span className="text-sm font-medium text-[color:var(--exo-gold)]">MOTHER EXO · for humanity and defence</span>
            </div>
            <h2 className="mt-5 font-display text-4xl leading-[0.95] text-mist md:text-6xl">Intelligence beyond the screen.</h2>
            <p className="mt-5 text-lg text-ice-muted">
              It sees. It speaks. It walks. It flies. It drives. It learns. It dreams. MOTHER EXO is
              our vision for physical intelligence: sovereign models, accelerated compute, vision and
              reasoning in one embodied platform. Artificial superintelligence is our research
              ambition, not a claim that it has been achieved.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/exo" className="btn-glow px-7 py-3.5 text-base">Discover MOTHER EXO <ArrowRight className="h-5 w-5" /></Link>
              <a href="https://robotics.mediastreamai.com" target="_blank" rel="noopener noreferrer" className="btn-ghost px-6 py-3 text-base">
                MSAI Robotics <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ============ INDUSTRIES (light) ============ */}
      <section className="bg-[#F5F6F8] text-[#0B0E16]">
        <div className="container-custom py-16 md:py-24">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-display text-3xl leading-tight md:text-4xl">Built for the sectors that can&rsquo;t compromise.</h2>
            <p className="mt-3 text-[#51607A]">Where data residency, auditability and trust are non-negotiable.</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {INDUSTRIES.map((s) => (
              <span key={s} className="rounded-full border border-[#D7DDE6] bg-white px-4 py-2 text-sm text-[#2A3647]">{s}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ============ NEWS & RESEARCH teaser ============ */}
      <section className="section-padding">
        <div className="container-custom">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl leading-tight md:text-4xl">News &amp; research.</h2>
              <p className="mt-3 text-muted">Announcements, model releases, infrastructure milestones and engineering notes.</p>
            </div>
            <Link href="/blog" className="inline-flex items-center gap-1.5 font-medium text-cyan link-grow">
              Read the latest <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ============ CONVERSION ============ */}
      <section className="section-padding pt-0">
        <div className="container-custom">
          <Reveal>
            <div className="bg-foundation relative overflow-hidden rounded-3xl border border-hair px-6 py-16 text-center md:py-24">
              <div className="grid-bg absolute inset-0 opacity-50" aria-hidden />
              <div className="relative mx-auto max-w-3xl">
                <h2 className="font-display text-4xl leading-[0.95] text-mist md:text-6xl">Let&rsquo;s build what comes next.</h2>
                <p className="mx-auto mt-5 max-w-xl text-lg text-ice-muted">
                  Start on our compute, deploy the MOTHER models on your estate, create with IntuiSTUDIO,
                  or partner with us on physical AI. Every layer is ours, so every layer is negotiable.
                </p>
                <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link href="/contact" className="btn-glow px-7 py-3.5 text-base">Speak to our team <ArrowRight className="h-5 w-5" /></Link>
                  <Link href="/pricing" className="btn-ghost px-7 py-3.5 text-base">Explore current offers</Link>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted">
                  <a href="https://cloud.mediastreamai.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-mist"><Cpu className="h-4 w-4" /> Start using MSAI</a>
                  <Link href="/contact" className="inline-flex items-center gap-1 hover:text-mist"><Server className="h-4 w-4" /> Become a technology partner</Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
