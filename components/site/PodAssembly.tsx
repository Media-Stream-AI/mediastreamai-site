'use client';

// PodAssembly — animated 3D build-up of an MSAI Modular GPU POD.
//
// Loads the real P11 digital-twin GLB (1,105 tagged parts, each carrying its
// assembly stage 1..12 in userData) and plays the build in order: structural
// frame → GPU racks → coolant units → galleries → power trains → fuel cells →
// headers. Parts rise and fade into place stage by stage. Orbit to look around;
// scrub or jump to any stage. Read-only design data — no telemetry.
//
// Uses the installed three@0.187 plus its jsm addons (no CDN, CSP-safe).

import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const MODEL = '/brand/modular/p11-twin.glb';
const SEC_PER_STAGE = 1.5;

// System → branded colour. Keeps the model legible and on-palette.
const SYSTEM_COLOURS: Record<string, number> = {
  frame: 0x8793a8, rack: 0x2443ff, tray: 0xe8b44a,
  cdu: 0x22d3ee, water: 0x22d3ee, pipeSS: 0x22d3ee, pipeSR: 0x38bdf8,
  pipePS: 0x60a5fa, pipePR: 0x818cf8, duct: 0x9fb0c3, air: 0x9fb0c3,
  exh: 0x9fb0c3, heat: 0xf59e0b,
  tx: 0x7c5cff, mv: 0x7c5cff, lv: 0x8b7bff, ups: 0xa78bfa,
  bat: 0x34d399, dc: 0x6ee7b7, buswayA: 0xc084fc, buswayB: 0xd8b4fe,
  fc: 0xc6f833, gas: 0xa3e635,
  ctl: 0x5b6676, trim: 0x6b7686, net: 0x94a3b8,
};
const colourFor = (sys: string) => SYSTEM_COLOURS[sys] ?? 0x6b7686;

// Legend groups (label → representative colour).
const LEGEND: [string, number][] = [
  ['Steel frame', 0x8793a8], ['GPU racks', 0x2443ff], ['Cooling', 0x22d3ee],
  ['Power trains', 0x7c5cff], ['Batteries', 0x34d399], ['Fuel cells', 0xc6f833],
  ['Cable tray', 0xe8b44a], ['Controls', 0x5b6676],
];

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

type StageInfo = { stage: number; label: string; count: number };

