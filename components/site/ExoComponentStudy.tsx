// ExoComponentStudy — MOTHER EXO v5 component gallery, white paper and a
// prominent link to the main robotics platform. Appended to the /exo page.
//
// Joint renders are the real v5 CAD studies. Animated joints play as small
// looping video (converted from the source turntables); static joints are
// webp. British English; no en/em dashes per MSAI Robotics house style.

import Image from 'next/image';
import { ArrowUpRight, FileText, ShieldOff, ScanLine, Play } from 'lucide-react';

const ROBOTICS = 'https://robotics.mediastreamai.com';

type Joint = { n: string; name: string; kind: 'video' | 'image'; src: string };
const JOINTS: Joint[] = [
  { n: '01', name: 'Shoulder joint', kind: 'image', src: '/brand/exo/components/shoulder.webp' },
  { n: '02', name: 'Elbow joint', kind: 'image', src: '/brand/exo/components/elbow.webp' },
  { n: '03', name: 'Ankle joint', kind: 'video', src: '/brand/exo/components/ankle.mp4' },
  { n: '04', name: 'Hand', kind: 'video', src: '/brand/exo/components/hand.mp4' },
  { n: '05', name: 'Foot', kind: 'video', src: '/brand/exo/components/foot.mp4' },
];

// v5 figures as published on the white-paper cover. Design data.
const SPECS = [
  { k: '73', v: 'actuated joints, v5 physics model' },
  { k: '1,750 mm', v: 'stature' },
  { k: '21', v: 'trained heads' },
  { k: '0', v: 'Strike, every domain' },
];

export default function ExoComponentStudy() {
  return (
    <div className="bg-night">
      {/* Film band. preload=none + poster keeps the page light until play. */}
      <section className="border-t border-hair">
        <div className="container-custom py-12 md:py-16">
          <div className="mb-6 flex items-center gap-2.5">
            <Play className="h-4 w-4 text-[color:var(--exo-gold)]" />
            <span className="text-sm font-medium text-[color:var(--exo-gold)]">The film</span>
          </div>
          <div className="overflow-hidden rounded-3xl border border-hair bg-black">
            <video
              className="aspect-video w-full"
              controls
              preload="none"
              poster="/brand/exo/mother-exo-film.poster.jpg"
            >
              <source src="/brand/exo/mother-exo-film.mp4" type="video/mp4" />
            </video>
          </div>
          <p className="mt-3 text-sm text-ice-muted">
            MOTHER EXO-1 v.5: one world model, one humanoid, the digital lab and the road to supervised trials.
          </p>
        </div>
      </section>

      {/* Component study */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <div className="flex items-center gap-2.5">
                <ScanLine className="h-4 w-4 text-[color:var(--exo-gold)]" />
                <span className="text-sm font-medium text-[color:var(--exo-gold)]">Component study</span>
              </div>
              <h2 className="mt-4 font-display text-4xl leading-[0.95] text-mist md:text-5xl">Every joint, designed in the open.</h2>
              <p className="mt-4 text-muted">
                MOTHER EXO-1 v.5 is a full humanoid CAD model: 73 actuated joints, graphene-infused structure and
                sovereign compute. A few of the joints, turning.
              </p>
            </div>
            <a href={ROBOTICS} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-[color:var(--exo-gold)]">
              See the full build on the robotics platform <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {JOINTS.map((j) => (
              <div key={j.n} className="overflow-hidden rounded-2xl border border-hair bg-night-900">
                {j.kind === 'video' ? (
                  <video className="aspect-square w-full object-cover" autoPlay muted loop playsInline preload="metadata">
                    <source src={j.src} type="video/mp4" />
                  </video>
                ) : (
                  <Image src={j.src} alt={`${j.name}, 360 degree component study`} width={800} height={800} className="aspect-square w-full object-cover" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Spec strip */}
      <section className="border-y border-hair bg-foundation">
        <div className="container-custom grid grid-cols-2 gap-px overflow-hidden md:grid-cols-4">
          {SPECS.map((s) => (
            <div key={s.v} className="px-4 py-8">
              <div className="font-display text-3xl text-mist md:text-4xl">{s.k}</div>
              <div className="mt-1 text-xs leading-tight text-ice-muted">{s.v}</div>
            </div>
          ))}
        </div>
      </section>

      {/* White paper + robotics CTA */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="grid gap-8 overflow-hidden rounded-3xl border border-hair bg-night-800/50 md:grid-cols-[0.8fr_1fr] md:items-center">
            <div className="relative aspect-[3/4] max-h-[420px] bg-night md:aspect-auto md:h-full">
              <Image src="/brand/exo/whitepaper-v5-cover.png" alt="MOTHER EXO-1 v.5 white paper cover" fill sizes="(max-width:768px) 100vw, 40vw" className="object-contain" />
            </div>
            <div className="p-8 md:p-12">
              <div className="flex items-center gap-2.5">
                <FileText className="h-4 w-4 text-[color:var(--exo-gold)]" />
                <span className="text-sm font-medium text-[color:var(--exo-gold)]">Industry white paper</span>
              </div>
              <h2 className="mt-4 font-display text-3xl leading-tight text-mist md:text-4xl">MOTHER EXO-1 v.5</h2>
              <p className="mt-3 max-w-lg text-muted">
                One world model, one humanoid, one hive mind: the weights, the material, the digital lab, the real lab
                and the road to supervised trials.
              </p>
              <div className="mt-5 flex items-center gap-2 text-sm text-ice-muted">
                <ShieldOff className="h-4 w-4 text-[color:var(--exo-gold)]" />
                Observe and advise. Human in the loop. Strike 0 across flight, driving and humanoid.
              </div>
              <div className="mt-7 flex items-center gap-3">
                <Image src="/brand/msai-robotics-logo.png" alt="MSAI Robotics" width={120} height={28} className="h-6 w-auto opacity-90" />
                <span className="text-xs text-ice-muted">Designed, simulated and flown on the MSAI Robotics platform</span>
              </div>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <a href="/brand/exo/mother-exo-1-whitepaper.pdf" target="_blank" rel="noopener noreferrer" className="btn-glow px-6 py-3 text-sm">
                  Read the white paper <FileText className="h-4 w-4" />
                </a>
                <a href={ROBOTICS} target="_blank" rel="noopener noreferrer" className="btn-ghost px-6 py-3 text-sm">
                  Enter the MOTHER EXO platform <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
