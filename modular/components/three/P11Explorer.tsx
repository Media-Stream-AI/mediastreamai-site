'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { P11_ASSETS } from '@/lib/spec/p11';

/** P11 digital twin (design data, no telemetry). Node extras carry module, system and assembly stage. */
const MODEL_URL = '/models/p11-twin.glb';

export const MODEL_LABELS = {
  'system-2mw': '2 MW IT system (one cell)', 'system-4mw': '4 MW IT system (two cells)',
  gpu: 'GPU POD', cooling: 'Cooling POD', power: 'Power POD (train A)', sofc: 'SOFC Generation POD (1 MW)', heat: 'Heat rejection plant',
} as const;
export type P11Model = keyof typeof MODEL_LABELS;

const POSTER: Record<P11Model, string> = {
  'system-2mw': P11_ASSETS.system2, 'system-4mw': P11_ASSETS.system4, gpu: P11_ASSETS.gpu,
  cooling: P11_ASSETS.cooling, power: P11_ASSETS.power, sofc: P11_ASSETS.sofc, heat: P11_ASSETS.heat,
};

const CELL = ['GPU rack module', 'GPU upper gallery', 'Wet service module', 'Wet module upper pipe section', 'Power train A MV and transformer', 'Power train A UPS and LV', 'Power train A battery', 'Power train B MV and transformer', 'Power train B UPS and LV', 'Power train B battery', 'Site interconnect', 'Fuel cell enclosure 1 MW'];
const MODULES: Record<P11Model, readonly string[]> = {
  'system-2mw': CELL, 'system-4mw': CELL,
  gpu: ['GPU rack module', 'GPU upper gallery'],
  cooling: ['Wet service module', 'Wet module upper pipe section'],
  power: ['Power train A MV and transformer', 'Power train A UPS and LV', 'Power train A battery'],
  sofc: ['Fuel cell enclosure 1 MW'],
  heat: ['Zone cooling plant'],
};

/** Colour follows system, as in the P11 twin (secondary return recoloured for the brand palette). */
const SYSTEM_COLOUR: Record<string, string> = {
  frame: '#8d99a6', shell: '#c9d3dc', rack: '#24364b', net: '#4a6076', buswayA: '#1f77d0', buswayB: '#e8891c',
  pipeSS: '#12a5a5', pipeSR: '#e0523f', pipePS: '#2e9e48', pipePR: '#b7a21a', cdu: '#3d8b8b', air: '#9bbcd9',
  duct: '#a9c6de', mv: '#5b6f2f', tx: '#6d7a45', ups: '#2f5f9e', lv: '#41729f', bat: '#2b7a5b', dc: '#c2761b',
  fc: '#8a5a44', gas: '#d8b400', exh: '#6e6e6e', heat: '#c4558a', water: '#4aa3df', ctl: '#555a66', tray: '#b0b7bf', trim: '#aab5c0',
};

const STAGES = ['Base frames and columns', 'GPU rack module fit out', 'Wet module equipment', 'Upper gallery, busways and feeders', 'Secondary headers and branches', 'Wet upper section and primary pipes', 'Power train MV and transformer', 'Power train UPS and low voltage', 'Battery sections', 'Fuel cell enclosure', 'Zone plant: cooling and room air', 'Loose spools and site interconnections'];

type Extras = { module?: string; system?: string; stage?: number; name?: string };

