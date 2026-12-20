"use client";
// Corporate homepage: current P05 design basis and shared candidate geometry.
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Box, Cpu, Flame, Gauge, SlidersHorizontal, Zap } from "lucide-react";
import Reveal from "../Reveal";
import { P05, P05_SYSTEMS, P05_NOTE } from "../../lib/modular/spec/p05";
import type { Stage } from "../../lib/modular/three/stage";
import type { Group, BoxGeometry, MeshStandardMaterial } from "three";

const MODULAR = "https://modular.mediastreamai.com";
const CYAN = "#00B8E8";
const COLORS: Record<string, number> = {
  frame: 0x223548, panel: 0x5e6d79, deck: 0x2d4355, rack: 0x172e46,
  management: 0x006d94, CDU: 0x9eaeb9, air: 0xa8b5bf, SOFC: 0xd9e0e4,
  UPS: 0x273c53, switchgear: 0x344e62, battery: 0x64788b,
  cooler: 0xbccad1, plant: 0x80939f, source: 0x768c99,
};

function ModularCanvas({ blocks }: { blocks: 1 | 2 }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    if (window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 900px), (pointer: coarse)').matches ||
      nav.connection?.saveData || (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4) ||
      (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency < 4)) return;
    let disposed = false;
    let stage: Stage | null = null;
    let group: Group | null = null;
    let geometry: BoxGeometry | null = null;
    const materials = new Map<string, MeshStandardMaterial>();
    let removeFrame: (() => void) | null = null;

    const start = async () => {
      try {
        const [stageMod, geometryMod, THREE] = await Promise.all([
          import("../../lib/modular/three/stage"),
          import("../../lib/modular/spec/p05-visual-geometry"),
          import("three"),
        ]);
        if (disposed || !stageMod.hasWebGL()) return;
        stage = new stageMod.Stage(el, { background: "#071426", grid: true, autoRotate: false, enablePan: false, clampPolar: true, maxPixelRatio: 1.5, interactive: false });
        geometry = new THREE.BoxGeometry(1, 1, 1);
        group = new THREE.Group();
        for (const [block, , kind, x, y, z, l, w, h] of geometryMod.VISUAL_PARTS) {
          if (block > blocks) continue;
          let material = materials.get(kind);
          if (!material) {
            material = new THREE.MeshStandardMaterial({ color: COLORS[kind] ?? 0x667f8f, roughness: 0.62, metalness: 0.2 });
            materials.set(kind, material);
          }
          const mesh = new THREE.Mesh(geometry, material);
          mesh.position.set(x + l / 2, z + h / 2, -y - w / 2);
          mesh.scale.set(l, h, w);
          group.add(mesh);
        }
        stage.content.add(group);
        stage.frame(group, "iso", false);
        const bounds = new THREE.Box3().setFromObject(group);
        const c = bounds.getCenter(new THREE.Vector3());
        const size = bounds.getSize(new THREE.Vector3());
        const span = Math.max(size.x, size.z, 1);
        // Scroll-driven camera: as the section crosses the viewport the camera sweeps around the
        // system and dollies in. No autorotate or flow animation, so a frame is drawn only when
        // the page scrolls and an idle page costs nothing.
        const s = stage;
        const pos = new THREE.Vector3();
        const tgt = c.clone();
        let lastP = -1;
        const apply = () => {
          const r = el.getBoundingClientRect();
          const vh = window.innerHeight || 1;
          const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
          const q = Math.round(p * 1000) / 1000;
          if (q === lastP) return;
          lastP = q;
          const a = -0.55 + q * 1.1; // radians around the vertical axis
          const d = span * (1.45 - q * 0.25);
          pos.set(c.x + Math.sin(a) * d, c.y + span * (0.7 - q * 0.15), c.z + Math.cos(a) * d);
          s.flyTo(pos, tgt, false);
        };
        let raf = 0;
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; apply(); }); };
        apply();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        removeFrame = () => {
          cancelAnimationFrame(raf);
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", onScroll);
        };
        stage.addContextLostListener(() => setReady(false));
        stage.invalidate();
        setReady(true);
      } catch (e) {
        console.error("[modular-showcase] 3D unavailable, showing static render", e);
      }
    };

    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io?.disconnect();
          void start();
        }
      }, { rootMargin: "300px" });
      io.observe(el);
    } else void start();

    return () => {
      disposed = true;
      io?.disconnect();
      removeFrame?.();
      if (group && stage) stage.content.remove(group);
      geometry?.dispose();
      materials.forEach(material => material.dispose());
      stage?.dispose();
    };
  }, [blocks]);

  return (
    <div
      data-modular-canvas
      className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/10 sm:aspect-[16/10]"
      // Until the 3D is live the panel takes the render's own studio colours, so the light
      // image never sits as a bright rectangle on the dark page.
      style={{ background: ready ? "#071426" : "linear-gradient(180deg, #dadfe8 0%, #b8bbc2 50%, #d1d3dc 100%)" }}
    >
      <div ref={ref} className="absolute inset-0" aria-hidden="true" />
      {!ready && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/modular/msai-modular-p05-${blocks * 2}mw-it-system-1536.webp`}
          srcSet={`/modular/msai-modular-p05-${blocks * 2}mw-it-system-960.webp 960w, /modular/msai-modular-p05-${blocks * 2}mw-it-system-1536.webp 1536w`}
          sizes="(min-width: 1024px) 50vw, 100vw"
          alt={`MSAI Modular P05 ${blocks * 2} MW IT system candidate visualisation with independent power and fuel-cell structures.`}
          className="absolute inset-0 h-full w-full object-contain"
          loading="lazy"
          decoding="async"
        />
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden flex-wrap sm:flex gap-x-4 gap-y-1 bg-gradient-to-t from-[#071426] via-[#071426]/80 to-transparent px-4 pb-3 pt-8 text-[11px] uppercase tracking-widest text-white/70">
        <span>MSAI Modular · P05 · {blocks * 2} MW IT · {ready ? "Candidate 3D geometry" : "Design visualisation"}</span>
      </div>
    </div>
  );
}

export default function ModularShowcase() {
  const [blocks, setBlocks] = useState<1 | 2>(2);
  const system = P05_SYSTEMS[blocks - 1];
  const figures = [
    { k: `${system.itMw} MW`, v: "IT design capacity" },
    { k: `${P05.gpuRackKw} kW`, v: "GPU rack design load" },
    { k: `${system.sofcMw} MW`, v: "SOFC installed nameplate" },
    { k: P05.pueTarget.toFixed(2), v: "Target PUE" },
  ];
  const points = [
    { icon: Flame, label: `${system.sofcUnits} × ${P05.sofcUnitKw} kW SOFC packages: ${system.sofcMw} MW installed generation` },
    { icon: Zap, label: `${system.powerTrains} independent A/B power trains and ${system.batteryEnclosures} grade-level battery enclosures` },
    { icon: Cpu, label: `${system.gpuPods} × GPU compute PODs: ${system.gpuRacks} compute racks, ${system.managementRacks} management racks, direct liquid cooling` },
    { icon: Gauge, label: `${system.targetFacilityMw.toFixed(2)} MW target facility demand; ${system.ceilingFacilityMw.toFixed(2)} MW design ceiling; ${system.screenedMarginMw.toFixed(2)} MW screened source margin at ceiling` },
  ];
  return (
    <section className="relative py-10 md:py-16" aria-labelledby="modular-heading">
      <div className="container-custom">
        <Reveal>
          <div
            className="relative overflow-hidden rounded-3xl border p-4 sm:p-8 md:p-14"
            style={{ borderColor: "rgba(0,184,232,0.22)", background: "linear-gradient(135deg, rgba(0,184,232,0.08), rgba(7,20,38,0.75) 45%, rgba(8,12,18,0.8))" }}
          >
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full blur-3xl" style={{ background: "rgba(0,184,232,0.10)" }} />
            <div className="relative grid items-center gap-10 lg:grid-cols-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip" style={{ borderColor: "rgba(0,184,232,0.3)", color: CYAN, background: "rgba(0,184,232,0.08)" }}>
                    Layers 01–03 · power and compute
                  </span>
                  <span className="chip">MSAI Modular</span>
                </div>
                <h2 id="modular-heading" className="mt-5 font-display text-4xl leading-[0.95] md:text-5xl">
                  Power. Compute.<br />
                  <span style={{ color: CYAN }}>Deploy.</span>
                </h2>
                <p className="mt-5 max-w-xl text-lg text-muted">
                  MSAI Modular is our modular AI data centre infrastructure: on-site fuel-cell generation, protected power and
                  liquid-cooled GPU PODs coordinated as 2 MW or 4 MW IT-load systems under our P05 design basis.{" "}
                  <span className="text-mist">Initial delivery 120 days from order date. Additional 8 MW every 30 days + Delivery.</span>
                </p>
                <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Select IT design capacity">
                  {([1, 2] as const).map((n) => (
                    <button key={n} type="button" aria-pressed={blocks === n} onClick={() => setBlocks(n)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${blocks === n ? "border-cyan-bright bg-cyan-bright/15 text-cyan-bright" : "border-white/20 text-mist hover:border-cyan-bright"}`}>
                      {n * 2} MW IT
                    </button>
                  ))}
                </div>
                <ul className="mt-5 space-y-3" aria-live="polite">
                  {points.map((p) => (
                    <li key={p.label} className="flex items-center gap-3 text-mist">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hair bg-white/5" style={{ color: CYAN }}>
                        <p.icon className="h-4 w-4" />
                      </span>
                      <span className="text-[15px]">{p.label}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
                  <a
                    href={MODULAR}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-base font-semibold text-[#071426] transition hover:brightness-110"
                    style={{ background: CYAN }}
                  >
                    Visit MSAI Modular <ArrowUpRight className="h-5 w-5" />
                  </a>
                  <a href={`${MODULAR}/explorer`} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex items-center gap-2 px-6 py-3 text-base">
                    <Box className="h-4 w-4" /> 3D explorer
                  </a>
                  <a href={`${MODULAR}/configurator`} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex items-center gap-2 px-6 py-3 text-base">
                    <SlidersHorizontal className="h-4 w-4" /> Configure a deployment
                  </a>
                </div>
              </div>
              <div className="space-y-4">
                <ModularCanvas key={blocks} blocks={blocks} />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {figures.map((s) => (
                    <div key={s.v} className="card-night p-3 text-center">
                      <div className="font-display text-base" style={{ color: CYAN }}>{s.k}</div>
                      <div className="mt-1 text-[9px] uppercase tracking-widest text-muted">{s.v}</div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted">
                  {P05_NOTE} Screened source margin assumes two unavailable SOFC units and 10% derating per 2 MW IT block. PUE is a design target. <a href={`${MODULAR}/engineering`} target="_blank" rel="noopener noreferrer" className="underline decoration-white/30 underline-offset-2 hover:text-mist">Engineering basis <ArrowRight className="inline h-3 w-3" /></a>
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
