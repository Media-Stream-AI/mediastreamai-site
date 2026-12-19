/**
 * ProductInstance — one supplied GLB model plus its rebuilt interior, with
 * the inspection controls used by the explorer: cut-away, X-ray, tier
 * separation, exploded interior, wireframe, isolation and highlighting.
 */
import * as THREE from 'three';
import { instantiateModel, isShellMesh, isUpperTier, type ModelId, type PreparedModel } from './models';
import { buildInterior, type InteriorBuild, type InteriorVariant } from './interiors';

export type InteriorMode = 'closed' | 'cutaway' | 'xray';

const CUT: Record<ModelId, { front: number; roof: number }> = {
  gpu: { front: 0.14, roof: 5.7 },
  pod: { front: 0.14, roof: 2.75 },
  sofc: { front: 0.12, roof: 99 },
};

export class ProductInstance {
  readonly id: ModelId;
  readonly variant: InteriorVariant;
  readonly model: PreparedModel;
  readonly interior: InteriorBuild;
  readonly object: THREE.Group;
  private mode: InteriorMode = 'closed';
  private separation = 0;
  private explode = 0;
  private shellOpacity = 1;
  private highlighted: string | null = null;
  private isolated: string | null = null;
  private hiddenComponents = new Set<string>();
  private readonly upperMeshes: THREE.Mesh[] = [];
  private readonly shellMaterials = new Set<THREE.MeshStandardMaterial>();
  private readonly upperShellMaterials = new Set<THREE.MeshStandardMaterial>();
  private readonly interiorMaterials = new Set<THREE.MeshStandardMaterial>();
  private readonly baseInteriorPos = new Map<THREE.Object3D, THREE.Vector3>();

