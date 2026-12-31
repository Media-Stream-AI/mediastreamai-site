// CloudCarousel — a 3D coverflow of the MSAI Cloud & Compute products, echoing
// the real cloud.mediastreamai.com homepage carousel (correctly oriented, no
// mirrored side cards). Auto-advances, pauses on hover, arrows + dot paging,
// side cards are clickable to focus. Every card opens cloud.mediastreamai.com.
'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Server, Database, Brain, SlidersHorizontal, Zap, Cpu, HardDrive,
  Mail, Bot, TrendingUp, Workflow, ChevronLeft, ChevronRight, ArrowRight,
} from 'lucide-react';

const CLOUD_URL = 'https://cloud.mediastreamai.com';

const CARDS = [
  { icon: Server, title: 'SOVEREIGN HOSTING', desc: 'Front-end and back-end application hosting' },
  { icon: Database, title: 'MANAGED DATABASE', desc: 'Sovereign SQL, NoSQL and vector databases' },
  { icon: Brain, title: 'GPU TRAINING', desc: 'Large-scale model training on GPU clusters' },
  { icon: SlidersHorizontal, title: 'FINE-TUNING', desc: 'Adapt the MOTHER models to your own data' },
  { icon: Zap, title: 'INFERENCE CENTRE', desc: 'Low-latency model serving and APIs' },
  { icon: Cpu, title: 'MSAI COMPUTE', desc: 'Sovereign GPU and AI infrastructure' },
  { icon: HardDrive, title: 'SOVEREIGN STORAGE', desc: 'Business files and object storage in the UK' },
  { icon: Mail, title: 'SOVEREIGN EMAIL', desc: 'Business email, without the hyperscaler lock-in' },
  { icon: Bot, title: 'MOTHER AI', desc: 'Our British sovereign AI model family' },
  { icon: TrendingUp, title: 'BUSINESS GROWTH', desc: 'One connected workspace for business admin and growth' },
  { icon: Workflow, title: 'AUTM.ai', desc: 'MOTHER intelligence and AUTM business automation' },
];

const GREEN = '#a3e635'; // lime-400, matching the cloud site accent

export default function CloudCarousel() {
  const [active, setActive] = useState(5); // start on MSAI Compute (centre)
  const [spacing, setSpacing] = useState(220);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Responsive card spacing from the container width.
  useEffect(() => {
    const measure = () => {
      const w = ref.current?.offsetWidth ?? 1000;
      setSpacing(Math.max(120, Math.min(230, w * 0.26)));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Auto-advance.
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setActive((a) => (a + 1) % CARDS.length), 3800);
    return () => clearInterval(id);
  }, [paused]);

  const go = (dir: number) =>
    setActive((a) => Math.min(CARDS.length - 1, Math.max(0, a + dir)));

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* stage */}
      <div
        ref={ref}
        className="relative mx-auto h-[420px] w-full overflow-hidden sm:h-[460px]"
        style={{ perspective: '1400px' }}
        role="group"
        aria-roledescription="carousel"
        aria-label="MSAI Cloud and Compute products"
      >
        {CARDS.map((c, i) => {
          const offset = i - active;
          const abs = Math.abs(offset);
          const isCenter = offset === 0;
          const hidden = abs > 3;
          const Icon = c.icon;
          return (
            <div
              key={c.title}
              className="absolute left-1/2 top-1/2 w-[220px] sm:w-[248px]"
              style={{
                transform: `translate(-50%,-50%) translateX(${offset * spacing}px) translateZ(${-abs * 140}px) rotateY(${offset * -22}deg) scale(${isCenter ? 1 : 0.9})`,
                zIndex: 100 - abs,
                opacity: hidden ? 0 : abs === 0 ? 1 : abs === 1 ? 0.85 : abs === 2 ? 0.5 : 0.22,
                pointerEvents: hidden ? 'none' : 'auto',
                transition: 'transform .5s cubic-bezier(.22,.61,.36,1), opacity .5s ease',
              }}
            >
              <div
                className="flex h-[340px] flex-col rounded-2xl border p-6 sm:h-[360px]"
                style={{
                  background: isCenter
                    ? 'linear-gradient(180deg,#121a12,#0a0f0a)'
                    : 'linear-gradient(180deg,#14161c,#0d0f14)',
                  borderColor: isCenter ? GREEN : 'rgba(255,255,255,0.08)',
                  boxShadow: isCenter ? `0 0 0 1px ${GREEN}, 0 24px 60px -20px ${GREEN}66` : 'none',
                }}
              >
                <div
                  className="mb-auto flex h-14 w-14 items-center justify-center rounded-xl"
                  style={{ background: isCenter ? `${GREEN}1a` : 'rgba(255,255,255,0.05)' }}
                >
                  <Icon className="h-7 w-7" style={{ color: isCenter ? GREEN : '#9aa7b8' }} />
                </div>
                <h3 className="mt-6 font-display text-lg tracking-wide text-white">{c.title}</h3>
                <p className="mt-2 text-sm leading-snug text-white/55">{c.desc}</p>
                {isCenter ? (
                  <a
                    href={CLOUD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold"
                    style={{ color: GREEN }}
                  >
                    Open <ArrowRight className="h-4 w-4" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-white/40 transition-colors hover:text-white/70"
                    aria-label={`Focus ${c.title}`}
                  >
                    Open <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* arrows */}
      <button
        type="button"
        onClick={() => go(-1)}
        disabled={active === 0}
        aria-label="Previous"
        className="absolute left-2 top-1/2 z-[120] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur transition-opacity hover:bg-black/80 disabled:opacity-30 md:left-6"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        disabled={active === CARDS.length - 1}
        aria-label="Next"
        className="absolute right-2 top-1/2 z-[120] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur transition-opacity hover:bg-black/80 disabled:opacity-30 md:right-6"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* dots */}
      <div className="mt-6 flex items-center justify-center gap-2">
        {CARDS.map((c, i) => (
          <button
            key={c.title}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Go to ${c.title}`}
            aria-current={i === active}
            className="h-2 rounded-full transition-all"
            style={{
              width: i === active ? 22 : 8,
              background: i === active ? GREEN : 'rgba(255,255,255,0.25)',
            }}
          />
        ))}
      </div>
    </div>
  );
}
