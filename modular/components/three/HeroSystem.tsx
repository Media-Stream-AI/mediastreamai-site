'use client';
import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { useStage } from './useStage';
import type { SystemBuild } from '@/lib/three/system';

/** Landing hero: the 4 MW reference system with animated flow paths. */
export default function HeroSystem() {
  const [build, setBuild] = useState<SystemBuild | null>(null);
  const [t0] = useState(() => (typeof performance !== 'undefined' ? performance.now() : 0));
  const { ref, stage, error } = useStage({ background: null, grid: true, autoRotate: false, enablePan: false, clampPolar: true, maxPixelRatio: 1.75, interactive: false });

  useEffect(() => {
    if (!stage) return;
    let cancelled = false;
    let b: SystemBuild | null = null;
    let stopAnim: (() => void) | null = null;
    let removeFrame: (() => void) | null = null;
    (async () => {
      const { buildSystem } = await import('@/lib/three/system');
      b = await buildSystem('4mw', { flows: true, interiors: false });
      if (cancelled) {
        b.dispose();
        return;
      }
      stage.content.add(b.group);
      stage.frame(b.group, 'iso', false);
      // Cinematic three-quarter view from the front-right, slightly above.
      const c = b.bounds.getCenter(new THREE.Vector3());
      const span = b.bounds.getSize(new THREE.Vector3()).x;
      stage.flyTo(new THREE.Vector3(c.x + span * 0.32, span * 0.22, c.z + span * 0.62), new THREE.Vector3(c.x + span * 0.05, 2, c.z), false);
      stage.setAutoRotate(true, 0.25);
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) stage.setAutoRotate(false);
      else {
        stopAnim = stage.beginAnimation();
        removeFrame = stage.addFrameListener(() => b?.update((performance.now() - t0) / 1000));
      }
      stage.invalidate();
      setBuild(b);
    })().catch((e) => console.error('[hero] load failed', e));
    return () => {
      cancelled = true;
      stopAnim?.();
      removeFrame?.();
      if (b) {
        stage.content.remove(b.group);
        b.dispose();
      }
    };
  }, [stage, t0]);

  return (
    <div className="hero-canvas" ref={ref} aria-hidden="true">
      {(error || !build) && (
        <img className="fallback" src="/images/msai-modular-4mw-system-1600.webp" srcSet="/images/msai-modular-4mw-system-960.webp 960w, /images/msai-modular-4mw-system-1600.webp 1600w" sizes="100vw" alt="" fetchPriority="high" />
      )}
    </div>
  );
}
