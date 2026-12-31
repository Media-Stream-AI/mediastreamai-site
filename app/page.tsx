// app/page.tsx — MSAI Global homepage.
//
// Structure: a full-screen film landing, then one full-bleed strip per division,
// each rebuilt to echo that division's real website and linking straight to it.
// Live, animated or video content throughout — no static screenshot sections.
//
// Strips (top to bottom): Modular · Cloud & Compute · MOTHER AI · IntuiSTUDIO ·
// MSAI Robotics (MOTHER EXO-1) · MOTHER Sentinel.

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import Reveal from '../components/Reveal';
import PodAssemblyLazy from '../components/site/PodAssemblyLazy';
import SentinelWall from '../components/site/SentinelWall';

const SITES = {
  modular: 'https://modular.mediastreamai.com',
  cloud: 'https://cloud.mediastreamai.com',
  motherai: 'https://www.motherai.uk',
  intuitv: 'https://studio.intuitv.app',
  robotics: 'https://robotics.mediastreamai.com',
  sentinel: 'https://sentinel.motherai.uk',
};

export default function HomePage() {
  return (
    <div className="overflow-x-clip">
      {/* ===================== FULL-SCREEN FILM LANDING ===================== */}
      <section className="relative isolate flex h-[100svh] min-h-[600px] items-center overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <video
            className="h-full w-full object-cover"
            autoPlay muted loop playsInline preload="metadata"
            poster="/video/p11-flythrough.poster.webp"
          >
            <source src="/video/p11-flythrough.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/55 to-night" />
        </div>

        <div className="container-custom pb-20 pt-24">
          <div className="max-w-4xl">
            <p className="flex items-center gap-2 text-sm text-ice-muted">
              <span className="h-2 w-2 rounded-full bg-electric" /> Built in Britain, designed for global deployment
            </p>
            <h1 className="mt-6 font-display text-[clamp(2.8rem,8vw,6.5rem)] leading-[0.9] text-mist">
              Building the Future<br />of Intelligence.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ice-muted md:text-xl">
              One connected ecosystem of sovereign infrastructure, compute, models, creative tools and
              physical AI. Everything below is a live window into one of our platforms.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="#modular" className="btn-glow px-7 py-3.5 text-base">Explore the ecosystem <ArrowRight className="h-5 w-5" /></Link>
              <Link href="/contact" className="btn-ghost px-7 py-3.5 text-base">Contact sales</Link>
            </div>
          </div>
        </div>

        <a href="#modular" aria-label="Scroll to divisions" className="absolute inset-x-0 bottom-6 mx-auto flex w-max flex-col items-center gap-1 text-ice-muted">
          <span className="text-[11px] uppercase tracking-[0.2em]">Scroll</span>
          <ChevronDown className="h-5 w-5 animate-bounce" />
        </a>
      </section>

      {/* ===================== MSAI MODULAR ===================== */}
      <section id="modular" className="relative scroll-mt-16 border-t border-hair bg-night">
        <div className="container-custom py-16 md:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <Reveal>
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-electric" />
                <span className="text-sm font-medium text-electric">MSAI Modular</span>
              </div>
              <h2 className="mt-4 font-display text-4xl leading-[0.95] text-mist md:text-5xl">Data centres you can watch being built.</h2>
              <p className="mt-5 max-w-xl text-lg text-ice-muted">
                Factory-made GPU PODs: GPU halls, solid-oxide fuel-cell power and direct liquid cooling,
                shipped to site and assembled in weeks. Drag the model, scrub the build, jump to any stage.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href={SITES.modular} target="_blank" rel="noopener noreferrer" className="btn-glow px-6 py-3 text-sm">
                  Enter MSAI Modular <ArrowUpRight className="h-4 w-4" />
                </a>
                <Link href="/modular" className="inline-flex items-center gap-1.5 text-sm font-medium text-electric">
                  The POD, stage by stage <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>
            <Reveal>
              <div className="h-[420px] overflow-hidden rounded-3xl border border-hair md:h-[520px]">
                <PodAssemblyLazy />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===================== MSAI CLOUD & COMPUTE ===================== */}
      <section className="relative isolate flex min-h-[85vh] items-center overflow-hidden border-t border-hair">
        <div className="absolute inset-0 -z-10">
          <video className="h-full w-full object-cover opacity-50" autoPlay muted loop playsInline preload="none" poster="/video/datacentre-aerial.poster.webp">
            <source src="/video/datacentre-aerial.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-[#030806]/85 via-[#030806]/75 to-[#030806]" />
        </div>
        <div className="container-custom py-20">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3 py-1 text-xs font-medium text-lime-300">
              Sovereign British · UK residency · Rolling out 2026
            </span>
            <h2 className="mt-6 font-display text-[clamp(2.4rem,5.5vw,4.5rem)] leading-[0.95] text-white">
              The Sovereign<br /><span className="text-lime-400">British AI Cloud.</span>
            </h2>
            <p className="mt-5 max-w-2xl text-lg text-white/70">
              A British sovereign alternative to Google Business and Microsoft 365: business email,
              storage, GPU compute, MOTHER AI, Business Growth and AUTM agentic automation, connected
              through one UK-operated cloud.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['Business email', 'Sovereign storage', 'GPU compute', 'MOTHER AI', 'MOTHER Code', 'Business Growth', 'AUTM.ai'].map((c) => (
                <span key={c} className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm text-white/85 backdrop-blur">{c}</span>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href={SITES.cloud} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-lime-400 px-6 py-3 text-sm font-semibold text-[#06240a] transition-transform hover:scale-[1.02]">
                Enter the cloud <ArrowUpRight className="h-4 w-4" />
              </a>
              <span className="text-sm text-white/55">H200 · B200 · B300 · Manchester + Dundee</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================== MOTHER AI ===================== */}
      <section className="relative flex min-h-[85vh] items-center overflow-hidden border-t border-hair bg-[#040D18]">
        <div className="grid-bg absolute inset-0 opacity-30" aria-hidden />
        <div className="container-custom relative py-20">
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
            <Reveal>
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-400" />
                <span className="text-sm font-medium text-teal-300">MOTHER AI</span>
              </div>
              <h2 className="mt-4 font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[0.95] text-white">
                European sovereign<br />AI research &amp; ecosystem.
              </h2>
              <p className="mt-5 max-w-xl text-lg text-white/65">
                MOTHER is Media Stream AI&rsquo;s sovereign AI research ecosystem: a family of owned-weight
                foundation models, governance and responsible AI systems, trained and hosted in Britain.
              </p>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-teal-200/80">
                {['Foundation models', 'Deep research', 'RAG & reasoning', 'Governance'].map((x) => (
                  <li key={x} className="flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-teal-400" /> {x}</li>
                ))}
              </ul>
              <a href={SITES.motherai} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full border border-teal-400/40 bg-teal-400/10 px-6 py-3 text-sm font-semibold text-teal-200 transition-colors hover:bg-teal-400/20">
                Enter motherai.uk <ArrowUpRight className="h-4 w-4" />
              </a>
            </Reveal>
            <Reveal>
              <div className="relative aspect-[3/2] overflow-hidden rounded-3xl border border-teal-400/15">
                <Image src="/brand/divisions/motherai-og.png" alt="MOTHER AI" fill sizes="(max-width:1024px) 100vw, 45vw" className="object-cover" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===================== INTUISTUDIO ===================== */}
      <section className="relative isolate flex min-h-[85vh] items-center overflow-hidden border-t border-hair bg-black">
        <div className="absolute inset-0 -z-10">
          <Image src="/hero-intuitv.jpg" alt="" fill sizes="100vw" className="object-cover opacity-45" aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/40" />
        </div>
        <div className="container-custom py-20">
          <Reveal className="max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-magenta" />
              <span className="text-sm font-medium text-magenta">IntuiSTUDIO</span>
            </div>
            <h2 className="mt-4 font-display text-[clamp(2.4rem,5.5vw,4.5rem)] leading-[0.95] text-white">
              Intelligence beyond the screen.
            </h2>
            <p className="mt-5 max-w-xl text-lg text-white/70">
              Creative technology and intelligent television: IntuiTV and the IntuiSTUDIO toolset turn
              the MOTHER models into living video, personalised viewing and interactive media.
            </p>
            <a href={SITES.intuitv} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-transform hover:scale-[1.02]">
              Enter IntuiSTUDIO <ArrowUpRight className="h-4 w-4" />
            </a>
          </Reveal>
        </div>
      </section>

      {/* ===================== MSAI ROBOTICS · MOTHER EXO-1 (light) ===================== */}
      <section className="relative border-t border-hair bg-[#eef1f4] text-[#0B0E16]">
        <div className="container-custom py-16 md:py-24">
          <div className="mb-10 flex flex-wrap justify-between gap-2 text-[11px] uppercase tracking-[0.2em] text-[#8a93a0]">
            <span>British sovereign AI</span><span className="hidden sm:inline">Humanity &amp; Resilience</span><span>MSAI Robotics</span>
          </div>
          <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            <Reveal>
              <h2 className="font-display text-[clamp(3rem,9vw,7rem)] leading-[0.85] text-[#0B0E16]">MOTHER<br />EXO-1</h2>
              <p className="mt-6 text-xl text-[#51607A]">A British sovereign humanoid for Humanity &amp; Resilience.</p>
              <p className="mt-4 max-w-xl font-medium text-[#0B0E16]">
                MOTHER DeepVision model powering MOTHER Resilience and OverWatch systems for Security &amp; Resilience.
              </p>
              <dl className="mt-8 grid max-w-xl grid-cols-2 gap-x-8 gap-y-4 border-t border-[#d4dae2] pt-6 sm:grid-cols-3">
                {[['Height', '1750 mm'], ['Shoulder', '497 mm'], ['Hip', '324 mm'], ['Degrees of freedom', '73'], ['Joints', 'Spherical / multi-axis'], ['Schematic', 'mother_exo_v5']].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[10px] uppercase tracking-[0.14em] text-[#8a93a0]">{k}</dt>
                    <dd className="mt-0.5 font-mono text-sm text-[#0B0E16]">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={SITES.robotics} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md bg-teal-400 px-6 py-3 text-sm font-semibold text-[#05231f] transition-transform hover:scale-[1.02]">
                  Enter the platform <ArrowUpRight className="h-4 w-4" />
                </a>
                <a href={`${SITES.robotics}/brain`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md border border-[#cdd4dd] px-6 py-3 text-sm font-medium text-[#0B0E16] hover:bg-white">
                  See inside her brain <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </Reveal>
            <Reveal>
              <div className="relative mx-auto h-[420px] w-full max-w-[320px] md:h-[560px]">
                <Image src="/brand/exo/exo-wireframe-front.webp" alt="MOTHER EXO-1 v.5 x-ray wireframe, front view" fill sizes="(max-width:1024px) 60vw, 30vw" className="object-contain" priority={false} />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===================== MOTHER SENTINEL ===================== */}
      <section className="relative border-t border-hair bg-[#02100e]">
        <div className="container-custom py-16 md:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.4fr]">
            <Reveal>
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-400" />
                <span className="text-sm font-medium text-teal-300">MOTHER Sentinel</span>
              </div>
              <h2 className="mt-4 font-display text-4xl leading-[0.95] text-white md:text-5xl">Multi-system command &amp; situational awareness.</h2>
              <p className="mt-5 max-w-xl text-lg text-white/65">
                A sovereign common operating picture: open-source and sited camera feeds, security events
                and site status, fused live into one wall. Observe and advise, human in the loop.
              </p>
              <a href={SITES.sentinel} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full border border-teal-400/40 bg-teal-400/10 px-6 py-3 text-sm font-semibold text-teal-200 transition-colors hover:bg-teal-400/20">
                Open Sentinel <ArrowUpRight className="h-4 w-4" />
              </a>
              <p className="mt-3 text-xs text-white/35">Live operations wall is access-controlled at sentinel.motherai.uk.</p>
            </Reveal>
            <Reveal>
              <SentinelWall />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===================== CLOSING ===================== */}
      <section className="section-padding border-t border-hair">
        <div className="container-custom">
          <Reveal>
            <div className="bg-foundation relative overflow-hidden rounded-3xl border border-hair px-6 py-16 text-center md:py-20">
              <div className="grid-bg absolute inset-0 opacity-50" aria-hidden />
              <div className="relative mx-auto max-w-3xl">
                <h2 className="font-display text-4xl leading-[0.95] text-mist md:text-5xl">One ecosystem. Every layer ours.</h2>
                <p className="mx-auto mt-5 max-w-xl text-lg text-ice-muted">
                  Take one platform or the whole stack, from the power that runs the racks to the humanoid
                  the model ends up driving.
                </p>
                <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link href="/contact" className="btn-glow px-7 py-3.5 text-base">Speak to our team <ArrowRight className="h-5 w-5" /></Link>
                  <Link href="/pricing" className="btn-ghost px-7 py-3.5 text-base">Explore current offers</Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
