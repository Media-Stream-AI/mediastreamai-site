"use client";
// Home-page MSAI Modular section: the 4 MW reference system rendered live in
// three.js (same models and layout as modular.mediastreamai.com, via the
// byte-identical copy in lib/modular), with the headline figures computed from
// the shared specification registry and calculation library.
//
// The canvas is decorative and non-interactive (it never captures scroll or
// touch); it mounts only when near the viewport, pauses off-screen, and falls
// back to a static render when WebGL is unavailable or the models fail.
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Box, Cpu, Flame, Gauge, SlidersHorizontal, Zap } from "lucide-react";
import Reveal from "../Reveal";
import { SYSTEMS, CONSTANTS } from "../../lib/modular/spec/registry";
import { facilityDemandMw, installedItMw, sofcGenerationMw, supplementaryMw, round } from "../../lib/modular/calc/engineering";
import type { Stage } from "../../lib/modular/three/stage";
import type { SystemBuild } from "../../lib/modular/three/system";

const MODULAR = "https://modular.mediastreamai.com";
const CYAN = "#00B8E8";

// Gate C reference figures, computed rather than typed.
const it4 = installedItMw(16, 4); // 3.76 MW
const gen4 = sofcGenerationMw(8); // 4 MW
const facLo = facilityDemandMw(it4, 1.15);
const facHi = facilityDemandMw(it4, 1.2);
const supLo = Math.round(supplementaryMw(facLo, gen4) * 1000);
const supHi = Math.round(supplementaryMw(facHi, gen4) * 1000);

const FIGURES = [
  { k: "2 MW / 4 MW", v: "Reference system configurations" },
  { k: `${CONSTANTS.gpuRackKw} kW`, v: "Maximum per GPU rack" },
  { k: "≥ 58%", v: "SOFC electrical efficiency (LHV, nameplate)" },
  { k: "1.15–1.20", v: "Target PUE (design target)" },
];

const POINTS = [
  { icon: Flame, label: `${SYSTEMS["4mw"].sofcArrays} × 2 MW SOFC arrays: ${gen4} MW AC on-site generation` },
  { icon: Zap, label: "4.8 MW IT Power POD: UPS, lithium battery storage and switchgear" },
  { icon: Cpu, label: `${SYSTEMS["4mw"].gpuPods} × GPU PODs: ${round(it4, 2)} MW IT, direct liquid cooling` },
  { icon: Gauge, label: `${round(facLo, 3)}–${round(facHi, 3)} MW facility demand at target PUE: ${supLo}–${supHi} kW supplementary supply` },
];

const LEGEND = [
  { c: "#E8B23A", l: "Fuel" },
  { c: CYAN, l: "Generation" },
  { c: "#F59E0B", l: "Protected power" },
  { c: "#3B82F6", l: "Cooling supply" },
  { c: "#EF4444", l: "Cooling return" },
  { c: "#22C55E", l: "Data" },
];

function ModularCanvas() {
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
    let build: SystemBuild | null = null;
    let removeFrame: (() => void) | null = null;

    const start = async () => {
      try {
        const [stageMod, modelsMod, systemMod, THREE] = await Promise.all([
          import("../../lib/modular/three/stage"),
          import("../../lib/modular/three/models"),
          import("../../lib/modular/three/system"),
          import("three"),
        ]);
        if (disposed || !stageMod.hasWebGL()) return;
        modelsMod.setModelBaseUrl("/modular/models");
        stage = new stageMod.Stage(el, { background: null, grid: true, autoRotate: false, enablePan: false, clampPolar: true, maxPixelRatio: 1.5, interactive: false });
        build = await systemMod.buildSystem("4mw", { flows: true, interiors: false });
        if (disposed) {
          build.dispose();
          stage.dispose();
          return;
        }
        stage.content.add(build.group);
        stage.frame(build.group, "iso", false);
        const c = build.bounds.getCenter(new THREE.Vector3());
        const span = build.bounds.getSize(new THREE.Vector3()).x;
        // Scroll-driven camera: as the section crosses the viewport the camera sweeps around the
        // system and dollies in. No autorotate or flow animation, so a frame is drawn only when
        // the page scrolls and an idle page costs nothing.
        const s = stage;
        const pos = new THREE.Vector3();
        const tgt = new THREE.Vector3(c.x + span * 0.02, 1.5, c.z);
        let lastP = -1;
        const apply = () => {
          const r = el.getBoundingClientRect();
          const vh = window.innerHeight || 1;
          const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
          const q = Math.round(p * 1000) / 1000;
          if (q === lastP) return;
          lastP = q;
          const a = -0.55 + q * 1.1; // radians around the vertical axis
          const d = span * (1.0 - q * 0.28);
          pos.set(c.x + Math.sin(a) * d, span * (0.38 - q * 0.14), c.z + Math.cos(a) * d);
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
      if (build && stage) stage.content.remove(build.group);
      build?.dispose();
      stage?.dispose();
    };
  }, []);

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
          src="/modular/msai-modular-4mw-system-1600.webp"
          srcSet="/modular/msai-modular-4mw-system-960.webp 960w, /modular/msai-modular-4mw-system-1600.webp 1600w"
          sizes="(min-width: 1024px) 50vw, 100vw"
          alt="MSAI Modular 4 MW system: two SOFC arrays, a 4.8 MW IT Power POD and two GPU PODs."
          className="absolute inset-0 h-full w-full object-contain"
          loading="lazy"
          decoding="async"
        />
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden flex-wrap sm:flex gap-x-4 gap-y-1 bg-gradient-to-t from-[#071426] via-[#071426]/80 to-transparent px-4 pb-3 pt-8 text-[11px] uppercase tracking-widest text-white/70">
        {ready ? (
          LEGEND.map((x) => (
            <span key={x.l} className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-4 rounded-full" style={{ background: x.c }} />
              {x.l}
            </span>
          ))
        ) : (
          <span>MSAI Modular · 4 MW reference system</span>
        )}
      </div>
    </div>
  );
}

export default function ModularShowcase() {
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
                  liquid-cooled GPU PODs delivered together as 2 MW or 4 MW systems.{" "}
                  <span className="text-mist">Initial delivery 120 days from order date. Additional 8 MW every 30 days + Delivery.</span>
                </p>
                <ul className="mt-7 space-y-3">
                  {POINTS.map((p) => (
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
                <ModularCanvas />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {FIGURES.map((s) => (
                    <div key={s.v} className="card-night p-3 text-center">
                      <div className="font-display text-base" style={{ color: CYAN }}>{s.k}</div>
                      <div className="mt-1 text-[9px] uppercase tracking-widest text-muted">{s.v}</div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted">
                  Nameplate, design and target values from the MSAI Modular specification registry. Achieved PUE depends on
                  climate, load and site design. <a href={`${MODULAR}/engineering`} target="_blank" rel="noopener noreferrer" className="underline decoration-white/30 underline-offset-2 hover:text-mist">Engineering basis <ArrowRight className="inline h-3 w-3" /></a>
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