export default function PodAssembly() {
  const mountRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);          // 0 .. totalStages
  const playingRef = useRef(true);
  const interactingRef = useRef(false);
  const apiRef = useRef<{ setProgress: (p: number) => void } | null>(null);

  const [ready, setReady] = useState(false);
  const [stages, setStages] = useState<StageInfo[]>([]);
  const [active, setActive] = useState(0);   // 0 = empty site, 1..N building
  const [playing, setPlaying] = useState(true);
  const totalRef = useRef(0);

  const togglePlay = useCallback(() => {
    const next = !playingRef.current;
    // if finished, restart on play
    if (next && progressRef.current >= totalRef.current) progressRef.current = 0;
    playingRef.current = next;
    setPlaying(next);
  }, []);

  const restart = useCallback(() => {
    progressRef.current = 0;
    playingRef.current = true;
    setPlaying(true);
  }, []);

  const jumpTo = useCallback((stage: number) => {
    // show the model built up to the end of `stage`
    progressRef.current = stage;
    playingRef.current = false;
    setPlaying(false);
    apiRef.current?.setProgress(stage);
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const group = new THREE.Group();          // model (we spin this)
    scene.add(group);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 2000);
    const renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.3 : 1.8));
    renderer.shadowMap.enabled = !small;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    // Lighting — cool studio.
    const hemi = new THREE.HemisphereLight(0xdfe8f5, 0x10151f, 1.1);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(18, 26, 14);
    key.castShadow = !small;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1; key.shadow.camera.far = 120;
    const sc = key.shadow.camera as THREE.OrthographicCamera;
    sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22;
    key.shadow.bias = -0.0004;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x2443ff, 0.5);
    fill.position.set(-16, 10, -12);
    scene.add(fill);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 8;
    controls.maxDistance = 90;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.addEventListener('start', () => { interactingRef.current = true; });
    controls.addEventListener('end', () => { interactingRef.current = false; });

    // Ground shadow catcher.
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.ShadowMaterial({ opacity: 0.28 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    type Part = { mesh: THREE.Mesh; stage: number; finalY: number; order: number; mat: THREE.MeshStandardMaterial };
    let parts: Part[] = [];
    let stageOf: Record<number, Part[]> = {};
    let disposed = false;
    let raf = 0;
    const clock = new THREE.Clock();

    const applyProgress = (P: number) => {
      const drop = 2.2;
      for (const st in stageOf) {
        const s = Number(st);
        const list = stageOf[s];
        const n = list.length;
        const a = Math.min(Math.max(P - (s - 1), 0), 1);   // 0..1 across this stage
        for (const part of list) {
          const frac = n > 1 ? part.order / (n - 1) : 0;
          const tp = Math.min(Math.max((a - 0.4 * frac) / 0.6, 0), 1);
          const e = easeOutCubic(tp);
          if (tp <= 0) { part.mesh.visible = false; continue; }
          part.mesh.visible = true;
          part.mesh.position.y = part.finalY + (1 - e) * drop;
          const m = part.mat;
          if (tp < 1) { m.transparent = true; m.opacity = e; }
          else if (m.transparent) { m.transparent = false; m.opacity = 1; }
        }
      }
    };
    apiRef.current = { setProgress: applyProgress };

    const loader = new GLTFLoader();
    loader.load(MODEL, (gltf) => {
      if (disposed) return;
      const root = gltf.scene;

      // Collect meshes, clone materials, colour by system.
      const stageCounts: Record<number, number> = {};
      const stageModule: Record<number, Record<string, number>> = {};
      root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!(mesh as THREE.Mesh).isMesh) return;
        const ex = mesh.userData || {};
        const stage = Number(ex.stage) || 1;
        const sys = String(ex.system || 'trim');
        const base = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        const mat = new THREE.MeshStandardMaterial({
          color: colourFor(sys),
          metalness: sys === 'frame' || sys === 'tray' ? 0.7 : 0.35,
          roughness: sys === 'rack' ? 0.35 : 0.6,
        });
        if (sys === 'rack') { mat.emissive = new THREE.Color(0x12236b); mat.emissiveIntensity = 0.6; }
        if (sys === 'fc') { mat.emissive = new THREE.Color(0x3a4d12); mat.emissiveIntensity = 0.4; }
        if (base && (base as THREE.Material).dispose) (base as THREE.Material).dispose();
        mesh.material = mat;
        mesh.castShadow = !small;
        mesh.receiveShadow = false;
        stageCounts[stage] = (stageCounts[stage] || 0) + 1;
        stageModule[stage] = stageModule[stage] || {};
        const mod = String(ex.module || 'module');
        stageModule[stage][mod] = (stageModule[stage][mod] || 0) + 1;
        parts.push({ mesh, stage, finalY: mesh.position.y, order: 0, mat });
      });

      group.add(root);

      // Centre on ground, frame camera.
      const box = new THREE.Box3().setFromObject(root);
      const centre = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      root.position.x -= centre.x;
      root.position.z -= centre.z;
      root.position.y -= box.min.y;              // sit on ground
      // recompute finalY after shift
      for (const p of parts) p.finalY = p.mesh.position.y;

      // Fit the bounding sphere to the viewport (both axes).
      const sphere = new THREE.Box3().setFromObject(root).getBoundingSphere(new THREE.Sphere());
      const r = sphere.radius;
      const vFov = (camera.fov * Math.PI) / 180;
      const aspect = camera.aspect || 1.8;
      const fitH = r / Math.sin(vFov / 2);
      const fitW = r / Math.sin(Math.atan(Math.tan(vFov / 2) * aspect));
      const dist = Math.max(fitH, fitW) * 0.62;
      const cy = size.y * 0.55;
      camera.position.set(dist * 0.62, cy + dist * 0.24, dist * 0.6);
      controls.target.set(0, cy, 0);
      controls.update();

      // Group & order parts per stage (by distance from centre → grows outward).
      stageOf = {};
      for (const p of parts) (stageOf[p.stage] ||= []).push(p);
      const stageList: StageInfo[] = [];
      Object.keys(stageOf).map(Number).sort((a, b) => a - b).forEach((s) => {
        const list = stageOf[s];
        list.sort((a, b) =>
          (a.mesh.position.x ** 2 + a.mesh.position.z ** 2) - (b.mesh.position.x ** 2 + b.mesh.position.z ** 2));
        list.forEach((p, i) => { p.order = i; });
        // dominant module → label
        const mods = stageModule[s] || {};
        const top = Object.entries(mods).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Modules';
        stageList.push({ stage: s, label: top, count: stageCounts[s] || list.length });
      });
      totalRef.current = stageList.length;
      setStages(stageList);

      // initial state
      if (reduce) { progressRef.current = stageList.length; playingRef.current = false; setPlaying(false); }
      applyProgress(progressRef.current);
      setReady(true);
    }, undefined, (err) => { console.error('POD GLB load failed', err); });

    const onResize = () => {
      const w = mount.clientWidth, h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);
    onResize();

    let lastStage = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (playingRef.current && totalRef.current > 0) {
        progressRef.current = Math.min(progressRef.current + dt / SEC_PER_STAGE, totalRef.current);
        applyProgress(progressRef.current);
        if (progressRef.current >= totalRef.current) { playingRef.current = false; setPlaying(false); }
      }
      // gentle auto-orbit while building and not touched
      if (playingRef.current && !interactingRef.current) group.rotation.y += dt * 0.12;
      const cur = Math.min(Math.ceil(progressRef.current), totalRef.current);
      if (cur !== lastStage) { lastStage = cur; setActive(cur); }
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if ((m as THREE.Mesh).isMesh) {
          m.geometry?.dispose();
          const mat = m.material as THREE.Material | THREE.Material[];
          Array.isArray(mat) ? mat.forEach((x) => x.dispose()) : mat?.dispose();
        }
      });
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  const activeInfo = stages.find((s) => s.stage === active);

  return (
    <div className="relative w-full overflow-hidden rounded-3xl border border-hair bg-[radial-gradient(130%_100%_at_50%_0%,#0d1526_0%,#05070d_70%)]">
      {/* Canvas */}
      <div ref={mountRef} className="h-[460px] w-full md:h-[620px]" aria-label="Interactive 3D model of an MSAI Modular GPU POD assembling stage by stage" />

      {/* Loading */}
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-ice-muted">
          Loading the POD model…
        </div>
      )}

      {/* Top-left: title + honesty label */}
      <div className="pointer-events-none absolute left-4 top-4 max-w-[60%]">
        <p className="font-display text-sm tracking-wide text-mist">MSAI MODULAR · P11 GPU POD</p>
        <p className="mt-0.5 text-[11px] leading-tight text-muted">Design data. Not released for construction. No live telemetry.</p>
      </div>

      {/* Top-right: legend */}
      {ready && (
        <div className="pointer-events-none absolute right-4 top-4 hidden grid-cols-2 gap-x-4 gap-y-1 rounded-xl border border-hair/60 bg-night-900/60 p-3 backdrop-blur-sm sm:grid">
          {LEGEND.map(([label, c]) => (
            <span key={label} className="flex items-center gap-1.5 text-[11px] text-ice-muted">
              <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: `#${c.toString(16).padStart(6, '0')}` }} />
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Caption: current stage */}
      {ready && (
        <div className="pointer-events-none absolute bottom-24 left-4 right-4 md:bottom-28">
          <p className="text-[11px] uppercase tracking-[0.2em] text-cyan">
            {active === 0 ? 'Ready' : active >= totalRef.current ? `Complete · ${totalRef.current} stages` : `Stage ${active} of ${totalRef.current}`}
          </p>
          <p className="mt-1 font-display text-2xl leading-tight text-mist md:text-3xl">
            {active === 0 ? 'Watch a POD come together' : active >= totalRef.current ? 'A complete GPU POD' : activeInfo ? `Installing: ${activeInfo.label}` : ''}
          </p>
          {activeInfo && active > 0 && active < totalRef.current && (
            <p className="mt-0.5 text-sm text-ice-muted">{activeInfo.count} components</p>
          )}
        </div>
      )}

      {/* Controls */}
      {ready && (
        <div className="absolute bottom-4 left-4 right-4">
          <div className="flex items-center gap-3">
            <button onClick={togglePlay} className="btn-glow shrink-0 px-4 py-2 text-sm" aria-label={playing ? 'Pause' : 'Play'}>
              {playing ? 'Pause' : active >= totalRef.current ? 'Replay' : 'Play'}
            </button>
            <button onClick={restart} className="btn-ghost shrink-0 px-3 py-2 text-sm">Restart</button>
            <input
              type="range" min={0} max={totalRef.current} step={0.02}
              value={active >= totalRef.current && !playing ? totalRef.current : undefined}
              defaultValue={0}
              onChange={(e) => { const v = parseFloat(e.target.value); progressRef.current = v; playingRef.current = false; setPlaying(false); apiRef.current?.setProgress(v); setActive(Math.ceil(v)); }}
              className="h-1 w-full cursor-pointer appearance-none rounded-full bg-hair accent-cyan"
              aria-label="Scrub assembly"
            />
          </div>
          {/* stage chips */}
          <div className="mt-3 hidden flex-wrap gap-1.5 md:flex">
            {stages.map((s) => (
              <button key={s.stage} onClick={() => jumpTo(s.stage)}
                className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${active >= s.stage ? 'border-cyan/50 bg-cyan/10 text-cyan' : 'border-hair text-muted hover:text-mist'}`}>
                {s.stage}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