export default function P11Explorer({ initialModel }: { initialModel: P11Model }) {
  const [model, setModel] = useState<P11Model>(initialModel);
  const [loaded, setLoaded] = useState(false);
  const [stage, setStage] = useState(0);
  const [picked, setPicked] = useState('');
  const [error, setError] = useState('');
  const mount = useRef<HTMLDivElement>(null);
  const stageRef = useRef(0);
  const applyStage = useRef<(s: number) => void>(() => {});

  useEffect(() => { stageRef.current = stage; applyStage.current(stage); }, [stage]);

  useEffect(() => {
    if (!loaded || !mount.current) return;
    const el = mount.current;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); }
    catch { const f = requestAnimationFrame(() => setError('Interactive 3D is unavailable on this device. The P11 twin views remain available.')); return () => cancelAnimationFrame(f); }
    let disposed = false;
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b1626);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-label', MODEL_LABELS[model] + ': interactive P11 digital twin');
    const camera = new THREE.PerspectiveCamera(40, 1, .05, 2000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    scene.add(new THREE.HemisphereLight(0xeafaff, 0x202634, 2.2));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(30, 60, 40); scene.add(sun);
    const root = new THREE.Group(); scene.add(root);
    const meshes: THREE.Mesh[] = [];
    const materials = new Map<string, THREE.MeshStandardMaterial>();
    let grid: THREE.GridHelper | null = null;
    const mat = (system: string) => {
      let m = materials.get(system);
      if (!m) { m = new THREE.MeshStandardMaterial({ color: SYSTEM_COLOUR[system] ?? '#8d99a6', roughness: .55, metalness: .15 }); materials.set(system, m); }
      return m;
    };
    applyStage.current = (s: number) => { for (const m of meshes) m.visible = !s || ((m.userData as Extras).stage ?? 0) <= s; };

    const loader = new GLTFLoader();
    loader.load(MODEL_URL, gltf => {
      if (disposed) return;
      const keep = new Set(MODULES[model]);
      const cell = new THREE.Group();
      gltf.scene.traverse(o => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const x = (mesh.userData ?? {}) as Extras;
        if (!x.module || !keep.has(x.module)) return;
        const copy = new THREE.Mesh(mesh.geometry, mat(x.system ?? 'frame'));
        mesh.updateWorldMatrix(true, false);
        copy.applyMatrix4(mesh.matrixWorld);
        copy.userData = x;
        cell.add(copy); meshes.push(copy);
      });
      root.add(cell);
      if (model === 'system-4mw') {
        const second = cell.clone(true); second.position.z = -24.5; root.add(second);
        second.traverse(o => { if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh); });
      }
      const box = new THREE.Box3().setFromObject(root);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const extent = Math.max(size.x, size.y, size.z, 1);
      camera.position.copy(center).add(new THREE.Vector3(extent * .5, extent * .4, extent * .62));
      camera.far = extent * 20; camera.updateProjectionMatrix();
      controls.target.copy(center); controls.minDistance = extent * .1; controls.maxDistance = extent * 4; controls.update();
      grid = new THREE.GridHelper(extent * 3, Math.round(extent * 3), 0x32516a, 0x1a2b3c);
      grid.position.set(center.x, box.min.y - .02, center.z); scene.add(grid);
      applyStage.current(stageRef.current);
    }, undefined, () => { if (!disposed) setError('The P11 twin could not be loaded. The twin views remain available.'); });

    const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2(); let down: [number, number] = [0, 0];
    const onDown = (e: PointerEvent) => { down = [e.clientX, e.clientY]; };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 4) return;
      const r = renderer.domElement.getBoundingClientRect();
      ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const hit = ray.intersectObjects(meshes.filter(m => m.visible), false)[0];
      const x = hit ? hit.object.userData as Extras : null;
      setPicked(x ? `${x.name ?? 'Item'} · ${x.module ?? ''}` : '');
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);
    function resize() { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    const ro = new ResizeObserver(resize); ro.observe(el); resize();
    let frame = 0; const draw = () => { controls.update(); renderer.render(scene, camera); frame = requestAnimationFrame(draw); }; draw();
    const clearError = requestAnimationFrame(() => setError(''));
    return () => {
      disposed = true; cancelAnimationFrame(frame); cancelAnimationFrame(clearError); ro.disconnect(); controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown); renderer.domElement.removeEventListener('pointerup', onUp);
      const geos = new Set<THREE.BufferGeometry>(); meshes.forEach(m => geos.add(m.geometry)); geos.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      if (grid) { grid.geometry.dispose(); (Array.isArray(grid.material) ? grid.material : [grid.material]).forEach(m => m.dispose()); }
      applyStage.current = () => {};
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, [loaded, model]);

  return <div className="card" style={{ padding: 16 }}>
    <div className="actions" style={{ marginTop: 0, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
      <label>Model <select value={model} onChange={e => { setModel(e.target.value as P11Model); setPicked(''); }}>{Object.entries(MODEL_LABELS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>Assembly step <input type="range" min={0} max={STAGES.length} value={stage} onChange={e => setStage(+e.target.value)} aria-valuetext={stage ? `Step ${stage}: ${STAGES[stage - 1]}` : 'Complete assembly'} /></label>
      <button type="button" className="btn ghost sm" onClick={() => { setLoaded(v => !v); setError(''); setPicked(''); }}>{loaded ? 'Close 3D explorer' : 'Load 3D explorer'}</button>
    </div>
    <p className="small" style={{ margin: '0 0 12px' }}>{stage ? `Step ${stage} of ${STAGES.length}: ${STAGES[stage - 1]}` : 'Complete assembly'}{picked ? ` · Selected: ${picked}` : ''}</p>
    {loaded && !error ? <div ref={mount} style={{ width: '100%', height: 'clamp(300px,58vh,620px)', overflow: 'hidden', touchAction: 'none' }} /> : <img src={POSTER[model] + '-1536.webp'} alt={MODEL_LABELS[model] + ', P11 digital twin view'} width={1536} height={864} style={{ width: '100%', height: 'auto' }} />}
    {error && <p role="status" className="small">{error}</p>}
    <p className="small muted" style={{ margin: '12px 0 0' }}>{loaded ? 'Drag to orbit, pinch or scroll to zoom, tap an item to identify it. Use the step slider to run the assembly sequence.' : 'Load the interactive digital twin when ready (about 1 MB).'} P11 design data. Equipment envelopes are placeholders until certified OEM data replaces them; no live telemetry.</p>
  </div>;
}
