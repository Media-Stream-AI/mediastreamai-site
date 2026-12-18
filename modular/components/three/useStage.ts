'use client';
import { useEffect, useRef, useState } from 'react';
import type { Stage, StageOptions } from '@/lib/three/stage';

/** Mount a Stage into a container once it is near the viewport. */
export function useStage(opts: StageOptions & { lazy?: boolean } = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const optsRef = useRef(opts);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let disposed = false;
    let s: Stage | null = null;
    const start = async () => {
      try {
        const mod = await import('@/lib/three/stage');
        if (disposed) return;
        if (!mod.hasWebGL()) {
          setError('webgl-unavailable');
          return;
        }
        s = new mod.Stage(el, optsRef.current);
        s.addContextLostListener(() => setError('context-lost'));
        setStage(s);
      } catch (e) {
        console.error(e);
        setError('init-failed');
      }
    };
    let io: IntersectionObserver | null = null;
    if (optsRef.current.lazy && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io?.disconnect();
            void start();
          }
        },
        { rootMargin: '200px' },
      );
      io.observe(el);
    } else void start();
    return () => {
      disposed = true;
      io?.disconnect();
      s?.dispose();
    };
  }, []);

  return { ref, stage, error };
}
