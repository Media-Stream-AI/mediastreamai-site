'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { imageBackdrop } from '@/lib/images';
import { useStage } from './useStage';
import type { ProductInstance, InteriorMode } from '@/lib/three/product';
import type { InteriorVariant } from '@/lib/three/interiors';
import type { ModelId } from '@/lib/three/models';

interface Props {
  model: ModelId;
  variants: { id: InteriorVariant; label: string; explorer: string }[];
  poster: string;
  posterAlt: string;
  height?: number;
}

/** Product-page 3D viewer with cut-away interior toggle. */
export default function ProductViewer({ model, variants, poster, posterAlt, height = 520 }: Props) {
  const { ref, stage, error, manual, activate } = useStage({ lazy: true, grid: true, enablePan: false });
  const [variant, setVariant] = useState(variants[0]!.id);
  const [mode, setMode] = useState<InteriorMode>('closed');
  const [failed, setFailed] = useState(false);
  const [p, setP] = useState<ProductInstance | null>(null);

  useEffect(() => {
    if (!stage) return;
    let cancelled = false;
    let inst: ProductInstance | null = null;
    (async () => {
      setFailed(false);
      const { ProductInstance } = await import('@/lib/three/product');
      inst = await ProductInstance.create(model, variant);
      if (cancelled) return inst.dispose();
      stage.content.add(inst.object);
      stage.frame(inst.object, 'iso', false);
      setP(inst);
    })().catch(() => { if (!cancelled) setFailed(true); });
    return () => {
      cancelled = true;
      if (inst) {
        stage.content.remove(inst.object);
        inst.dispose();
      }
      setP(null);
    };
  }, [stage, model, variant]);

  useEffect(() => {
    if (!p || !stage) return;
    p.setInterior(mode);
    stage.invalidate();
  }, [p, stage, mode]);

  const current = variants.find((v) => v.id === variant)!;
  return (
    <div className="viewer responsive-viewer" ref={ref} style={{ height }}>
      {(!p || error || failed) && (
        <img className="viewer-poster" src={poster} alt={posterAlt} style={{ background: imageBackdrop(poster) }} />
      )}
      {(manual || error || failed) && <div className="viewer-message"><p>{manual ? "Interactive 3D preview — load when ready." : "3D unavailable. Product specifications remain available."}</p>{(manual || error) && <button className="btn" onClick={activate}>{manual ? "Load 3D model" : "Retry 3D"}</button>}<Link className="btn ghost" href={current.explorer}>Open Explorer</Link></div>}
      {stage && !error && !failed && (
        <div className="viewer-bar">
          {variants.length > 1 && (
            <div className="seg" role="group" aria-label="Variant" style={{ background: 'rgba(8,12,18,.85)' }}>
              {variants.map((v) => (
                <button key={v.id} aria-pressed={variant === v.id} onClick={() => setVariant(v.id)}>{v.label}</button>
              ))}
            </div>
          )}
          <div className="seg" role="group" aria-label="Interior view" style={{ background: 'rgba(8,12,18,.85)' }}>
            {(['closed', 'cutaway', 'xray'] as InteriorMode[]).map((m) => (
              <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{m === 'closed' ? 'Exterior' : m === 'cutaway' ? 'Cut-away' : 'X-ray'}</button>
            ))}
          </div>
          <Link className="tool" href={current.explorer} style={{ marginLeft: 'auto' }}>Open in 3D Explorer →</Link>
        </div>
      )}
    </div>
  );
}
