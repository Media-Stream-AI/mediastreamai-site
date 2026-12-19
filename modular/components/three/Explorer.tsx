'use client';
import { imageBackdrop } from '@/lib/images';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import Link from 'next/link';
import { useStage } from './useStage';
import type { ProductInstance, InteriorMode } from '@/lib/three/product';
import type { SystemBuild, FlowKind } from '@/lib/three/system';
import type { ViewName } from '@/lib/three/stage';
import { HOTSPOTS, componentForMesh, type Hotspot } from '@/lib/three/hotspots';
import { PRODUCTS, BASIS_LABEL, STATUS_LABEL, type ProductId, type Component, type SpecValue } from '@/lib/spec/registry';
import type { InteriorVariant } from '@/lib/three/interiors';
import type { ModelId } from '@/lib/three/models';

export type ExplorerTarget = 'system-4mw' | 'system-2mw' | 'sofc' | 'power-48' | 'power-2' | 'gpu';

const TARGETS: { id: ExplorerTarget; label: string }[] = [
  { id: 'system-4mw', label: '4 MW reference system' },
  { id: 'system-2mw', label: '2 MW reference system' },
  { id: 'sofc', label: '2 MW SOFC Array' },
  { id: 'power-48', label: '4.8 MW IT Power POD' },
  { id: 'power-2', label: '2 MW IT Power POD' },
  { id: 'gpu', label: 'GPU Compute POD' },
];

const PRODUCT_FOR: Record<Exclude<ExplorerTarget, 'system-4mw' | 'system-2mw'>, { model: ModelId; variant: InteriorVariant; product: ProductId }> = {
  sofc: { model: 'sofc', variant: 'sofc', product: 'sofc' },
  'power-48': { model: 'pod', variant: 'power-48', product: 'power-pod-48' },
  'power-2': { model: 'pod', variant: 'power-2', product: 'power-pod-2' },
  gpu: { model: 'gpu', variant: 'gpu', product: 'gpu-pod' },
};

const FLOW_KINDS: FlowKind[] = ['fuel', 'generation', 'protected', 'coolingSupply', 'coolingReturn', 'data', 'telemetry'];
const VIEWS: ViewName[] = ['iso', 'front', 'rear', 'left', 'right', 'top'];
const REP_LABEL: Record<string, string> = {
  'model-geometry': 'Supplied 3D model',
  'interior-rebuild': 'Rebuilt interior (indicative)',
  conceptual: 'Conceptual',
  'not-shown': 'Not shown in 3D',
};

interface Picked {
  title: string;
  representation?: string;
  detail?: string;
  component?: Component;
  specs?: SpecValue[];
  inspect?: ExplorerTarget;
}

function isSystem(t: ExplorerTarget): t is 'system-4mw' | 'system-2mw' {
  return t.startsWith('system');
}

