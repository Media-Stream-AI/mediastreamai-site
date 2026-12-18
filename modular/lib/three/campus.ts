/**
 * Campus view for the configurator: N reference systems drawn with
 * InstancedMesh (one draw call per source mesh/material), so 25 systems
 * (100 MW) stay at a few dozen draw calls.
 *
 * Systems are ordered by deployment tranche; `setBuiltCount(n)` shows the
 * first n systems at full strength and later systems as ghosted outlines.
 */
import * as THREE from 'three';
import { loadGltf, MODEL_BOUNDS, type ModelId } from './models';
import { SYSTEMS, type SystemId } from '../spec/registry';
import { dryCoolersNPlus1, podHeatKw } from '../calc/engineering';

interface Placement {
  modelId?: ModelId;
  kind: 'model' | 'battery' | 'drycooler';
  x: number;
  z: number;
  rotY: number;
}

const GAP = 4;

function size(id: ModelId) {
  const b = MODEL_BOUNDS[id];
  return { length: b.max[0] - b.min[0], minX: b.min[0], cy: (b.min[1] + b.max[1]) / 2, depth: b.max[1] - b.min[1] };
}

/** Footprint layout of one reference system in its own frame (x along length, z depth). */
export function systemLayout(id: SystemId): { placements: Placement[]; length: number; depth: number } {
  const spec = SYSTEMS[id];
  const placements: Placement[] = [];
  let x = 0;
  const sofc = size('sofc');
  const pod = size('pod');
  const gpu = size('gpu');
  for (let i = 0; i < spec.sofcArrays; i++) {
    placements.push({ kind: 'model', modelId: 'sofc', x: x - sofc.minX, z: sofc.cy, rotY: 0 });
    x += sofc.length + GAP;
  }
  const powerX = x;
  placements.push({ kind: 'model', modelId: 'pod', x: x - pod.minX, z: pod.cy, rotY: 0 });
  x += pod.length + GAP;
  if (spec.batteryContainers > 0) {
    const w = 2.44;
    const rowLen = spec.batteryContainers * w + (spec.batteryContainers - 1) * 0.7;
    const startX = powerX + pod.length / 2 - rowLen / 2;
    for (let i = 0; i < spec.batteryContainers; i++) placements.push({ kind: 'battery', x: startX + i * (w + 0.7) + w / 2, z: pod.depth / 2 + 3.5 + 3.03, rotY: Math.PI / 2 });
  }
  const gpuStart = x;
  for (let i = 0; i < spec.gpuPods; i++) {
    placements.push({ kind: 'model', modelId: 'gpu', x: x - gpu.minX, z: gpu.cy, rotY: 0 });
    x += gpu.length + GAP;
  }
  const coolers = dryCoolersNPlus1(podHeatKw(8, 2, 2).liquidKw * spec.gpuPods);
  const rowLen = coolers * 6.0 + (coolers - 1) * 0.6;
  const mid = (gpuStart + x - GAP) / 2;
  for (let i = 0; i < coolers; i++) placements.push({ kind: 'drycooler', x: mid - rowLen / 2 + i * 6.6 + 3, z: -(gpu.depth / 2) - 7.1, rotY: 0 });
  return { placements, length: x - GAP, depth: 34 };
}

export interface CampusBuild {
  group: THREE.Group;
  count: number;
  bounds: THREE.Box3;
  drawCalls: number;
  setBuiltCount(n: number): void;
  dispose(): void;
}

export interface CampusOptions {
  system: SystemId;
  count: number;
  /** Systems per row. Defaults to a near-square grid. */
  perRow?: number;
}

/** Grid origin of each system (ordered by tranche). */
export function campusOrigins(count: number, system: SystemId, perRow?: number): THREE.Vector3[] {
  const { length, depth } = systemLayout(system);
  const cols = perRow ?? Math.max(1, Math.min(count, Math.ceil(Math.sqrt(count * (depth / length) * 2.2))));
  const sx = length + 14;
  const sz = depth + 12;
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < count; i++) out.push(new THREE.Vector3((i % cols) * sx, 0, Math.floor(i / cols) * sz));
  return out;
}

