'use client';
import { useEffect, useState } from 'react';
import { useStage } from './useStage';
import type { CampusBuild } from '@/lib/three/campus';
import type { SystemId } from '@/lib/spec/registry';

/** Instanced campus visualisation for the configurator. */
export default function CampusView({ system, count, built, height = 460 }: { system: SystemId; count: number; built: number; height?: number }) {
  const { ref, stage, error, manual, activate } = useStage({ lazy: true, grid: true, enablePan: true });
  const [failed, setFailed] = useState(false);
  const [campus, setCampus] = useState<CampusBuild | null>(null);

  useEffect(() => {
    if (!stage) return;
    let cancelled = false;
    let c: CampusBuild | null = null;
    const id = setTimeout(() => {
      setFailed(false);
      void (async () => {
      const { buildCampus } = await import('@/lib/three/campus');
      c = await buildCampus({ system, count });
      if (cancelled) return c.dispose();
      stage.content.add(c.group);
      stage.frame(c.group, 'iso', false);
      setCampus(c);
      })().catch(() => { if (!cancelled) setFailed(true); });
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
    <div className="viewer responsive-viewer" ref={ref} style={{ height }}>
      {manual && <div className="viewer-message"><p>Preview the campus in 3D when ready. Your calculations are available below.</p><button className="btn" onClick={activate}>Load 3D campus</button></div>}
      {(error || failed) && <div className="viewer-message"><p>3D campus preview unavailable. Your calculated results remain available.</p>{error && <button className="btn ghost" onClick={activate}>Retry 3D</button>}</div>}
      {!campus && !error && !manual && !failed && <div className="loading">Building campus…</div>}
    </div>
  );
}