  private constructor(model: PreparedModel, variant: InteriorVariant) {
    this.id = model.id;
    this.variant = variant;
    this.model = model;
    this.object = model.root;
    this.interior = buildInterior(variant);
    this.interior.group.visible = false;
    model.native.add(this.interior.group);

    // Separate upper/lower shell materials so tier-specific clipping is possible.
    const upperClone = new Map<THREE.Material, THREE.MeshStandardMaterial>();
    model.meshes.forEach((mesh, name) => {
      const upper = isUpperTier(this.id, name);
      if (upper) this.upperMeshes.push(mesh);
      if (isShellMesh(this.id, name)) {
        let m = mesh.material as THREE.MeshStandardMaterial;
        if (upper) {
          let c = upperClone.get(m);
          if (!c) {
            c = m.clone();
            c.userData = { ...m.userData };
            upperClone.set(m, c);
            model.materials.push(c);
          }
          mesh.material = c;
          m = c;
          this.upperShellMaterials.add(m);
        }
        this.shellMaterials.add(m);
      }
    });
    this.interior.group.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m) this.interiorMaterials.add(m);
    });
    for (const part of this.interior.parts) this.baseInteriorPos.set(part, part.position.clone());
  }

  static async create(id: ModelId, variant?: InteriorVariant): Promise<ProductInstance> {
    const model = await instantiateModel(id);
    const v: InteriorVariant = variant ?? (id === 'gpu' ? 'gpu' : id === 'sofc' ? 'sofc' : 'power-48');
    return new ProductInstance(model, v);
  }

  /** All selectable meshes (supplied + interior). */
  get pickables(): THREE.Object3D[] {
    return [this.model.native];
  }

  getMode() {
    return this.mode;
  }

  setInterior(mode: InteriorMode) {
    this.mode = mode;
    this.interior.group.visible = mode !== 'closed';
    this.applyShell();
  }

  setShellOpacity(v: number) {
    this.shellOpacity = THREE.MathUtils.clamp(v, 0.05, 1);
    this.applyShell();
  }

  /** 0–1: lift the upper tier (GPU/SOFC) by up to 4 m. */
  setTierSeparation(t: number) {
    this.separation = THREE.MathUtils.clamp(t, 0, 1);
    const dz = this.separation * 4;
    for (const m of this.upperMeshes) m.position.z = dz;
    this.interior.upper.position.z = dz;
    this.applyShell();
  }

  get supportsTierSeparation() {
    return this.id !== 'pod';
  }

  /** 0–1: lift interior equipment out of the shell for inspection. */
  setExplode(t: number) {
    this.explode = THREE.MathUtils.clamp(t, 0, 1);
    const parts = this.interior.parts.filter((p) => p.parent === this.interior.lower || p.parent === this.interior.upper);
    parts.forEach((p, i) => {
      const base = this.baseInteriorPos.get(p);
      if (!base) return;
      const lift = this.explode * (this.id === 'pod' ? 3.2 : 2.2);
      const spread = this.explode * ((i % 5) * 0.12);
      p.position.set(base.x, base.y - this.explode * 1.2, base.z + lift + spread);
    });
  }

  setWireframe(on: boolean) {
    for (const m of [...this.model.materials, ...this.interiorMaterials]) {
      m.wireframe = on;
      m.needsUpdate = true;
    }
  }

  setComponentVisible(componentId: string, visible: boolean) {
    if (visible) this.hiddenComponents.delete(componentId);
    else this.hiddenComponents.add(componentId);
    this.applyVisibility();
  }

  isolate(componentId: string | null) {
    this.isolated = componentId;
    this.applyVisibility();
    this.applyShell();
  }

  highlight(componentId: string | null) {
    this.highlighted = componentId;
    this.interior.group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const on = !!componentId && mesh.userData.componentId === componentId;
      if (on && !mesh.userData.hlMat) {
        const base = mesh.material as THREE.MeshStandardMaterial;
        const hl = base.clone();
        hl.emissive = new THREE.Color('#00b8e8');
        hl.emissiveIntensity = 0.65;
        mesh.userData.hlMat = hl;
        mesh.userData.baseMat = base;
        mesh.material = hl;
      } else if (!on && mesh.userData.hlMat) {
        (mesh.userData.hlMat as THREE.Material).dispose();
        mesh.material = mesh.userData.baseMat as THREE.Material;
        delete mesh.userData.hlMat;
        delete mesh.userData.baseMat;
      }
    });
  }

  getHighlighted() {
    return this.highlighted;
  }

  private applyVisibility() {
    const iso = this.isolated;
    this.interior.group.traverse((o) => {
      const cid = o.userData.componentId as string | undefined;
      if (!cid || o === this.interior.group) return;
      const isolatedOut = iso !== null && cid !== iso;
      o.visible = !this.hiddenComponents.has(cid) && !isolatedOut;
    });
    // Supplied meshes mapped to components follow isolation too.
    this.model.meshes.forEach((mesh) => {
      if (isShellMesh(this.id, mesh.name)) return;
      mesh.visible = iso === null || mesh.userData.componentId === iso || !mesh.userData.componentId;
    });
  }

  private applyShell() {
    this.object.updateMatrixWorld(true);
    const native = this.model.native;
    const cut = CUT[this.id];
    const toWorld = (p: THREE.Plane) => p.clone().applyMatrix4(native.matrixWorld);
    const front = toWorld(new THREE.Plane(new THREE.Vector3(0, 1, 0), -cut.front));
    const roofLower = toWorld(new THREE.Plane(new THREE.Vector3(0, 0, -1), this.id === 'gpu' ? 99 : cut.roof));
    const roofUpper = toWorld(new THREE.Plane(new THREE.Vector3(0, 0, -1), cut.roof + this.separation * 4));
    const iso = this.isolated !== null;
    for (const m of this.shellMaterials) {
      const upper = this.upperShellMaterials.has(m);
      const baseOpacity = (m.userData.baseOpacity as number | undefined) ?? 1;
      const baseTransparent = (m.userData.baseTransparent as boolean | undefined) ?? false;
      if (this.mode === 'cutaway') {
        m.clippingPlanes = [front, upper ? roofUpper : roofLower];
        m.clipShadows = true;
        m.side = THREE.DoubleSide;
      } else {
        m.clippingPlanes = [];
        m.side = THREE.FrontSide;
      }
      const opacity = this.mode === 'xray' || iso ? Math.min(this.shellOpacity, 0.14) : this.shellOpacity;
      const transparent = opacity < 1 || baseTransparent;
      m.transparent = transparent;
      m.opacity = transparent ? Math.min(baseOpacity, opacity) : 1;
      m.depthWrite = !transparent;
      m.needsUpdate = true;
    }
  }

  /** Native (Z-up) model point → world. */
  worldPoint(p: readonly [number, number, number], updateMatrices = true): THREE.Vector3 {
    if (updateMatrices) this.object.updateMatrixWorld(true);
    const v = new THREE.Vector3(p[0], p[1], p[2]);
    // Points on the upper tier move with separation.
    if (this.supportsTierSeparation && p[2] > (this.id === 'gpu' ? 2.95 : 3.6)) v.z += this.separation * 4;
    return v.applyMatrix4(this.model.native.matrixWorld);
  }

  dispose() {
    this.interior.dispose();
    this.model.materials.forEach((m) => m.dispose());
  }
}

/** Find the registry component id for an intersected object (walks up the parent chain). */
export function componentOf(obj: THREE.Object3D | null): { componentId?: string; label?: string; representation?: string } {
  let o: THREE.Object3D | null = obj;
  while (o) {
    if (o.userData.componentId) {
      return { componentId: o.userData.componentId as string, label: o.userData.label as string | undefined, representation: o.userData.representation as string | undefined };
    }
    o = o.parent;
  }
  return {};
}
