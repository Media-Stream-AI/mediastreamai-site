/**
 * MSAI Modular reference-system composition (2 MW / 4 MW) with animated
 * energy, cooling, data and telemetry flow paths.
 *
 * World frame: Y-up, metres. Front faces look towards +Z.
 * Supplied GLBs are used for the SOFC array, Power POD and GPU POD.
 * Battery containers and dry coolers are conceptual (no supplied model) and
 * flagged as such in userData.representation.
 */
import * as THREE from 'three';
import { instantiateModel, MODEL_BOUNDS, type ModelId } from './models';
import { buildBatteryContainer, buildDryCooler, type InteriorVariant } from './interiors';
import { ProductInstance } from './product';
import { SYSTEMS, type SystemId, type ProductId } from '../spec/registry';
import { dryCoolersNPlus1, podHeatKw } from '../calc/engineering';

export type FlowKind = 'fuel' | 'generation' | 'protected' | 'coolingSupply' | 'coolingReturn' | 'data' | 'telemetry';

export const FLOW_STYLE: Record<FlowKind, { colour: string; label: string }> = {
  fuel: { colour: '#E8B23A', label: 'Natural gas / biogas supply' },
  generation: { colour: '#00B8E8', label: 'SOFC generation (AC)' },
  protected: { colour: '#F59E0B', label: 'UPS-protected distribution' },
  coolingSupply: { colour: '#3B82F6', label: 'Cooling supply' },
  coolingReturn: { colour: '#EF4444', label: 'Cooling return' },
  data: { colour: '#22C55E', label: 'Data / fibre' },
  telemetry: { colour: '#E2E8F0', label: 'MOTHER SENTINEL telemetry (simulated)' },
};

export type ItemKind = 'sofc' | 'power' | 'gpu' | 'battery' | 'drycooler';

export interface SystemItem {
  key: string;
  label: string;
  kind: ItemKind;
  productId?: ProductId;
  modelId?: ModelId;
  representation: 'model-geometry' | 'conceptual';
  object: THREE.Object3D;
  product?: ProductInstance;
  box: THREE.Box3;
}

export interface FlowLine {
  kind: FlowKind;
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
}

export interface SystemAnchor {
  key: string;
  label: string;
  position: THREE.Vector3;
}

export interface SystemBuild {
  id: SystemId;
  group: THREE.Group;
  items: SystemItem[];
  flows: FlowLine[];
  anchors: SystemAnchor[];
  bounds: THREE.Box3;
  setFlowVisible(kind: FlowKind, visible: boolean): void;
  setFlowsVisible(visible: boolean): void;
  /** Advance flow animation. `t` in seconds. */
  update(t: number): void;
  dispose(): void;
}

export interface SystemOptions {
  /** Build interiors (explorer); false for lightweight hero use. */
  interiors?: boolean;
  flows?: boolean;
  /** Power POD variant override (defaults from registry). */
  powerVariant?: InteriorVariant;
}

const GAP = 4;
const FLOW_RADIUS = 0.09;

function sizeOf(id: ModelId) {
  const b = MODEL_BOUNDS[id];
  return {
    length: b.max[0] - b.min[0],
    depth: b.max[1] - b.min[1],
    height: b.max[2] - b.min[2],
    minX: b.min[0],
    minY: b.min[1],
    maxY: b.max[1],
  };
}

/** Place a native-frame model so its x-min sits at worldX and its depth is centred on worldZ. */
function placeModel(root: THREE.Object3D, id: ModelId, worldX: number, worldZ = 0) {
  const s = sizeOf(id);
  // nativeToLocal maps native y → world -z, so native depth centre cy → world z = -cy.
  const cy = (s.minY + s.maxY) / 2;
  root.position.set(worldX - s.minX, 0, worldZ + cy);
}

