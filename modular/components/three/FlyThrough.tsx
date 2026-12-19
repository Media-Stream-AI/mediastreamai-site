'use client';
import { useEffect, useRef, useState } from 'react';
import type { Box3 } from 'three';

/**
 * Scroll-driven camera fly-through of the 4 MW reference system for the homepage story.
 *
 * Cost control (the homepage must stay fast and must not crash a tab):
 *  - Loads nothing until the story section is within ~one viewport, and only on capable
 *    clients: wide viewport, fine pointer, no reduced motion / save-data, ≥4 GB, ≥4 cores.
 *    Everyone else keeps the static renders that are already in the markup.
 *  - One WebGL context, pixel ratio ≤ 1.25, no flow animation, no autorotate: a frame is
 *    rendered only when scroll progress changes, so an idle page costs nothing.
 *  - The context is released on unmount (Stage.dispose → forceContextLoss) and on loss.
 */
export default function FlyThrough() {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = ref.current;
    const story = host?.closest<HTMLElement>('.story');
    if (!host || !story) return;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const capable =
      window.matchMedia('(min-width: 901px) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !nav.connection?.saveData &&
      !(nav.deviceMemory !== undefined && nav.deviceMemory < 4) &&
      (navigator.hardwareConcurrency ?? 8) >= 4;
    if (!capable) return;

    let disposed = false;
    let teardown: (() => void) | null = null;

    const start = async () => {
      const [{ Stage, hasWebGL }, { buildSystem }, THREE, { scroll }] = await Promise.all([
        import('@/lib/three/stage'),
        import('@/lib/three/system'),
        import('three'),
        import('motion'),
      ]);
      if (disposed || !hasWebGL()) return;
      const stage = new Stage(host, { background: '#071426', grid: true, interactive: false, maxPixelRatio: 1.25, ambientFps: 30 });
      let build: Awaited<ReturnType<typeof buildSystem>> | null = null;
      let stopScroll: (() => void) | null = null;
      teardown = () => {
        stopScroll?.();
        if (build) {
          stage.content.remove(build.group);
          build.dispose();
        }
        stage.dispose();
        teardown = null;
      };
      stage.addContextLostListener(() => {
        setReady(false);
        teardown?.();
      });
      try {
        build = await buildSystem('4mw', { flows: false, interiors: false });
      } catch {
        teardown();
        return;
      }
      if (disposed) {
        teardown();
        return;
      }
      stage.content.add(build.group);
      build.group.updateMatrixWorld(true);

      const boxOf = (prefix: string) => {
        const box = new THREE.Box3();
        for (const it of build!.items) if (it.key.startsWith(prefix)) box.union(new THREE.Box3().setFromObject(it.object));
        return box;
      };
      const all = new THREE.Box3().setFromObject(build.group);
      const shot = (box: Box3, dist: number, height: number, side: number) => {
        const c = box.getCenter(new THREE.Vector3());
        const r = box.getSize(new THREE.Vector3()).length() / 2;
        return { pos: new THREE.Vector3(c.x + r * side, c.y + r * height, c.z + r * dist), target: c.clone().setY(Math.max(1.5, c.y * 0.7)) };
      };
      // Establishing shot → generation → power → a low dolly along the GPU PODs.
      const keys = [
        shot(all, 1.05, 0.55, 0.45),
        shot(boxOf('sofc'), 1.15, 0.5, -0.35),
        shot(boxOf('power'), 1.5, 0.45, 0.3),
        shot(boxOf('gpu'), 0.85, 0.18, 0.6),
      ];
      const pos = new THREE.Vector3();
      const tgt = new THREE.Vector3();
      const ease = (t: number) => t * t * (3 - 2 * t);
      let last = -1;
      const apply = (p: number) => {
        const q = Math.round(p * 1000) / 1000;
        if (q === last) return;
        last = q;
        const f = q * (keys.length - 1);
        const i = Math.min(keys.length - 2, Math.floor(f));
        const t = ease(f - i);
        const [a, b] = [keys[i]!, keys[i + 1]!];
        pos.lerpVectors(a.pos, b.pos, t);
        tgt.lerpVectors(a.target, b.target, t);
        stage.flyTo(pos, tgt, false);
      };
      apply(0);
      stopScroll = scroll((p: number) => apply(p), { target: story, offset: ['start start', 'end end'] });
      setReady(true);
    };

    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        void start().catch(() => teardown?.());
      }
    }, { rootMargin: '100% 0px' });
    io.observe(story);

    return () => {
      disposed = true;
      io.disconnect();
      teardown?.();
    };
  }, []);

  return <div ref={ref} className={`flythrough${ready ? ' ready' : ''}`} aria-hidden="true" />;
}
