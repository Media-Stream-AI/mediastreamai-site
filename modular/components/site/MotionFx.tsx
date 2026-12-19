'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Site-wide motion layer (motion.dev, self-hosted, no network calls).
 *
 * Pages stay server-rendered; they opt in with data attributes:
 *   data-reveal            fade/slide in when scrolled into view
 *   data-reveal-stagger    reveal each child in sequence
 *   data-split             hero headline: animate each `.w > span` word up from a mask
 *   data-count             count the first number in the element up to its rendered value
 *   data-scrub             set --p (0..1 scroll progress through the element) and data-step
 *   data-parallax="0.15"   drift the element vertically with scroll
 *   data-spotlight         cursor-following glow (fine pointers only)
 *
 * Content is fully visible without JavaScript and with reduced motion: hiding before
 * reveal only happens under `html.fx`, which the inline boot script sets (and removes
 * again if this component has not signalled readiness within 4 s). See lib/site/fx.ts.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

export default function MotionFx() {
  const path = usePathname();

  useEffect(() => {
    const html = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cleanups: Array<() => void> = [];
    let cancelled = false;

    // Header state does not need the library.
    const header = document.querySelector<HTMLElement>('.header');
    const onScroll = () => header?.toggleAttribute('data-scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    cleanups.push(() => window.removeEventListener('scroll', onScroll));

    import('motion')
      .then(({ animate, inView, scroll, stagger }) => {
        if (cancelled) return;
        const q = <T extends Element = HTMLElement>(sel: string) => Array.from(document.querySelectorAll<T & Element>(sel)) as T[];

        // Scroll progress drives CSS (--p) and discrete steps; useful with reduced motion too.
        for (const el of q('[data-scrub]')) {
          const steps = Number(el.dataset.steps || 0);
          cleanups.push(
            scroll(
              (p: number) => {
                el.style.setProperty('--p', p.toFixed(4));
                if (steps) el.dataset.step = String(Math.min(steps - 1, Math.floor(p * steps)));
              },
              { target: el, offset: ['start start', 'end end'] },
            ),
          );
        }

        if (reduced) {
          html.classList.add('fx-ready');
          return;
        }

        for (const el of q('[data-split]')) {
          const words = el.querySelectorAll<HTMLElement>('.w > span');
          animate(words, { y: ['110%', '0%'] }, { duration: 0.9, delay: stagger(0.12, { startDelay: 0.1 }), ease: EASE });
        }

        for (const el of q('[data-reveal]')) {
          cleanups.push(
            inView(el, () => {
              animate(el, { opacity: [0, 1], y: [28, 0] }, { duration: 0.8, ease: EASE });
            }, { amount: 0.15 }),
          );
        }

        for (const el of q('[data-reveal-stagger]')) {
          const kids = Array.from(el.children) as HTMLElement[];
          cleanups.push(
            inView(el, () => {
              animate(kids, { opacity: [0, 1], y: [24, 0] }, { duration: 0.7, delay: stagger(0.08), ease: EASE });
            }, { amount: 0.1 }),
          );
        }

        for (const el of q('[data-count]')) {
          const text = el.textContent ?? '';
          const m = text.match(/\d+(?:\.\d+)?/);
          if (!m) continue;
          const target = Number(m[0]);
          const decimals = (m[0].split('.')[1] ?? '').length;
          const [pre, post] = [text.slice(0, m.index), text.slice((m.index ?? 0) + m[0].length)];
          el.textContent = `${pre}${(0).toFixed(decimals)}${post}`;
          cleanups.push(
            inView(el, () => {
              animate(0, target, {
                duration: 1.4,
                ease: EASE,
                onUpdate: (v: number) => { el.textContent = `${pre}${v.toFixed(decimals)}${post}`; },
                onComplete: () => { el.textContent = text; },
              });
            }, { amount: 0.6 }),
          );
          cleanups.push(() => { el.textContent = text; });
        }

        for (const el of q('[data-parallax]')) {
          const f = Number(el.dataset.parallax || 0.15) * 200;
          cleanups.push(scroll(animate(el, { y: [-f, f] }, { ease: 'linear' }), { target: el, offset: ['start end', 'end start'] }));
        }

        if (window.matchMedia('(pointer: fine)').matches) {
          for (const el of q('[data-spotlight]')) {
            const move = (e: PointerEvent) => {
              const r = el.getBoundingClientRect();
              el.style.setProperty('--mx', `${e.clientX - r.left}px`);
              el.style.setProperty('--my', `${e.clientY - r.top}px`);
            };
            el.addEventListener('pointermove', move);
            cleanups.push(() => el.removeEventListener('pointermove', move));
          }
        }

        html.classList.add('fx-ready');
      })
      .catch(() => html.classList.remove('fx'));

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  }, [path]);

  return null;
}