function flowMaterial(colour: string, reducedMotion: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColour: { value: new THREE.Color(colour) },
      uTime: { value: 0 },
      uLength: { value: 1 },
      uSpeed: { value: reducedMotion ? 0 : 1.6 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColour;
      uniform float uTime;
      uniform float uLength;
      uniform float uSpeed;
      varying vec2 vUv;
      void main() {
        float s = vUv.x * uLength - uTime * uSpeed;
        float dash = step(0.45, fract(s / 1.6));
        float alpha = mix(0.28, 0.95, dash);
        gl_FragColor = vec4(uColour * mix(0.7, 1.25, dash), alpha);
      }`,
  });
}

function makeFlow(kind: FlowKind, points: THREE.Vector3[], reducedMotion: boolean): FlowLine {
  const path = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 0; i < points.length - 1; i++) path.add(new THREE.LineCurve3(points[i]!, points[i + 1]!));
  const length = path.getLength();
  const segments = Math.max(8, Math.ceil(length * 2));
  const geo = new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, segments, FLOW_RADIUS, 6, false);
  const mat = flowMaterial(FLOW_STYLE[kind].colour, reducedMotion);
  mat.uniforms.uLength!.value = length;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = `flow-${kind}`;
  mesh.userData = { flow: kind, label: FLOW_STYLE[kind].label, representation: 'conceptual' };
  mesh.renderOrder = 2;
  return { kind, mesh, material: mat };
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export async function buildSystem(id: SystemId, opts: SystemOptions = {}): Promise<SystemBuild> {
  const spec = SYSTEMS[id];
  const reducedMotion = prefersReducedMotion();
  const group = new THREE.Group();
  group.name = `msai-modular-${id}`;
  const items: SystemItem[] = [];
  const disposers: (() => void)[] = [];
  const withInteriors = opts.interiors ?? false;
  const powerVariant: InteriorVariant = opts.powerVariant ?? (spec.powerPod === 'power-pod-48' ? 'power-48' : 'power-2');

  async function addModel(key: string, label: string, kind: ItemKind, modelId: ModelId, productId: ProductId, x: number, variant?: InteriorVariant, z = 0) {
    let object: THREE.Object3D;
    let product: ProductInstance | undefined;
    if (withInteriors) {
      product = await ProductInstance.create(modelId, variant);
      object = product.object;
      disposers.push(() => product!.dispose());
    } else {
      const m = await instantiateModel(modelId);
      object = m.root;
      disposers.push(() => m.materials.forEach((mat) => mat.dispose()));
    }
    placeModel(object, modelId, x, z);
    object.userData.systemItem = key;
    group.add(object);
    object.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(object);
    items.push({ key, label, kind, productId, modelId, representation: 'model-geometry', object, product, box });
    return box;
  }

  // --- Layout along +X --------------------------------------------------------
  let x = 0;
  const sofc = sizeOf('sofc');
  const pod = sizeOf('pod');
  const gpu = sizeOf('gpu');

  const sofcBoxes: THREE.Box3[] = [];
  for (let i = 0; i < spec.sofcArrays; i++) {
    const letter = String.fromCharCode(65 + i);
    sofcBoxes.push(await addModel(`sofc-${letter}`, `SOFC array ${letter} — 4 × 500 kW`, 'sofc', 'sofc', 'sofc', x, 'sofc'));
    x += sofc.length + GAP;
  }

  const powerLabel = spec.powerPod === 'power-pod-48' ? '4.8 MW IT Power POD' : '2 MW Power POD';
  const powerBox = await addModel('power', powerLabel, 'power', 'pod', spec.powerPod, x, powerVariant);
  const powerX = x;
  x += pod.length + GAP;

  // Battery containers (conceptual): end-on, in a row in front of the Power POD.
  const battBoxes: THREE.Box3[] = [];
  if (spec.batteryContainers > 0) {
    const w = 2.44;
    const pitch = w + 0.7;
    const rowLen = spec.batteryContainers * w + (spec.batteryContainers - 1) * 0.7;
    const startX = powerX + pod.length / 2 - rowLen / 2;
    const zFront = powerBox.max.z + 3.5;
    for (let i = 0; i < spec.batteryContainers; i++) {
      const b = buildBatteryContainer(i);
      disposers.push(b.dispose);
      const root = new THREE.Group();
      root.rotation.x = -Math.PI / 2; // native Z-up → world Y-up
      root.add(b.group);
      const holder = new THREE.Group();
      holder.add(root);
      // Rotate so the 6.06 m length runs along world Z (end faces the Power POD).
      holder.rotation.y = Math.PI / 2;
      holder.position.set(startX + i * pitch, 0, zFront + 6.06);
      holder.userData.systemItem = `battery-${i + 1}`;
      group.add(holder);
      holder.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(holder);
      battBoxes.push(box);
      items.push({ key: `battery-${i + 1}`, label: `Battery container ${i + 1} (conceptual)`, kind: 'battery', productId: spec.powerPod, representation: 'conceptual', object: holder, box });
    }
  }

  const gpuBoxes: THREE.Box3[] = [];
  for (let i = 0; i < spec.gpuPods; i++) {
    gpuBoxes.push(await addModel(`gpu-${i + 1}`, `GPU POD ${i + 1} — 8 × 230 kW + 2 × 20 kW`, 'gpu', 'gpu', 'gpu-pod', x, 'gpu'));
    x += gpu.length + GAP;
  }

  // Dry coolers (conceptual) behind the GPU PODs, sized N+1 on liquid heat load.
  const heat = podHeatKw(8, 2, 2);
  const coolers = dryCoolersNPlus1(heat.liquidKw * spec.gpuPods);
  const gpuMinX = Math.min(...gpuBoxes.map((b) => b.min.x));
  const gpuMaxX = Math.max(...gpuBoxes.map((b) => b.max.x));
  const gpuBackZ = Math.min(...gpuBoxes.map((b) => b.min.z));
  const coolerPitch = 6.6;
  const coolerRowLen = coolers * 6.0 + (coolers - 1) * 0.6;
  const coolerStart = (gpuMinX + gpuMaxX) / 2 - coolerRowLen / 2;
  const coolerBoxes: THREE.Box3[] = [];
  for (let i = 0; i < coolers; i++) {
    const c = buildDryCooler();
    disposers.push(c.dispose);
    const root = new THREE.Group();
    root.rotation.x = -Math.PI / 2;
    root.add(c.group);
    root.position.set(coolerStart + i * coolerPitch, 0, gpuBackZ - 6);
    root.userData.systemItem = `drycooler-${i + 1}`;
    group.add(root);
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    coolerBoxes.push(box);
    items.push({ key: `drycooler-${i + 1}`, label: `Dry cooler ${i + 1} — 1,250 kW (conceptual)`, kind: 'drycooler', representation: 'conceptual', object: root, box });
  }

  // --- Flow paths -------------------------------------------------------------
  const flows: FlowLine[] = [];
  const flowGroup = new THREE.Group();
  flowGroup.name = 'flows';
  group.add(flowGroup);
  const add = (kind: FlowKind, pts: THREE.Vector3[]) => {
    const f = makeFlow(kind, pts, reducedMotion);
    flows.push(f);
    flowGroup.add(f.mesh);
  };
  const V = (a: number, b: number, c: number) => new THREE.Vector3(a, b, c);
  const firstSofc = sofcBoxes[0]!;
  const lastGpu = gpuBoxes[gpuBoxes.length - 1]!;
  const frontZ = Math.max(...items.filter((i) => i.kind !== 'battery').map((i) => i.box.max.z)) + 1.2;
  const backZ = Math.min(...sofcBoxes.map((b) => b.min.z)) - 1.2;

  if (opts.flows !== false) {
    // Fuel header along the rear, branching into each SOFC array.
    const fuelY = 0.35;
    add('fuel', [V(firstSofc.min.x - 6, fuelY, backZ), V(sofcBoxes[sofcBoxes.length - 1]!.max.x - 2, fuelY, backZ)]);
    for (const b of sofcBoxes) add('fuel', [V(b.getCenter(new THREE.Vector3()).x, fuelY, backZ), V(b.getCenter(new THREE.Vector3()).x, fuelY, b.min.z + 0.4)]);

    // Generation: each SOFC array → Power POD at low level along the front.
    const genY = 0.6;
    for (const b of sofcBoxes) {
      const cx = b.getCenter(new THREE.Vector3()).x;
      add('generation', [V(cx, genY, b.max.z - 0.3), V(cx, genY, frontZ), V(powerBox.min.x + 1.5, genY, frontZ), V(powerBox.min.x + 1.5, genY, powerBox.max.z - 0.2)]);
    }
    // Battery containers ↔ Power POD (DC side).
    for (const b of battBoxes) {
      const c = b.getCenter(new THREE.Vector3());
      add('protected', [V(c.x, 0.5, b.min.z), V(c.x, 0.5, powerBox.max.z - 0.2)]);
    }
    // Protected distribution: Power POD → each GPU POD at high level.
    const distY = 3.6;
    for (const b of gpuBoxes) {
      const cx = b.getCenter(new THREE.Vector3()).x;
      add('protected', [V(powerBox.max.x - 1, powerBox.max.y, powerBox.getCenter(new THREE.Vector3()).z), V(powerBox.max.x - 1, distY + 2.6, powerBox.getCenter(new THREE.Vector3()).z), V(cx, distY + 2.6, b.getCenter(new THREE.Vector3()).z), V(cx, b.max.y, b.getCenter(new THREE.Vector3()).z)]);
    }
    // Cooling loop: GPU PODs ↔ dry coolers.
    coolerBoxes.forEach((cb, i) => {
      const target = gpuBoxes[Math.min(gpuBoxes.length - 1, Math.floor((i / Math.max(1, coolerBoxes.length)) * gpuBoxes.length))]!;
      const cc = cb.getCenter(new THREE.Vector3());
      const tc = target.getCenter(new THREE.Vector3());
      add('coolingSupply', [V(cc.x - 1, 0.5, cb.max.z), V(cc.x - 1, 0.5, (cb.max.z + target.min.z) / 2), V(tc.x - 1.2 + i * 0.3, 0.5, (cb.max.z + target.min.z) / 2), V(tc.x - 1.2 + i * 0.3, 0.5, target.min.z + 0.2)]);
      add('coolingReturn', [V(tc.x + 1.2 + i * 0.3, 1.1, target.min.z + 0.2), V(tc.x + 1.2 + i * 0.3, 1.1, (cb.max.z + target.min.z) / 2 - 0.6), V(cc.x + 1, 1.1, (cb.max.z + target.min.z) / 2 - 0.6), V(cc.x + 1, 1.1, cb.max.z)]);
    });
    // Data: GPU PODs → fibre route off the east end.
    for (const b of gpuBoxes) {
      const c = b.getCenter(new THREE.Vector3());
      add('data', [V(c.x + 3, b.max.y + 0.3, c.z), V(c.x + 3, b.max.y + 1.2, c.z), V(lastGpu.max.x + 8, b.max.y + 1.2, c.z)]);
    }
    // Telemetry: every principal block → monitoring point (simulated).
    const tele = V(lastGpu.max.x + 8, 9.5, frontZ - 2);
    for (const it of items.filter((i) => i.kind === 'sofc' || i.kind === 'power' || i.kind === 'gpu')) {
      const c = it.box.getCenter(new THREE.Vector3());
      add('telemetry', [V(c.x, it.box.max.y + 0.2, c.z), V(c.x, 9.5, c.z), V(tele.x, 9.5, c.z), tele]);
    }
  }

  // --- Anchors for HTML labels ---------------------------------------------
  const anchors: SystemAnchor[] = items
    .filter((i) => i.kind !== 'battery' && i.kind !== 'drycooler')
    .map((i) => ({ key: i.key, label: i.label, position: new THREE.Vector3(i.box.getCenter(new THREE.Vector3()).x, i.box.max.y + 1.1, i.box.getCenter(new THREE.Vector3()).z) }));
  if (battBoxes.length) {
    const u = battBoxes.reduce((a, b) => a.union(b), new THREE.Box3());
    anchors.push({ key: 'battery', label: `${battBoxes.length} battery containers (conceptual)`, position: new THREE.Vector3(u.getCenter(new THREE.Vector3()).x, u.max.y + 1, u.getCenter(new THREE.Vector3()).z) });
  }
  if (coolerBoxes.length) {
    const u = coolerBoxes.reduce((a, b) => a.union(b), new THREE.Box3());
    anchors.push({ key: 'drycooler', label: `${coolerBoxes.length} dry coolers, N+1 (conceptual)`, position: new THREE.Vector3(u.getCenter(new THREE.Vector3()).x, u.max.y + 1, u.getCenter(new THREE.Vector3()).z) });
  }

  // Centre the composition on the origin.
  group.updateMatrixWorld(true);
  const raw = new THREE.Box3().setFromObject(group);
  const centre = raw.getCenter(new THREE.Vector3());
  group.position.set(-centre.x, 0, -centre.z);
  group.updateMatrixWorld(true);
  const shift = new THREE.Vector3(-centre.x, 0, -centre.z);
  items.forEach((i) => i.box.translate(shift));
  anchors.forEach((a) => a.position.add(shift));
  const bounds = raw.clone().translate(shift);

  return {
    id,
    group,
    items,
    flows,
    anchors,
    bounds,
    setFlowVisible(kind, visible) {
      flows.filter((f) => f.kind === kind).forEach((f) => (f.mesh.visible = visible));
    },
    setFlowsVisible(visible) {
      flowGroup.visible = visible;
    },
    update(t) {
      for (const f of flows) f.material.uniforms.uTime!.value = t;
    },
    dispose() {
      flows.forEach((f) => {
        f.mesh.geometry.dispose();
        f.material.dispose();
      });
      disposers.forEach((d) => d());
    },
  };
}
