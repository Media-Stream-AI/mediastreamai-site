'use client';
import { useEffect, useRef, useState } from 'react';
import type { Stage, StageOptions } from '@/lib/three/stage';

/** Create a single renderer; touch/constrained clients explicitly opt in. */
export function useStage(opts: StageOptions & { lazy?: boolean } = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const optsRef = useRef(opts);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let disposed = false;
    let started = false;
    let s: Stage | null = null;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const constrained = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches ||
      !!nav.connection?.saveData || (nav.deviceMemory !== undefined && nav.deviceMemory < 4);
    if (constrained && attempt === 0 && optsRef.current.interactive !== false) {
      setManual(true);
      return;
    }
    const fail = (reason: string) => {
      if (disposed) return;
      const failed = s;
      s = null;
      setStage(null);
      setError(reason);
      failed?.dispose();
    };
    const start = async () => {
      if (started || disposed) return;
      started = true;
      try {
        const mod = await import('@/lib/three/stage');
        if (disposed) return;
        if (!mod.hasWebGL()) return fail('webgl-unavailable');
        s = new mod.Stage(el, { ...optsRef.current, ...(constrained ? { maxPixelRatio: 1, ambientFps: 15 } : {}) });
        s.addContextLostListener(() => fail('context-lost'));
        setStage(s);
      } catch {
        fail('init-failed');
      }
    };
    let io: IntersectionObserver | null = null;
    if (optsRef.current.lazy && 'IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io?.disconnect();
          void start();
        }
      }, { rootMargin: '100px' });
      io.observe(el);
    } else void start();
    return () => {
      disposed = true;
      io?.disconnect();
      s?.dispose();
    };
  }, [attempt]);

  function activate() {
    setManual(false);
    setError(null);
    setStage(null);
    setAttempt((n) => n + 1);
  }

  return { ref, stage, error, manual, activate };
}