export default function Explorer({ initial = 'system-4mw' }: { initial?: ExplorerTarget }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const { ref, stage, error, manual, activate } = useStage({ grid: true, enablePan: true, clampPolar: true });
  const [target, setTarget] = useState<ExplorerTarget>(initial);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<ProductInstance | null>(null);
  const [system, setSystem] = useState<SystemBuild | null>(null);
  const [mode, setMode] = useState<InteriorMode>('closed');
  const [shell, setShell] = useState(1);
  const [sep, setSep] = useState(0);
  const [explode, setExplode] = useState(0);
  const [wire, setWire] = useState(false);
  const [grid, setGrid] = useState(true);
  const [rotate, setRotate] = useState(false);
  const [ortho, setOrtho] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);
  const [flows, setFlows] = useState<Record<FlowKind, boolean>>(() => Object.fromEntries(FLOW_KINDS.map((k) => [k, true])) as Record<FlowKind, boolean>);
  const [selected, setSelected] = useState<string | null>(null);
  const [isolate, setIsolate] = useState(false);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [status, setStatus] = useState('');
  const markerEls = useRef(new Map<string, HTMLElement>());

  // Read ?model= on first mount.
  const selectTarget = useCallback((t: ExplorerTarget) => {
    setFailed(false);
    setProduct(null);
    setSystem(null);
    setTarget(t);
    setLoading(true);
    setPicked(null);
    setSelected(null);
    setIsolate(false);
    setMode('closed');
    setShell(1);
    setSep(0);
    setExplode(0);
  }, []);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('model');
    // Deep link applied after hydration (the page is statically prerendered).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (p && TARGETS.some((t) => t.id === p)) selectTarget(p as ExplorerTarget);
  }, [selectTarget]);

  const productId: ProductId | null = isSystem(target) ? null : PRODUCT_FOR[target].product;
  const productSpec = productId ? PRODUCTS[productId] : null;

  // ---- Load target ----------------------------------------------------------
  useEffect(() => {
    if (!stage) return;
    let cancelled = false;
    let p: ProductInstance | null = null;
    let s: SystemBuild | null = null;
    let stopAnim: (() => void) | null = null;
    let removeFrame: (() => void) | null = null;
    (async () => {
      if (isSystem(target)) {
        const { buildSystem } = await import('@/lib/three/system');
        s = await buildSystem(target === 'system-4mw' ? '4mw' : '2mw', { flows: true, interiors: false });
        if (cancelled) { s.dispose(); return; }
        stage.content.add(s.group);
        stage.frame(s.group, 'iso', false);
        const t0 = performance.now();
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          stopAnim = stage.beginAnimation();
          removeFrame = stage.addFrameListener(() => s?.update((performance.now() - t0) / 1000));
        }
        setSystem(s);
        setProduct(null);
      } else {
        const { ProductInstance } = await import('@/lib/three/product');
        const cfg = PRODUCT_FOR[target];
        p = await ProductInstance.create(cfg.model, cfg.variant);
        if (cancelled) { p.dispose(); return; }
        stage.content.add(p.object);
        stage.frame(p.object, 'iso', false);
        setProduct(p);
        setSystem(null);
      }
      setLoading(false);
      setStatus(`${TARGETS.find((t) => t.id === target)?.label} loaded`);
    })().catch(() => {
      if (cancelled) return;
      setFailed(true);
      setStatus('The 3D model could not be loaded.');
      setLoading(false);
    });
    return () => {
      cancelled = true;
      stopAnim?.();
      removeFrame?.();
      if (p) {
        stage.content.remove(p.object);
        p.dispose();
      }
      if (s) {
        stage.content.remove(s.group);
        s.dispose();
      }
      stage.invalidate();
    };
  }, [stage, target]);

  // ---- Apply inspection state -------------------------------------------------
  useEffect(() => {
    if (!product || !stage) return;
    product.setInterior(mode);
    product.setShellOpacity(shell);
    product.setTierSeparation(sep);
    product.setExplode(explode);
    product.setWireframe(wire);
    product.highlight(selected);
    product.isolate(isolate ? selected : null);
    stage.invalidate();
  }, [product, stage, mode, shell, sep, explode, wire, selected, isolate]);

  useEffect(() => {
    if (!system || !stage) return;
    FLOW_KINDS.forEach((k) => system.setFlowVisible(k, flows[k]));
    stage.invalidate();
  }, [system, stage, flows]);

  useEffect(() => stage?.setGrid(grid), [stage, grid]);
  useEffect(() => stage?.setAutoRotate(rotate, 0.8), [stage, rotate]);
  useEffect(() => stage?.setProjection(ortho ? 'orthographic' : 'perspective'), [stage, ortho]);

  // ---- Hotspots / labels overlay -------------------------------------------
  const markers = useMemo(() => {
    if (system) return system.anchors.map((a) => ({ id: a.key, label: a.label, kind: 'label' as const, world: a.position, hotspot: undefined as Hotspot | undefined }));
    if (!product || isSystem(target)) return [];
    const model = PRODUCT_FOR[target].model;
    const variant = PRODUCT_FOR[target].variant;
    return HOTSPOTS[model]
      .filter((h) => !h.variant || h.variant === variant)
      .filter((h) => !h.interior || mode !== 'closed')
      .map((h, i) => ({ id: h.id, label: `${i + 1}`, kind: 'hotspot' as const, world: null as THREE.Vector3 | null, hotspot: h }));
  }, [system, product, target, mode]);

  useEffect(() => {
    if (!stage) return;
    // Runs after every rendered frame: update the product's matrices once (not per marker),
    // and write only changed values so idle frames cause no style recalculation or layout.
    const last = new Map<string, string>();
    const update = () => {
      if (product && markers.length) product.object.updateMatrixWorld(true);
      for (const m of markers) {
        const el = markerEls.current.get(m.id);
        if (!el) continue;
        const world = m.world ?? (m.hotspot && product ? product.worldPoint(m.hotspot.position, false) : null);
        if (!world) continue;
        const p = stage.project(world);
        const visible = showHotspots && !p.behind;
        const key = visible ? `${p.x.toFixed(1)},${p.y.toFixed(1)}` : 'hidden';
        if (last.get(m.id) === key) continue;
        last.set(m.id, key);
        el.style.display = visible ? '' : 'none';
        if (visible) {
          el.style.left = `${p.x.toFixed(1)}px`;
          el.style.top = `${p.y.toFixed(1)}px`;
        }
      }
    };
    update();
    const off = stage.addFrameListener(update);
    stage.invalidate();
    return () => {
      off();
    };
  }, [stage, markers, product, showHotspots, sep]);

  // ---- Picking ------------------------------------------------------------
  const describeComponent = useCallback(
    (componentId: string | undefined, fallbackTitle: string, representation?: string): Picked => {
      const comp = productSpec?.components.find((c) => c.id === componentId);
      return {
        title: comp?.name ?? fallbackTitle,
        representation: representation ?? comp?.representation,
        detail: comp?.description,
        component: comp,
        specs: productSpec?.specs.filter((s) => componentId && s.id.startsWith(componentId.split('.')[0]! + '.') && s.id === componentId),
      };
    },
    [productSpec],
  );

  useEffect(() => {
    if (!stage) return;
    const el = stage.domElement;
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY });
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
      down = null;
      if (system) {
        const hit = stage.pick(e, [system.group]);
        let o: THREE.Object3D | null = hit?.object ?? null;
        while (o && !o.userData.systemItem) o = o.parent;
        const item = o ? system.items.find((i) => i.key === o!.userData.systemItem) : undefined;
        if (!item) return setPicked(null);
        const inspect: ExplorerTarget | undefined =
          item.kind === 'sofc' ? 'sofc' : item.kind === 'gpu' ? 'gpu' : item.kind === 'power' ? (system.id === '4mw' ? 'power-48' : 'power-2') : undefined;
        const prod = item.productId ? PRODUCTS[item.productId] : undefined;
        setPicked({ title: item.label, representation: item.representation, detail: item.kind === 'battery' ? 'Battery container for the 4.8 MW IT Power POD. Shown as conceptual geometry — no supplied 3D model.' : item.kind === 'drycooler' ? 'External dry cooler, 1,250 kW, arranged N+1 for the GPU POD liquid loop. Conceptual geometry.' : prod?.summary, inspect });
        return;
      }
      if (product) {
        const hit = stage.pick(e, product.pickables);
        if (!hit) return setPicked(null);
        let o: THREE.Object3D | null = hit.object;
        let cid: string | undefined;
        let label: string | undefined;
        let rep: string | undefined;
        while (o) {
          if (o.userData.componentId) {
            cid = o.userData.componentId as string;
            label = o.userData.label as string | undefined;
            rep = o.userData.representation as string | undefined;
            break;
          }
          o = o.parent;
        }
        if (!cid) {
          cid = componentForMesh(product.id, hit.object.name);
          rep = 'model-geometry';
        }
        const d = describeComponent(cid, label ?? hit.object.name.replace(/_/g, ' '), rep);
        if (label && d.component && label !== d.component.name) d.title = `${label}`;
        setPicked(d);
        if (cid) setSelected(cid);
      }
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
    };
  }, [stage, system, product, describeComponent]);

  // ---- Commands -------------------------------------------------------------
  const view = useCallback((v: ViewName) => stage?.frame(product?.object ?? system?.group ?? stage.content, v), [stage, product, system]);
  const reset = useCallback(() => {
    setMode('closed');
    setShell(1);
    setSep(0);
    setExplode(0);
    setWire(false);
    setSelected(null);
    setIsolate(false);
    setPicked(null);
    view('iso');
  }, [view]);
  const screenshot = useCallback(async () => {
    if (!stage) return;
    try {
    const blob = await stage.screenshot(2);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `msai-modular-${target}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setStatus('Screenshot saved');
    } catch { setStatus('Screenshot unavailable on this device.'); }
  }, [stage, target]);
  const fullscreen = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => setStatus('Fullscreen unavailable.'));
    else if (el.requestFullscreen) void el.requestFullscreen().catch(() => setStatus('Fullscreen unavailable.'));
    else setStatus('Fullscreen unavailable.');
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, select, textarea')) return;
      const k = e.key.toLowerCase();
      const idx = '123456'.indexOf(k);
      if (idx >= 0) view(VIEWS[idx]!);
      else if (k === 'i' && product) setMode((m) => (m === 'closed' ? 'cutaway' : m === 'cutaway' ? 'xray' : 'closed'));
      else if (k === 'r') reset();
      else if (k === 'f') fullscreen();
      else if (k === 'h') setShowHotspots((v) => !v);
      else if (k === 'escape') setPicked(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view, reset, fullscreen, product]);

  const components = productSpec?.components ?? [];

  return (
    <div className="explorer" ref={wrapRef}>
      <aside className="explorer-panel" aria-label="Explorer controls">
        <div>
          <h2>Model</h2>
          <label className="sr-only" htmlFor="ex-target">Model</label>
          <select id="ex-target" value={target} onChange={(e) => selectTarget(e.target.value as ExplorerTarget)}>
            {TARGETS.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
        </div>

        {product && (
          <>
            <div>
              <h2>Interior</h2>
              <div className="seg" role="group" aria-label="Interior view">
                {(['closed', 'cutaway', 'xray'] as InteriorMode[]).map((m) => (
                  <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>
                    {m === 'closed' ? 'Closed' : m === 'cutaway' ? 'Cut-away' : 'X-ray'}
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <label htmlFor="ex-shell">Enclosure opacity</label>
              <div className="range-row">
                <input id="ex-shell" type="range" min={0.05} max={1} step={0.05} value={shell} onChange={(e) => setShell(+e.target.value)} />
                <span className="mono small">{Math.round(shell * 100)}%</span>
              </div>
            </div>
            {product.supportsTierSeparation && (
              <div className="field">
                <label htmlFor="ex-sep">Tier separation</label>
                <div className="range-row">
                  <input id="ex-sep" type="range" min={0} max={1} step={0.02} value={sep} onChange={(e) => setSep(+e.target.value)} />
                  <span className="mono small">{(sep * 4).toFixed(1)} m</span>
                </div>
              </div>
            )}
            <div className="field">
              <label htmlFor="ex-explode">Exploded interior</label>
              <div className="range-row">
                <input id="ex-explode" type="range" min={0} max={1} step={0.02} value={explode} disabled={mode === 'closed'} onChange={(e) => setExplode(+e.target.value)} />
                <span className="mono small">{Math.round(explode * 100)}%</span>
              </div>
            </div>
          </>
        )}

        {system && (
          <div>
            <h2>Flow layers</h2>
            <div className="legend" style={{ display: 'grid', gap: 6 }}>
              {FLOW_KINDS.map((k) => (
                <label key={k} className="check">
                  <input type="checkbox" checked={flows[k]} onChange={(e) => setFlows((f) => ({ ...f, [k]: e.target.checked }))} />
                  <span>
                    <i style={{ background: FLOW_COLOURS[k] }} />
                    {FLOW_LABELS[k]}
                  </span>
                </label>
              ))}
            </div>
            <p className="small muted" style={{ marginTop: 10 }}>Flow paths are schematic. Battery containers and dry coolers are conceptual geometry.</p>
          </div>
        )}

        <div>
          <h2>View</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {VIEWS.map((v, i) => (
              <button key={v} className="tool" onClick={() => view(v)} title={`Key ${i + 1}`}>
                {v[0]!.toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            <button className="tool" aria-pressed={ortho} onClick={() => setOrtho((v) => !v)}>Orthographic</button>
            <button className="tool" aria-pressed={rotate} onClick={() => setRotate((v) => !v)}>Auto-rotate</button>
            <button className="tool" aria-pressed={grid} onClick={() => setGrid((v) => !v)}>Grid</button>
            <button className="tool" aria-pressed={showHotspots} onClick={() => setShowHotspots((v) => !v)}>{system ? 'Labels' : 'Hotspots'}</button>
            {product && <button className="tool" aria-pressed={wire} onClick={() => setWire((v) => !v)}>Wireframe</button>}
          </div>
        </div>

        {components.length > 0 && (
          <div>
            <h2>Components ({components.length})</h2>
            <div className="comp-list">
              {components.map((c) => (
                <button
                  key={c.id + c.name}
                  aria-pressed={selected === c.id}
                  onClick={() => {
                    const same = selected === c.id;
                    setSelected(same ? null : c.id);
                    setPicked(same ? null : describeComponent(c.id, c.name));
                    if (!same && c.representation === 'interior-rebuild' && mode === 'closed') setMode('cutaway');
                  }}
                >
                  <span>{c.name}</span>
                  <span className="mono muted">×{c.qty}</span>
                </button>
              ))}
            </div>
            <label className="check" style={{ marginTop: 10 }}>
              <input type="checkbox" checked={isolate} disabled={!selected} onChange={(e) => setIsolate(e.target.checked)} />
              Isolate selected component
            </label>
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button className="tool" onClick={reset} title="R">Reset</button>
          <button className="tool" disabled={!stage || loading || failed} onClick={screenshot}>Screenshot</button>
          <button className="tool" onClick={fullscreen} title="F">Full screen</button>
          {productSpec && <Link className="tool" href={productSpec.route}>Product page</Link>}
        </div>

        <div className="small muted">
          <p style={{ marginBottom: 6 }}><b>Representation</b></p>
          <div className="legend" style={{ display: 'grid', gap: 4 }}>
            <span><i style={{ background: 'var(--cyan)' }} />Supplied 3D model geometry</span>
            <span><i style={{ background: 'var(--amber)' }} />Rebuilt interior — indicative arrangement from supplier layouts</span>
            <span><i style={{ background: 'var(--steel)', height: 1, borderTop: '1px dashed' }} />Conceptual — no supplied geometry</span>
          </div>
          <p style={{ marginTop: 10 }}>Keys: 1–6 views · I interior · H hotspots · R reset · F full screen</p>
        </div>
      </aside>

      <div className="viewer" ref={ref}>
        {(manual || error || failed) && <div className="viewer-message"><img src="/images/msai-modular-4mw-system-960.webp" alt="MSAI Modular reference system" style={{ background: imageBackdrop('/images/msai-modular-4mw-system') }} /><p>{manual ? "Load the interactive model when ready." : "The 3D model is unavailable. Select another model or use the product pages."}</p>{(manual || error) && <button className="btn" onClick={activate}>{manual ? "Load 3D explorer" : "Retry 3D"}</button>}</div>}
        {loading && !manual && !error && !failed && (
          <div className="loading">
            Loading model…
          </div>
        )}
        <div ref={overlayRef} aria-hidden={!showHotspots}>
          {markers.map((m) =>
            m.kind === 'label' ? (
              <div key={m.id} className="tag3d" ref={(el) => { if (el) markerEls.current.set(m.id, el); else markerEls.current.delete(m.id); }}>
                {m.label}
              </div>
            ) : (
              <button
                key={m.id}
                className={`hotspot ${m.hotspot!.representation}`}
                ref={(el) => { if (el) markerEls.current.set(m.id, el); else markerEls.current.delete(m.id); }}
                aria-label={m.hotspot!.label}
                aria-expanded={picked?.title === m.hotspot!.label}
                onClick={() => {
                  const h = m.hotspot!;
                  const specs = productSpec?.specs.filter((s) => h.specIds.includes(s.id)) ?? [];
                  setPicked({ title: h.label, representation: h.representation, detail: h.detail, specs, component: productSpec?.components.find((c) => c.id === h.componentId) });
                  if (h.componentId) setSelected(h.componentId);
                }}
              >
                {m.label}
              </button>
            ),
          )}
        </div>
        {picked && (
          <div className="info-card" role="dialog" aria-label={picked.title}>
            <button className="close" onClick={() => setPicked(null)} aria-label="Close">×</button>
            <span className="kicker mono small accent">{picked.representation ? REP_LABEL[picked.representation] ?? picked.representation : 'Component'}</span>
            <h3>{picked.title}</h3>
            {picked.component && picked.component.name !== picked.title && <p className="small muted">{picked.component.name} · qty {picked.component.qty}</p>}
            {picked.detail && <p className="small">{picked.detail}</p>}
            {picked.component && picked.detail !== picked.component.description && <p className="small">{picked.component.description}</p>}
            {picked.specs && picked.specs.length > 0 && (
              <table>
                <tbody>
                  {picked.specs.map((s) => (
                    <tr key={s.id}>
                      <td>{s.label}</td>
                      <td>
                        {s.display} <span className={`badge ${s.basis}`}>{BASIS_LABEL[s.basis]}</span>
                        {s.status === 'supplier-to-confirm' && <span className="note">{STATUS_LABEL[s.status]}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {picked.inspect && (
              <button className="btn sm" style={{ marginTop: 12 }} onClick={() => selectTarget(picked.inspect!)}>
                Inspect interior
              </button>
            )}
          </div>
        )}
        <div className="sr-only" role="status" aria-live="polite">{status}</div>
      </div>
    </div>
  );
}

const FLOW_COLOURS: Record<FlowKind, string> = {
  fuel: '#E8B23A',
  generation: '#00B8E8',
  protected: '#F59E0B',
  coolingSupply: '#3B82F6',
  coolingReturn: '#EF4444',
  data: '#22C55E',
  telemetry: '#E2E8F0',
};
const FLOW_LABELS: Record<FlowKind, string> = {
  fuel: 'Gas supply',
  generation: 'SOFC generation',
  protected: 'Protected distribution',
  coolingSupply: 'Cooling supply',
  coolingReturn: 'Cooling return',
  data: 'Data / fibre',
  telemetry: 'Telemetry (simulated)',
};
