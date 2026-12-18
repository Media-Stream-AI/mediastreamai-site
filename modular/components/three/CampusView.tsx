'use client';
import { useEffect, useState } from 'react';
import { useStage } from './useStage';
import type { CampusBuild } from '@/lib/three/campus';
import type { SystemId } from '@/lib/spec/registry';

/** Instanced campus visualisation for the configurator. */
export default function CampusView({ system, count, built, height = 460 }: { system: SystemId; count: number; built: number; height?: number }) {
  const { ref, stage, error } = useStage({ lazy: true, grid: true, enablePan: true });
  const [campus, setCampus] = useState<CampusBuild | null>(null);

  useEffect(() => {
    if (!stage) return;
    let cancelled = false;
    let c: CampusBuild | null = null;
    const id = setTimeout(async () => {
      const { buildCampus } = await import('@/lib/three/campus');
      c = await buildCampus({ system, count });
      if (cancelled) return c.dispose();
      stage.content.add(c.group);
      stage.frame(c.group, 'iso', false);
      setCampus(c);
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(id);
      if (c) {
        stage.content.remove(c.group);
        c.dispose();
      }
      setCampus(null);
    };
  }, [stage, system, count]);

  useEffect(() => {
    if (!campus || !stage) return;
    campus.setBuiltCount(built);
    stage.invalidate();
  }, [campus, stage, built]);

  return (
    <div className="viewer" ref={ref} style={{ height }}>
      {error && <div className="loading" style={{ textTransform: 'none', letterSpacing: 0 }}>3D campus view needs WebGL. Results are shown alongside.</div>}
      {!campus && !error && <div className="loading">Building campus…</div>}
    </div>
  );
}