export async function buildCampus(opts: CampusOptions): Promise<CampusBuild> {
  const count = Math.max(1, Math.min(100, Math.round(opts.count)));
  const { placements } = systemLayout(opts.system);
  const origins = campusOrigins(count, opts.system, opts.perRow);
  const group = new THREE.Group();
  group.name = 'campus';
  const disposables: { dispose(): void }[] = [];
  const instanced: THREE.InstancedMesh[] = [];
  const ghosts: THREE.InstancedMesh[] = [];

  const ghostMat = new THREE.MeshBasicMaterial({ color: '#00B8E8', transparent: true, opacity: 0.08, depthWrite: false });
  const ghostEdgesMat = new THREE.LineBasicMaterial({ color: '#00B8E8', transparent: true, opacity: 0.35 });
  disposables.push(ghostMat, ghostEdgesMat);

  const tmp = new THREE.Matrix4();
  const place = new THREE.Matrix4();

  function placementMatrix(origin: THREE.Vector3, p: Placement): THREE.Matrix4 {
    // Native z-centred placement: native y → world -z.
    place.makeRotationY(p.rotY);
    place.setPosition(origin.x + p.x, 0, origin.z + p.z);
    return place;
  }

  // Supplied models.
  const modelIds = [...new Set(placements.filter((p) => p.modelId).map((p) => p.modelId!))];
  for (const id of modelIds) {
    const gltf = await loadGltf(id);
    gltf.scene.updateMatrixWorld(true);
    const ps = placements.filter((p) => p.modelId === id);
    const n = ps.length * count;
    gltf.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const src = mesh.material as THREE.MeshStandardMaterial;
      const mat = src.clone();
      if (src.name === 'glass') {
        mat.transparent = true;
        mat.opacity = 0.18;
        mat.depthWrite = false;
      } else if (src.name === 'ledw') {
        mat.emissive = new THREE.Color('#bfefff');
        mat.emissiveIntensity = 1.2;
      } else {
        mat.metalness = src.name === 'silver' || src.name === 'ss' ? 0.85 : 0.45;
        mat.roughness = src.name === 'silver' || src.name === 'ss' ? 0.32 : 0.55;
      }
      disposables.push(mat);
      const im = new THREE.InstancedMesh(mesh.geometry, mat, n);
      im.name = `campus-${id}-${mesh.name}`;
      im.frustumCulled = false;
      let k = 0;
      for (let s = 0; s < count; s++) {
        for (const p of ps) {
          // mesh.matrixWorld already includes the exported Z-up → Y-up node rotation.
          tmp.copy(placementMatrix(origins[s]!, p)).multiply(mesh.matrixWorld);
          im.setMatrixAt(k++, tmp);
        }
      }
      im.instanceMatrix.needsUpdate = true;
      im.userData.perSystem = ps.length;
      instanced.push(im);
      group.add(im);
    });
  }

  // Conceptual blocks: battery containers and dry coolers.
  const blockGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  disposables.push(blockGeo);
  const blocks: { kind: 'battery' | 'drycooler'; size: [number, number, number]; colour: string }[] = [
    { kind: 'battery', size: [6.06, 2.9, 2.44], colour: '#0d1a2e' },
    { kind: 'drycooler', size: [6.0, 2.4, 2.2], colour: '#64748B' },
  ];
  for (const b of blocks) {
    const ps = placements.filter((p) => p.kind === b.kind);
    if (!ps.length) continue;
    const mat = new THREE.MeshStandardMaterial({ color: b.colour, metalness: 0.4, roughness: 0.6 });
    disposables.push(mat);
    const im = new THREE.InstancedMesh(blockGeo, mat, ps.length * count);
    im.name = `campus-${b.kind}`;
    im.frustumCulled = false;
    const scale = new THREE.Matrix4().makeScale(...b.size);
    let k = 0;
    for (let s = 0; s < count; s++) for (const p of ps) im.setMatrixAt(k++, tmp.copy(placementMatrix(origins[s]!, p)).multiply(scale));
    im.instanceMatrix.needsUpdate = true;
    im.userData.perSystem = ps.length;
    im.userData.representation = 'conceptual';
    instanced.push(im);
    group.add(im);
  }

  // Ghost footprints for not-yet-delivered systems.
  const { length, depth } = systemLayout(opts.system);
  const ghostGeo = new THREE.BoxGeometry(length, 6, depth).translate(length / 2, 3, 0);
  const ghostEdgeGeo = new THREE.EdgesGeometry(ghostGeo);
  disposables.push(ghostGeo, ghostEdgeGeo);
  const ghost = new THREE.InstancedMesh(ghostGeo, ghostMat, count);
  ghost.frustumCulled = false;
  origins.forEach((o, i) => ghost.setMatrixAt(i, tmp.makeTranslation(o.x, 0, o.z)));
  ghost.instanceMatrix.needsUpdate = true;
  ghosts.push(ghost);
  group.add(ghost);
  const edgeGroup = new THREE.Group();
  const edgeObjs: THREE.LineSegments[] = origins.map((o) => {
    const l = new THREE.LineSegments(ghostEdgeGeo, ghostEdgesMat);
    l.position.copy(o);
    edgeGroup.add(l);
    return l;
  });
  group.add(edgeGroup);

  group.updateMatrixWorld(true);
  const last = origins[origins.length - 1]!;
  const bounds = new THREE.Box3(new THREE.Vector3(-2, 0, -depth / 2 - 4), new THREE.Vector3(Math.max(...origins.map((o) => o.x)) + length + 2, 10, last.z + depth / 2 + 4));
  const centre = bounds.getCenter(new THREE.Vector3());
  group.position.set(-centre.x, 0, -centre.z);
  bounds.translate(new THREE.Vector3(-centre.x, 0, -centre.z));

  const api: CampusBuild = {
    group,
    count,
    bounds,
    drawCalls: instanced.length + 1,
    setBuiltCount(nBuilt: number) {
      const built = Math.max(0, Math.min(count, Math.round(nBuilt)));
      for (const im of instanced) im.count = built * (im.userData.perSystem as number);
      // Ghosts cover the remaining systems: reorder by only drawing tail instances.
      ghost.count = count;
      for (let i = 0; i < count; i++) {
        const o = origins[i]!;
        const m = i >= built ? tmp.makeTranslation(o.x, 0, o.z) : tmp.makeScale(0, 0, 0);
        ghost.setMatrixAt(i, m);
        edgeObjs[i]!.visible = i >= built;
      }
      ghost.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      instanced.forEach((im) => im.dispose());
      ghost.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
  api.setBuiltCount(count);
  return api;
}
