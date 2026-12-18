/**
 * GLB model loading and preparation for the supplied MSAI Modular models.
 *
 * The three source models were exported by trimesh: Z-up, metres, named
 * meshes merged per material. They are loaded unmodified and wrapped in a
 * group rotated −90° about X so the scene is Y-up. Everything authored in
 * "native" coordinates (interiors, hotspots) is added inside that wrapper.
 */
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

export type ModelId = 'sofc' | 'pod' | 'gpu';

let modelBase = '/models';

/** Where the GLBs are served from (default `/models`); set before the first load. */
export function setModelBaseUrl(base: string): void {
  modelBase = base.replace(/\/$/, '');
}

export function modelUrl(id: ModelId): string {
  return `${modelBase}/${id}.glb`;
}

/** Native-coordinate bounds measured from the GLB accessors (see ASSET_MANIFEST.json). */
export const MODEL_BOUNDS: Record<ModelId, { min: [number, number, number]; max: [number, number, number] }> = {
  sofc: { min: [-2.675, -6.177, -0.09], max: [14.085, 3.075, 8.421] },
  pod: { min: [-0.098, -0.135, 0], max: [12.289, 2.573, 2.923] },
  gpu: { min: [-0.098, -0.495, 0], max: [12.289, 2.519, 5.819] },
};

const cache = new Map<ModelId, Promise<GLTF>>();
let loader: GLTFLoader | null = null;

export function loadGltf(id: ModelId): Promise<GLTF> {
  let p = cache.get(id);
  if (!p) {
    loader ??= new GLTFLoader();
    p = loader.loadAsync(modelUrl(id));
    p.catch(() => cache.delete(id));
    cache.set(id, p);
  }
  return p;
}

/** Material tuning: trimesh exports metallic=1/roughness=1 defaults, which render black without a tuned environment. */
function tuneMaterial(m: THREE.MeshStandardMaterial) {
  const name = m.name;
  m.side = THREE.FrontSide;
  if (name === 'silver' || name === 'ss' || name === 'gauge') {
    m.metalness = 0.85;
    m.roughness = 0.32;
  } else if (name === 'glass') {
    m.metalness = 0.1;
    m.roughness = 0.05;
    m.transparent = true;
    m.opacity = 0.18;
    m.depthWrite = false;
  } else if (name === 'ledw') {
    m.color.set('#dff6ff');
    m.emissive = new THREE.Color('#bfefff');
    m.emissiveIntensity = 1.4;
    m.transparent = false;
    m.opacity = 1;
  } else if (name === 'red' || name === 'blue') {
    m.metalness = 0.2;
    m.roughness = 0.45;
  } else if (name === 'concrete' || name === 'grating') {
    m.metalness = 0.05;
    m.roughness = 0.9;
  } else if (m.map) {
    m.metalness = 0.0;
    m.roughness = 0.6;
  } else {
    m.metalness = 0.45;
    m.roughness = 0.55;
  }
  m.needsUpdate = true;
}

export interface PreparedModel {
  id: ModelId;
  /** Y-up wrapper placed in the world. */
  root: THREE.Group;
  /** Native Z-up frame: add interiors and hotspot anchors here. */
  native: THREE.Group;
  /** Meshes from the supplied GLB, keyed by node name. */
  meshes: Map<string, THREE.Mesh>;
  /** Materials owned by this instance (cloned so per-instance clipping/opacity is possible). */
  materials: THREE.MeshStandardMaterial[];
}

/** Clone a loaded GLB into an independent instance (geometry shared, materials cloned). */
export async function instantiateModel(id: ModelId): Promise<PreparedModel> {
  const gltf = await loadGltf(id);
  const native = gltf.scene.clone(true) as unknown as THREE.Group;
  native.name = `${id}-native`;
  const meshes = new Map<string, THREE.Mesh>();
  const matCache = new Map<THREE.Material, THREE.MeshStandardMaterial>();
  native.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const src = mesh.material as THREE.MeshStandardMaterial;
    let m = matCache.get(src);
    if (!m) {
      m = src.clone();
      tuneMaterial(m);
      m.userData.baseOpacity = m.opacity;
      m.userData.baseTransparent = m.transparent;
      matCache.set(src, m);
    }
    mesh.material = m;
    // Each exported node carries the Z-up → Y-up rotation (no translation/scale).
    // Reset it so meshes sit in the native Z-up frame shared with interiors and
    // hotspots; the wrapper below applies the single conversion to Y-up.
    mesh.position.set(0, 0, 0);
    mesh.quaternion.identity();
    mesh.scale.set(1, 1, 1);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.userData.modelId = id;
    mesh.userData.supplied = true;
    meshes.set(mesh.name, mesh);
  });
  const root = new THREE.Group();
  root.name = `${id}-root`;
  root.rotation.x = -Math.PI / 2;
  root.add(native);
  const outer = new THREE.Group();
  outer.add(root);
  outer.userData.modelId = id;
  return { id, root: outer, native, meshes, materials: [...matCache.values()] };
}

/** Convert a native (Z-up) point to the Y-up frame of the wrapper. */
export function nativeToLocal([x, y, z]: readonly [number, number, number]): THREE.Vector3 {
  return new THREE.Vector3(x, z, -y);
}

/** Which supplied mesh names belong to the shell (walls/roof) and can be clipped or made transparent. */
export function isShellMesh(id: ModelId, name: string): boolean {
  if (id === 'gpu') return /^(bot|top)_(navy|frame|casting|recess|silver|door|slat|glass|ceil|hazard|brand|lbl|tri)/.test(name);
  if (id === 'pod') return !/^$/.test(name); // every pod mesh is shell
  return /^(lower|upper)_/.test(name);
}

/** Supplied meshes belonging to the upper tier (for tier separation). */
export function isUpperTier(id: ModelId, name: string): boolean {
  if (id === 'gpu') return name.startsWith('top_') || name.startsWith('pipes_');
  if (id === 'sofc') return name.startsWith('upper_') || name.startsWith('pipes_');
  return false;
}
