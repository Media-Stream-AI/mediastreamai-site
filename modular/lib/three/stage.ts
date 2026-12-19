/**
 * Stage — a render-on-demand three.js viewport shared by the hero, product
 * viewers, explorer and configurator.
 *
 *  - Renders only when something changed (controls, animation, invalidate()).
 *  - Pauses when off-screen or the tab is hidden.
 *  - Adaptive pixel ratio: steps down when frames are slow.
 *  - Perspective and orthographic cameras with shared OrbitControls targets.
 *  - High-resolution screenshot export.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type ViewName = 'front' | 'rear' | 'left' | 'right' | 'top' | 'iso';

export interface StageOptions {
  background?: string | null;
  grid?: boolean;
  maxPixelRatio?: number;
  autoRotate?: boolean;
  enablePan?: boolean;
  /** Restrict camera below the ground plane. */
  clampPolar?: boolean;
  /** Disable user camera input (decorative scenes that must not capture scroll/touch). */
  interactive?: boolean;
  onFrame?: (dt: number, t: number) => void;
  /** Frame-rate cap for ambient animation (auto-rotate, flow paths) when the user is not interacting. */
  ambientFps?: number;
}

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly persp: THREE.PerspectiveCamera;
  readonly ortho: THREE.OrthographicCamera;
  camera: THREE.PerspectiveCamera | THREE.OrthographicCamera;
  controls: OrbitControls;
  readonly grid: THREE.Group;
  readonly content = new THREE.Group();
  private readonly container: HTMLElement;
  private raf = 0;
  private needsRender = true;
  private visible = true;
  private disposed = false;
  private animating = 0;
  private last = performance.now();
  private start = performance.now();
  private slowFrames = 0;
  private pixelRatio: number;
  private readonly maxPixelRatio: number;
  private resizeObs: ResizeObserver;
  private interObs: IntersectionObserver;
  private onFrame?: (dt: number, t: number) => void;
  private readonly ambientFrameMs: number;
  private lastRender = 0;
  private readonly frameListeners = new Set<() => void>();
  private envRT: THREE.WebGLRenderTarget;
  private boundsRadius = 10;
  private boundsCentre = new THREE.Vector3();
  /** Cached container size: reading clientWidth per projected marker per frame forces layout. */
  private viewW = 1;
  private viewH = 1;
  private readonly projVec = new THREE.Vector3();

  constructor(container: HTMLElement, opts: StageOptions = {}) {
    this.container = container;
    this.maxPixelRatio = opts.maxPixelRatio ?? 1.5;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, this.maxPixelRatio);
    this.ambientFrameMs = 1000 / (opts.ambientFps ?? 30);
    // MSAA quadruples framebuffer memory; at ≥1.5× pixel ratio it adds little, so drop it there.
    // 'default' power preference avoids forcing a discrete-GPU switch (a known crash/flicker source on dual-GPU laptops).
    this.renderer = new THREE.WebGLRenderer({ antialias: this.pixelRatio < 1.5, alpha: opts.background === null, powerPreference: 'default' });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.localClippingEnabled = true;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(this.renderer.domElement);

    if (opts.background !== null) this.scene.background = new THREE.Color(opts.background ?? '#080c12');
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();

    const key = new THREE.DirectionalLight('#e8f3ff', 2.1);
    key.position.set(-30, 50, 40);
    const rim = new THREE.DirectionalLight('#00b8e8', 0.9);
    rim.position.set(40, 20, -50);
    this.scene.add(new THREE.HemisphereLight('#c8d6e8', '#0a0f18', 0.7), key, rim);
    this.scene.add(this.content);

    const { clientWidth: w, clientHeight: h } = container;
    this.persp = new THREE.PerspectiveCamera(35, Math.max(1, w) / Math.max(1, h), 0.1, 2000);
    this.ortho = new THREE.OrthographicCamera(-10, 10, 10, -10, -1000, 2000);
    this.camera = this.persp;
    this.persp.position.set(30, 20, 30);

    this.grid = this.makeGrid();
    this.grid.visible = opts.grid ?? true;
    this.scene.add(this.grid);

    this.controls = this.makeControls(this.persp, opts);
    this.onFrame = opts.onFrame;

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(container);
    this.interObs = new IntersectionObserver((entries) => {
      this.visible = entries.some((e) => e.isIntersecting);
      if (this.visible) this.loop();
    });
    this.interObs.observe(container);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    this.resize();
    this.loop();
  }

  private onVisibility = () => {
    if (!document.hidden) this.loop();
  };

  private contextLostHandlers = new Set<() => void>();
  onContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLostHandlers.forEach((fn) => fn());
  };
  addContextLostListener(fn: () => void) {
    this.contextLostHandlers.add(fn);
  }

  private makeControls(cam: THREE.Camera, opts: StageOptions = {}): OrbitControls {
    const c = new OrbitControls(cam, this.renderer.domElement);
    c.enableDamping = true;
    c.dampingFactor = 0.08;
    c.enablePan = opts.enablePan ?? true;
    c.autoRotate = opts.autoRotate ?? false;
    c.autoRotateSpeed = 0.6;
    c.screenSpacePanning = true;
    if (opts.clampPolar ?? true) c.maxPolarAngle = Math.PI * 0.495;
    if (opts.interactive === false) {
      c.enableZoom = false;
      c.enablePan = false;
      c.enableRotate = false;
      this.renderer.domElement.style.touchAction = 'auto';
      this.renderer.domElement.style.pointerEvents = 'none';
    }
    c.addEventListener('change', () => this.invalidate());
    return c;
  }

  private makeGrid(): THREE.Group {
    const g = new THREE.Group();
    const minor = new THREE.GridHelper(400, 400, '#14324a', '#0e1c2b');
    (minor.material as THREE.Material).transparent = true;
    (minor.material as THREE.Material).opacity = 0.55;
    const major = new THREE.GridHelper(400, 40, '#1f4d6e', '#1a3a54');
    (major.material as THREE.Material).transparent = true;
    (major.material as THREE.Material).opacity = 0.7;
    major.position.y = 0.002;
    const groundMat = new THREE.MeshStandardMaterial({ color: '#0b1018', roughness: 0.95, metalness: 0.0 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.userData.ground = true;
    g.add(ground, minor, major);
    return g;
  }

  invalidate() {
    this.needsRender = true;
    if (!this.raf) this.loop();
  }

  /** Request continuous frames while `fn` returns true (e.g. tweens, flow animation). */
  beginAnimation(): () => void {
    this.animating += 1;
    this.invalidate();
    let ended = false;
    return () => {
      if (!ended) {
        ended = true;
        this.animating = Math.max(0, this.animating - 1);
      }
    };
  }

  addFrameListener(fn: () => void) {
    this.frameListeners.add(fn);
    return () => this.frameListeners.delete(fn);
  }

  private loop = () => {
    if (this.disposed || this.raf) return;
    const tick = () => {
      this.raf = 0;
      if (this.disposed || !this.visible || document.hidden) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      const changed = this.controls.update(dt);
      // Ambient-only frames (no user input, no explicit invalidate) are throttled to ambientFps.
      const ambient = !this.needsRender && !changed && (this.animating > 0 || this.controls.autoRotate);
      if (ambient && now - this.lastRender >= this.ambientFrameMs) this.needsRender = true;
      if (changed) this.needsRender = true;
      if (this.needsRender) {
        this.lastRender = now;
        this.onFrame?.(dt, (now - this.start) / 1000);
        this.needsRender = false;
        const t0 = performance.now();
        this.renderer.render(this.scene, this.camera);
        this.frameListeners.forEach((fn) => fn());
        this.adapt(performance.now() - t0, dt);
      }
      // Keep ticking while damping/animation may still produce frames.
      if (changed || ambient || this.animating > 0 || this.controls.autoRotate || this.needsRender) {
        this.raf = requestAnimationFrame(tick);
      } else {
        // One more frame to let damping settle, then idle.
        this.raf = requestAnimationFrame(() => {
          this.raf = 0;
          if (this.controls.update(0.016)) this.invalidate();
        });
      }
    };
    this.last = performance.now();
    this.raf = requestAnimationFrame(tick);
  };

  private adapt(renderMs: number, dt: number) {
    if (dt > 0.034 || renderMs > 22) this.slowFrames += 1;
    else this.slowFrames = Math.max(0, this.slowFrames - 1);
    if (this.slowFrames > 45 && this.pixelRatio > 1) {
      this.pixelRatio = Math.max(1, this.pixelRatio - 0.25);
      this.renderer.setPixelRatio(this.pixelRatio);
      this.slowFrames = 0;
      this.resize();
    }
  }

  resize() {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.viewW = w;
    this.viewH = h;
    this.renderer.setSize(w, h, false);
    this.persp.aspect = w / h;
    this.persp.updateProjectionMatrix();
    this.updateOrthoFrustum();
    this.invalidate();
  }

  private updateOrthoFrustum() {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const r = this.boundsRadius * 1.15;
    const aspect = w / h;
    this.ortho.left = -r * aspect;
    this.ortho.right = r * aspect;
    this.ortho.top = r;
    this.ortho.bottom = -r;
    this.ortho.updateProjectionMatrix();
  }

  /** Frame an object (or the content group) from a named view. */
  frame(target: THREE.Object3D = this.content, view: ViewName = 'iso', animate = true) {
    const box = new THREE.Box3().setFromObject(target, true);
    if (box.isEmpty()) return;
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    this.boundsRadius = sphere.radius;
    this.boundsCentre.copy(sphere.center);
    this.updateOrthoFrustum();
    const dir = viewDirection(view);
    const fov = THREE.MathUtils.degToRad(this.persp.fov);
    const fitH = sphere.radius / Math.sin(fov / 2);
    const fitW = fitH / Math.min(1, this.persp.aspect);
    const dist = Math.max(fitH, fitW) * 0.68;
    const pos = sphere.center.clone().addScaledVector(dir, dist);
    this.persp.near = Math.max(0.05, dist / 200);
    this.persp.far = dist * 20;
    this.persp.updateProjectionMatrix();
    this.controls.minDistance = sphere.radius * 0.15;
    this.controls.maxDistance = dist * 4;
    this.flyTo(pos, sphere.center, animate);
    if (this.camera === this.ortho) {
      this.ortho.zoom = 1;
      this.ortho.updateProjectionMatrix();
    }
  }

  flyTo(pos: THREE.Vector3, target: THREE.Vector3, animate = true) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cam = this.camera;
    if (!animate || reduced) {
      cam.position.copy(pos);
      this.controls.target.copy(target);
      this.syncOther();
      this.controls.update();
      this.invalidate();
      return;
    }
    const p0 = cam.position.clone();
    const t0 = this.controls.target.clone();
    const start = performance.now();
    const dur = 900;
    const end = this.beginAnimation();
    const step = () => {
      const k = Math.min(1, (performance.now() - start) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      cam.position.lerpVectors(p0, pos, e);
      this.controls.target.lerpVectors(t0, target, e);
      this.syncOther();
      if (k < 1 && !this.disposed) requestAnimationFrame(step);
      else end();
    };
    requestAnimationFrame(step);
  }

  private syncOther() {
    const other = this.camera === this.persp ? this.ortho : this.persp;
    other.position.copy(this.camera.position);
    other.lookAt(this.controls.target);
  }

  setProjection(kind: 'perspective' | 'orthographic') {
    const next = kind === 'perspective' ? this.persp : this.ortho;
    if (next === this.camera) return;
    next.position.copy(this.camera.position);
    next.quaternion.copy(this.camera.quaternion);
    if (next === this.ortho) {
      // Match the apparent size of the perspective view at the target distance.
      const dist = this.persp.position.distanceTo(this.controls.target);
      const visibleH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(this.persp.fov / 2));
      this.ortho.zoom = (this.ortho.top - this.ortho.bottom) / visibleH;
      this.ortho.updateProjectionMatrix();
    }
    const target = this.controls.target.clone();
    const auto = this.controls.autoRotate;
    const speed = this.controls.autoRotateSpeed;
    const pan = this.controls.enablePan;
    const maxPolar = this.controls.maxPolarAngle;
    const minD = this.controls.minDistance;
    const maxD = this.controls.maxDistance;
    this.controls.dispose();
    this.camera = next;
    this.controls = this.makeControls(next, { autoRotate: auto, enablePan: pan });
    this.controls.autoRotateSpeed = speed;
    this.controls.maxPolarAngle = maxPolar;
    this.controls.minDistance = minD;
    this.controls.maxDistance = maxD;
    this.controls.target.copy(target);
    this.controls.update();
    this.invalidate();
  }

  setAutoRotate(on: boolean, speed?: number) {
    this.controls.autoRotate = on;
    if (speed !== undefined) this.controls.autoRotateSpeed = speed;
    this.invalidate();
  }

  setGrid(on: boolean) {
    this.grid.visible = on;
    this.invalidate();
  }

  /** Project a world point to container pixels; null when behind the camera. */
  project(world: THREE.Vector3): { x: number; y: number; behind: boolean } {
    const v = this.projVec.copy(world).project(this.camera);
    const w = this.viewW;
    const h = this.viewH;
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, behind: v.z > 1 || v.z < -1 };
  }

  /** Raycast from a pointer event against `targets`. */
  pick(ev: { clientX: number; clientY: number }, targets: THREE.Object3D[]): THREE.Intersection | undefined {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const hits = ray.intersectObjects(targets, true).filter((h) => {
      let o: THREE.Object3D | null = h.object;
      while (o) {
        if (!o.visible) return false;
        o = o.parent;
      }
      const mat = (h.object as THREE.Mesh).material as THREE.Material | undefined;
      if (mat && mat.clippingPlanes && mat.clippingPlanes.length) {
        return mat.clippingPlanes.every((p) => p.distanceToPoint(h.point) >= 0);
      }
      return true;
    });
    return hits[0];
  }

  /**
   * Render at an elevated resolution and return a PNG blob. The drawing buffer is capped
   * (longest edge ≤ 4096 px, ≤ 8 MP, within the GPU's renderbuffer limit): an uncapped
   * 4× full-screen capture allocates hundreds of MB and can kill the tab, notably on iOS.
   */
  async screenshot(scale = 2): Promise<Blob> {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const prev = this.renderer.getPixelRatio();
    const gl = this.renderer.getContext();
    const maxRb = Math.min(4096, (gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number) || 4096);
    let ratio = Math.min(3, (window.devicePixelRatio || 1) * scale);
    ratio = Math.min(ratio, maxRb / Math.max(w, h), Math.sqrt(8_000_000 / (w * h)));
    ratio = Math.max(prev, ratio);
    try {
      this.renderer.setPixelRatio(ratio);
      this.renderer.setSize(w, h, false);
      this.renderer.render(this.scene, this.camera);
      return await new Promise<Blob>((resolve, reject) =>
        this.renderer.domElement.toBlob((b) => (b ? resolve(b) : reject(new Error('Screenshot failed'))), 'image/png'),
      );
    } finally {
      this.renderer.setPixelRatio(prev);
      this.renderer.setSize(w, h, false);
      this.invalidate();
    }
  }

  get domElement() {
    return this.renderer.domElement;
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObs.disconnect();
    this.interObs.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    this.controls.dispose();
    this.envRT.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.userData.ground) {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      }
    });
    this.renderer.dispose();
    // Release the GL context now rather than waiting for GC: browsers cap live contexts (~16) and
    // client-side navigation between 3D pages otherwise accumulates them until the tab is killed.
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}

export function viewDirection(view: ViewName): THREE.Vector3 {
  switch (view) {
    case 'front':
      return new THREE.Vector3(0, 0.12, 1).normalize();
    case 'rear':
      return new THREE.Vector3(0, 0.12, -1).normalize();
    case 'left':
      return new THREE.Vector3(-1, 0.12, 0).normalize();
    case 'right':
      return new THREE.Vector3(1, 0.12, 0).normalize();
    case 'top':
      return new THREE.Vector3(0, 1, 0.0001).normalize();
    default:
      return new THREE.Vector3(0.85, 0.62, 1).normalize();
  }
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    // Free the probe context immediately so it does not count against the browser's context limit.
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}
