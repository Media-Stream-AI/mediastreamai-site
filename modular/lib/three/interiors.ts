/**
 * Rebuilt interiors for the MSAI Modular PODs.
 *
 * The supplied GLB models are exterior shells (plus the GPU rack fronts and
 * external pipework). The interiors here are rebuilt procedurally from the
 * supplier design layouts and supply scopes held by MSAI, in the models'
 * native Z-up coordinates (x = length, y = depth from the front face,
 * z = height; metres).
 *
 * Every object is tagged with `userData.componentId` (matching the registry)
 * and `userData.representation = 'interior-rebuild' | 'conceptual'` so the UI
 * can label it honestly: arrangements are indicative, scaled to the supplied
 * 40 ft shells, and are not approved engineering drawings.
 */
import * as THREE from 'three';

export type InteriorVariant = 'gpu' | 'power-48' | 'power-2' | 'sofc';

export interface InteriorBuild {
  group: THREE.Group;
  /** Upper-tier interior (GPU/SOFC) so it can move with tier separation. */
  upper: THREE.Group;
  lower: THREE.Group;
  parts: THREE.Object3D[];
  dispose: () => void;
}

interface Palette {
  cabinet: THREE.MeshStandardMaterial;
  cabinetDark: THREE.MeshStandardMaterial;
  panel: THREE.MeshStandardMaterial;
  cyan: THREE.MeshStandardMaterial;
  amber: THREE.MeshStandardMaterial;
  supply: THREE.MeshStandardMaterial;
  ret: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  floor: THREE.MeshStandardMaterial;
  battery: THREE.MeshStandardMaterial;
  fire: THREE.MeshStandardMaterial;
  hot: THREE.MeshStandardMaterial;
  white: THREE.MeshStandardMaterial;
  tray: THREE.MeshStandardMaterial;
  partition: THREE.MeshStandardMaterial;
}

function palette(): Palette {
  const m = (color: string, metalness = 0.4, roughness = 0.55, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
  return {
    cabinet: m('#1d2735', 0.5, 0.5),
    cabinetDark: m('#0e141d', 0.5, 0.45),
    panel: m('#2c3a4e', 0.4, 0.5),
    cyan: m('#00b8e8', 0.2, 0.4, { emissive: new THREE.Color('#00b8e8'), emissiveIntensity: 0.55 }),
    amber: m('#f2a516', 0.2, 0.4, { emissive: new THREE.Color('#f2a516'), emissiveIntensity: 0.35 }),
    supply: m('#1f5fd6', 0.3, 0.4),
    ret: m('#c23a2b', 0.3, 0.4),
    steel: m('#8c96a3', 0.85, 0.35),
    copper: m('#b8734a', 0.85, 0.3),
    floor: m('#3a4350', 0.1, 0.85),
    battery: m('#25313f', 0.45, 0.5),
    fire: m('#b3261e', 0.4, 0.4),
    hot: m('#5d6470', 0.6, 0.4),
    white: m('#e7edf3', 0.1, 0.6),
    tray: m('#56606d', 0.8, 0.45),
    partition: m('#4a5566', 0.2, 0.7, { transparent: true, opacity: 0.55 }),
  };
}

interface Ctx {
  pal: Palette;
  parts: THREE.Object3D[];
  geos: THREE.BufferGeometry[];
}

/** Axis-aligned box from native min/max extents. */
function box(
  ctx: Ctx,
  parent: THREE.Object3D,
  [x0, x1]: [number, number],
  [y0, y1]: [number, number],
  [z0, z1]: [number, number],
  mat: THREE.Material,
  componentId?: string,
  label?: string,
): THREE.Mesh {
  const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  ctx.geos.push(g);
  const mesh = new THREE.Mesh(g, mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  tag(ctx, mesh, componentId, label);
  parent.add(mesh);
  return mesh;
}

/** Cylinder along an axis between two native points. */
function pipe(
  ctx: Ctx,
  parent: THREE.Object3D,
  a: [number, number, number],
  b: [number, number, number],
  r: number,
  mat: THREE.Material,
  componentId?: string,
  label?: string,
): THREE.Mesh {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const g = new THREE.CylinderGeometry(r, r, len, 14);
  ctx.geos.push(g);
  const mesh = new THREE.Mesh(g, mat);
  mesh.position.copy(va).add(vb).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  tag(ctx, mesh, componentId, label);
  parent.add(mesh);
  return mesh;
}

/** Vertical cylinder (vessel, gas cylinder). */
function vessel(
  ctx: Ctx,
  parent: THREE.Object3D,
  [x, y]: [number, number],
  [z0, z1]: [number, number],
  r: number,
  mat: THREE.Material,
  componentId?: string,
  label?: string,
): THREE.Mesh {
  return pipe(ctx, parent, [x, y, z0], [x, y, z1], r, mat, componentId, label);
}

function tag(ctx: Ctx, obj: THREE.Object3D, componentId?: string, label?: string) {
  obj.userData.representation = 'interior-rebuild';
  if (componentId) obj.userData.componentId = componentId;
  if (label) obj.userData.label = label;
  ctx.parts.push(obj);
}

/** Cabinet with a front LED strip — the repeated unit of every lineup. */
function cabinet(
  ctx: Ctx,
  parent: THREE.Object3D,
  x: [number, number],
  y: [number, number],
  z: [number, number],
  componentId: string,
  label: string,
  opts: { mat?: THREE.Material; led?: 'cyan' | 'amber' | 'none'; faceY?: 'min' | 'max' } = {},
) {
  const g = new THREE.Group();
  g.userData.componentId = componentId;
  g.userData.label = label;
  g.userData.representation = 'interior-rebuild';
  box(ctx, g, x, y, z, opts.mat ?? ctx.pal.cabinet, componentId, label);
  const face = opts.faceY === 'max' ? y[1] + 0.006 : y[0] - 0.006;
  if (opts.led !== 'none') {
    box(ctx, g, [x[0] + 0.06, x[1] - 0.06], [face - 0.004, face + 0.004], [z[1] - 0.18, z[1] - 0.15], opts.led === 'amber' ? ctx.pal.amber : ctx.pal.cyan, componentId, label);
  }
  // Door seam
  box(ctx, g, [(x[0] + x[1]) / 2 - 0.004, (x[0] + x[1]) / 2 + 0.004], [face - 0.003, face + 0.003], [z[0] + 0.1, z[1] - 0.25], ctx.pal.cabinetDark, componentId, label);
  parent.add(g);
  ctx.parts.push(g);
  return g;
}

// ---------------------------------------------------------------------------
// GPU Compute POD (gpu.glb). Lower tier z 0–2.9, upper tier z 2.9–5.8.
// The supplied model already contains 10 rack fronts (x 4.88–11.80, y 0.30–1.20)
// behind front glazing, with a plant zone at x 0–4.6.
// ---------------------------------------------------------------------------

const RACK_X: [number, number][] = [
  [4.88, 5.49], [5.57, 6.2], [6.28, 6.89], [6.97, 7.59], [7.68, 8.3],
  [8.38, 8.99], [9.07, 9.69], [9.77, 10.4], [10.48, 11.1], [11.18, 11.8],
];
/** Rack roles in the supplied rack positions: 4 GPU, 2 network/management, 4 GPU. */
export const GPU_RACK_ROLES = ['gpu', 'gpu', 'gpu', 'gpu', 'mgmt', 'mgmt', 'gpu', 'gpu', 'gpu', 'gpu'] as const;

function buildGpu(ctx: Ctx, lower: THREE.Group, upper: THREE.Group) {
  const p = ctx.pal;
  // Anti-static raised floor.
  box(ctx, lower, [0.12, 12.07], [0.1, 2.12], [0.2, 0.27], p.floor, 'gpu.cabling', 'Anti-static raised floor');

  // Rack positions: tag the zones around the supplied rack fronts, add liquid manifolds for GPU positions.
  RACK_X.forEach(([x0, x1], i) => {
    const role = GPU_RACK_ROLES[i];
    if (role === 'mgmt') {
      cabinet(ctx, lower, [x0 + 0.02, x1 - 0.02], [0.32, 1.18], [0.28, 2.26], 'gpu.mgmt', `Network / management rack ${i - 3}`, { led: 'cyan', mat: p.cabinetDark });
    } else {
      const n = i < 4 ? i + 1 : i - 1;
      // Rear liquid manifold (supply / return) on each GPU rack.
      pipe(ctx, lower, [x0 + 0.18, 1.24, 0.4], [x0 + 0.18, 1.24, 2.2], 0.03, p.supply, 'gpu.piping', `Rack ${n} supply manifold`);
      pipe(ctx, lower, [x1 - 0.18, 1.24, 0.4], [x1 - 0.18, 1.24, 2.2], 0.03, p.ret, 'gpu.piping', `Rack ${n} return manifold`);
      // Four 200 A 3P inputs.
      for (let k = 0; k < 4; k++) {
        box(ctx, lower, [x0 + 0.1 + k * 0.11, x0 + 0.18 + k * 0.11], [1.2, 1.28], [2.3, 2.38], p.amber, 'gpu.rowend', `Rack ${n} power input ${k + 1}`);
      }
    }
  });

  // Overhead liquid headers behind the racks feeding every GPU position.
  pipe(ctx, lower, [1.0, 1.45, 2.48], [11.85, 1.45, 2.48], 0.075, p.supply, 'gpu.piping', 'Secondary supply header (45 °C)');
  pipe(ctx, lower, [2.1, 1.7, 2.48], [11.85, 1.7, 2.48], 0.075, p.ret, 'gpu.piping', 'Secondary return header (55 °C)');
  RACK_X.forEach(([x0, x1], i) => {
    if (GPU_RACK_ROLES[i] === 'mgmt') return;
    pipe(ctx, lower, [x0 + 0.18, 1.45, 2.48], [x0 + 0.18, 1.24, 2.2], 0.025, p.supply, 'gpu.piping');
    pipe(ctx, lower, [x1 - 0.18, 1.7, 2.48], [x1 - 0.18, 1.24, 2.2], 0.025, p.ret, 'gpu.piping');
  });

  // Plant zone x 0.15–4.6: two CDUs (1+1), two row-end PDCs, one in-row cooler.
  cabinet(ctx, lower, [0.2, 1.3], [0.25, 1.45], [0.28, 2.25], 'gpu.cdu', 'CDU A — 2,000 kW L2L', { led: 'cyan' });
  cabinet(ctx, lower, [1.4, 2.5], [0.25, 1.45], [0.28, 2.25], 'gpu.cdu', 'CDU B — 2,000 kW L2L (1+1)', { led: 'cyan' });
  pipe(ctx, lower, [0.75, 1.45, 2.25], [0.75, 1.45, 2.48], 0.075, p.supply, 'gpu.piping');
  pipe(ctx, lower, [1.95, 1.7, 2.25], [1.95, 1.7, 2.48], 0.075, p.ret, 'gpu.piping');
  cabinet(ctx, lower, [2.62, 3.22], [0.25, 1.1], [0.28, 2.2], 'gpu.rowend', 'Row-end power distribution cabinet A', { led: 'amber' });
  cabinet(ctx, lower, [3.3, 3.9], [0.25, 1.1], [0.28, 2.2], 'gpu.rowend', 'Row-end power distribution cabinet B', { led: 'amber' });
  cabinet(ctx, lower, [3.98, 4.56], [0.25, 1.25], [0.28, 2.2], 'gpu.inrow', 'In-row precision air conditioner 1 (65 kW)', { mat: p.white, led: 'cyan' });
  // Two further in-row coolers in the rear aisle (positions indicative).
  cabinet(ctx, lower, [6.3, 6.9], [1.85, 2.1], [0.28, 2.2], 'gpu.inrow', 'In-row precision air conditioner 2 (65 kW)', { mat: p.white, faceY: 'min' });
  cabinet(ctx, lower, [9.7, 10.3], [1.85, 2.1], [0.28, 2.2], 'gpu.inrow', 'In-row precision air conditioner 3 (65 kW, 2+1)', { mat: p.white, faceY: 'min' });

  // Overhead power busway and data tray.
  box(ctx, lower, [2.6, 11.9], [1.92, 2.04], [2.6, 2.7], p.copper, 'gpu.rowend', 'AC 400 V busway (4 × 1,600 A feeds)');
  box(ctx, lower, [2.6, 11.9], [0.6, 0.9], [2.55, 2.6], p.tray, 'gpu.cabling', 'Data cable tray');
  // VESDA sampling pipe.
  pipe(ctx, lower, [0.3, 1.0, 2.66], [11.9, 1.0, 2.66], 0.014, p.fire, 'gpu.fire', 'VESDA sampling pipe');
  // Monitoring panel.
  box(ctx, lower, [4.62, 4.72], [1.5, 2.0], [1.2, 1.9], p.panel, 'gpu.monitor', 'Environmental & power monitoring panel');

  // ---- Upper technical tier (z 2.9–5.8) ----
  box(ctx, upper, [0.12, 12.07], [0.1, 2.34], [2.98, 3.02], p.floor, 'gpu.cabling', 'Upper tier service floor');
  // Primary loop (41/51 °C) headers connecting the external pipework to the CDUs.
  pipe(ctx, upper, [0.5, 0.55, 3.35], [11.9, 0.55, 3.35], 0.1, p.supply, 'gpu.piping', 'Primary supply header (41 °C)');
  pipe(ctx, upper, [0.5, 0.95, 3.8], [11.9, 0.95, 3.8], 0.1, p.ret, 'gpu.piping', 'Primary return header (51 °C)');
  pipe(ctx, upper, [0.75, 0.55, 3.35], [0.75, 0.55, 2.95], 0.08, p.supply, 'gpu.cdu', 'Primary drop to CDU A');
  pipe(ctx, upper, [1.95, 0.95, 3.8], [1.95, 0.95, 2.95], 0.08, p.ret, 'gpu.cdu', 'Primary drop to CDU B');
  // Isolation valves on headers.
  for (const x of [3, 6, 9]) {
    box(ctx, upper, [x - 0.08, x + 0.08], [0.43, 0.67], [3.23, 3.47], p.steel, 'gpu.piping', 'Isolation valve');
    box(ctx, upper, [x - 0.08, x + 0.08], [0.83, 1.07], [3.68, 3.92], p.steel, 'gpu.piping', 'Isolation valve');
  }
  // Four AC 400 V / 1,600 A feeders.
  for (let k = 0; k < 4; k++) {
    box(ctx, upper, [0.6, 11.9], [1.55 + k * 0.17, 1.65 + k * 0.17], [5.25, 5.4], p.copper, 'gpu.rowend', `AC 400 V / 1,600 A feeder ${k + 1}`);
  }
  box(ctx, upper, [0.6, 11.9], [1.4, 2.25], [4.7, 4.75], p.tray, 'gpu.cabling', 'Upper cable containment');
  // Clean-agent cylinders and control panel.
  for (const [x, y] of [[11.3, 1.7], [11.7, 1.7]] as [number, number][]) {
    vessel(ctx, upper, [x, y], [3.05, 4.45], 0.16, p.fire, 'gpu.fire', 'Clean-agent suppression cylinder');
  }
  box(ctx, upper, [10.6, 10.95], [2.15, 2.3], [3.6, 4.6], p.fire, 'gpu.fire', 'Fire detection & release panel');
  box(ctx, upper, [0.2, 0.6], [2.1, 2.3], [3.4, 4.6], p.panel, 'gpu.monitor', 'Infrastructure monitoring & access control panel');
  pipe(ctx, upper, [0.3, 1.2, 5.6], [11.9, 1.2, 5.6], 0.014, p.fire, 'gpu.fire', 'VESDA sampling pipe');
}

// ---------------------------------------------------------------------------
// 4.8 MW IT Power POD interior (pod.glb), per the supply scope.
// ---------------------------------------------------------------------------

function buildPower48(ctx: Ctx, lower: THREE.Group) {
  const p = ctx.pal;
  box(ctx, lower, [0.12, 12.07], [0.1, 2.33], [0.12, 0.18], p.floor, 'pp48.cabling', 'Equipment floor');
  const back: [number, number] = [1.45, 2.3];
  const front: [number, number] = [0.18, 0.95];
  const H: [number, number] = [0.18, 2.35];
  // Back lineup.
  cabinet(ctx, lower, [0.3, 2.7], back, H, 'pp48.ipm', 'Integrated power module A', { led: 'amber', faceY: 'min' });
  cabinet(ctx, lower, [2.75, 3.05], back, H, 'pp48.inrow', 'In-row precision AC 1', { mat: p.white, led: 'none', faceY: 'min' });
  cabinet(ctx, lower, [3.1, 4.1], back, H, 'pp48.ups', 'Modular UPS 1', { faceY: 'min' });
  cabinet(ctx, lower, [4.15, 5.15], back, H, 'pp48.ups', 'Modular UPS 2', { faceY: 'min' });
  cabinet(ctx, lower, [5.2, 5.5], back, H, 'pp48.inrow', 'In-row precision AC 2', { mat: p.white, led: 'none', faceY: 'min' });
  cabinet(ctx, lower, [5.55, 6.15], back, H, 'pp48.combiner', 'Battery combiner cabinet 1', { led: 'amber', faceY: 'min' });
  cabinet(ctx, lower, [6.2, 6.8], back, H, 'pp48.combiner', 'Battery combiner cabinet 2', { led: 'amber', faceY: 'min' });
  cabinet(ctx, lower, [6.85, 7.15], back, H, 'pp48.inrow', 'In-row precision AC 3', { mat: p.white, led: 'none', faceY: 'min' });
  cabinet(ctx, lower, [7.2, 8.2], back, H, 'pp48.ups', 'Modular UPS 3', { faceY: 'min' });
  cabinet(ctx, lower, [8.25, 9.25], back, H, 'pp48.ups', 'Modular UPS 4', { faceY: 'min' });
  cabinet(ctx, lower, [9.3, 9.6], back, H, 'pp48.inrow', 'In-row precision AC 4', { mat: p.white, led: 'none', faceY: 'min' });
  cabinet(ctx, lower, [9.65, 12.0], back, H, 'pp48.ipm', 'Integrated power module B', { led: 'amber', faceY: 'min' });
  // Front lineup.
  cabinet(ctx, lower, [4.2, 4.5], front, H, 'pp48.inrow', 'In-row precision AC 5', { mat: p.white, led: 'none', faceY: 'max' });
  cabinet(ctx, lower, [4.55, 5.15], front, H, 'pp48.combiner', 'Battery combiner cabinet 3', { led: 'amber', faceY: 'max' });
  cabinet(ctx, lower, [7.2, 7.8], front, H, 'pp48.combiner', 'Battery combiner cabinet 4', { led: 'amber', faceY: 'max' });
  cabinet(ctx, lower, [7.85, 8.15], front, H, 'pp48.inrow', 'In-row precision AC 6', { mat: p.white, led: 'none', faceY: 'max' });
  // Room-level precision AC: four wall units.
  for (const [x, label] of [[0.6, 1], [3.2, 2], [9.2, 3], [11.4, 4]] as [number, number][]) {
    box(ctx, lower, [x - 0.45, x + 0.45], [0.14, 0.42], [2.05, 2.6], p.white, 'pp48.room', `Room-level precision AC ${label}`);
  }
  // Overhead cable trays and DC bus to battery containers.
  box(ctx, lower, [0.3, 12.0], [1.6, 2.15], [2.55, 2.6], p.tray, 'pp48.cabling', 'Power cable tray');
  box(ctx, lower, [0.3, 12.0], [0.9, 1.1], [2.62, 2.7], p.copper, 'pp48.cabling', 'DC cabling to battery containers');
  // Fire protection: three systems.
  for (const [x, label] of [[11.35, 'Fire protection system 1'], [11.7, 'Fire protection system 2']] as [number, string][]) {
    vessel(ctx, lower, [x, 0.5], [0.2, 1.6], 0.16, p.fire, 'pp48.fire', label);
  }
  vessel(ctx, lower, [0.55, 0.5], [0.2, 1.6], 0.16, p.fire, 'pp48.fire', 'Fire protection system 3');
  box(ctx, lower, [1.1, 1.55], [0.15, 0.3], [1.0, 1.9], p.panel, 'pp48.monitor', 'Environmental & power monitoring system');
}

// ---------------------------------------------------------------------------
// 2 MW IT Power POD interior (pod.glb), per the 2 MW Power POD specification.
// MV room (RMU + transformer) and LV room (switchboard, UPS, batteries, CRAH),
// separate fire cells. Scaled from ≈ 17.3 m to the supplied 12.19 m shell.
// ---------------------------------------------------------------------------

function buildPower2(ctx: Ctx, lower: THREE.Group) {
  const p = ctx.pal;
  box(ctx, lower, [0.12, 12.07], [0.1, 2.33], [0.12, 0.18], p.floor, 'pp2.swb', 'Equipment floor');
  // Fire-cell partition.
  box(ctx, lower, [3.55, 3.65], [0.1, 2.33], [0.18, 2.8], p.partition, 'pp2.fire', 'EI60 fire-cell partition (MV / LV)');
  // MV room.
  cabinet(ctx, lower, [0.3, 1.5], [1.45, 2.25], [0.18, 1.9], 'pp2.rmu', 'Ring main unit — 24 kV vacuum, SF6-free', { faceY: 'min', led: 'amber' });
  const tx = new THREE.Group();
  box(ctx, tx, [1.75, 3.35], [0.55, 1.55], [0.18, 0.32], p.steel, 'pp2.tx', '2,500 kVA cast-resin transformer');
  for (const x of [2.05, 2.55, 3.05]) vessel(ctx, tx, [x, 1.05], [0.32, 1.85], 0.2, p.hot, 'pp2.tx', '2,500 kVA cast-resin transformer — phase winding');
  box(ctx, tx, [1.75, 3.35], [0.85, 1.25], [1.85, 2.05], p.copper, 'pp2.tx', 'Transformer LV busbar (4,000 A)');
  lower.add(tx);
  // Extract fans on end wall.
  box(ctx, lower, [0.12, 0.25], [0.45, 0.95], [1.9, 2.4], p.steel, 'pp2.fans', 'MV room extract fan 1');
  box(ctx, lower, [0.12, 0.25], [1.25, 1.75], [1.9, 2.4], p.steel, 'pp2.fans', 'MV room extract fan 2');
  // LV room — switchboard lineup along the back wall.
  const sections: [number, number, string, 'amber' | 'cyan'][] = [
    [3.75, 4.75, 'Transformer incomer — 4,000 A', 'amber'],
    [4.8, 5.8, 'Generator incomer — 4,000 A (interlocked)', 'amber'],
    [5.85, 6.85, 'UPS feed sections — 2 × 2,000 A', 'amber'],
    [6.9, 7.6, 'UPS bypass section (key interlocked)', 'amber'],
    [7.65, 8.85, 'Client short-break section', 'cyan'],
    [8.9, 10.1, 'Client no-break section', 'cyan'],
    [10.15, 10.75, 'Internal distribution boards', 'cyan'],
  ];
  for (const [x0, x1, label, led] of sections) cabinet(ctx, lower, [x0, x1], [1.5, 2.3], [0.18, 2.3], 'pp2.swb', label, { faceY: 'min', led });
  cabinet(ctx, lower, [10.85, 11.45], [1.5, 2.3], [0.18, 2.3], 'pp2.crah', 'CRAH 1 — 53 kW', { mat: p.white, faceY: 'min', led: 'none' });
  cabinet(ctx, lower, [11.5, 12.0], [1.5, 2.3], [0.18, 2.3], 'pp2.crah', 'CRAH 2 — 53 kW', { mat: p.white, faceY: 'min', led: 'none' });
  // Front: 2 UPS and 12 battery cabinets.
  cabinet(ctx, lower, [3.8, 4.9], [0.18, 0.98], [0.18, 2.1], 'pp2.ups', 'UPS 1 — 1,020 kW double conversion', { faceY: 'max' });
  cabinet(ctx, lower, [5.0, 6.1], [0.18, 0.98], [0.18, 2.1], 'pp2.ups', 'UPS 2 — 1,020 kW double conversion', { faceY: 'max' });
  for (let i = 0; i < 12; i++) {
    const x0 = 6.3 + i * 0.47;
    cabinet(ctx, lower, [x0, x0 + 0.43], [0.18, 0.88], [0.18, 2.05], 'pp2.batt', `Lithium-ion battery cabinet ${i + 1} — 34.6 kWh`, { mat: p.battery, faceY: 'max' });
  }
  box(ctx, lower, [3.75, 12.0], [1.0, 1.4], [2.5, 2.56], p.tray, 'pp2.swb', 'Power cable tray');
  vessel(ctx, lower, [0.5, 0.4], [0.2, 1.5], 0.15, p.fire, 'pp2.fire', 'Clean-agent cylinder (MV room)');
  vessel(ctx, lower, [3.95, 1.25], [0.2, 1.5], 0.15, p.fire, 'pp2.fire', 'Clean-agent cylinder (LV room)');
}

// ---------------------------------------------------------------------------
// SOFC array (sofc.glb): two containers (lower z 0.46–3.34, upper z 3.90–6.79),
// x 0–12.95, y 0–2.43. Each container holds two 500 kW units (the model shows
// a label per unit at x 0.95–4.70 and x 7.85–11.60).
// ---------------------------------------------------------------------------

function buildSofcUnit(ctx: Ctx, parent: THREE.Group, x0: number, z0: number, n: number) {
  const p = ctx.pal;
  const z = (a: number, b: number): [number, number] => [z0 + a, z0 + b];
  box(ctx, parent, [x0 + 0.05, x0 + 6.35], [0.1, 2.33], z(0.0, 0.05), p.floor, `sofc.structure`, `Unit ${n} floor`);
  // Hot box containing stack modules.
  const hb = box(ctx, parent, [x0 + 0.25, x0 + 2.45], [0.35, 2.05], z(0.05, 2.15), p.hot, 'sofc.stack', `Unit ${n} — insulated hot box (SOFC stack modules)`);
  hb.userData.temp = '750 °C ± 50 °C';
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 2; j++) {
      box(ctx, parent, [x0 + 0.45 + i * 0.65, x0 + 0.95 + i * 0.65], [0.3, 0.34], z(0.3 + j * 0.9, 1.0 + j * 0.9), p.amber, 'sofc.stack', `Unit ${n} — planar stack module`);
    }
  }
  // Fuel processing: desulphuriser vessels and reformer.
  vessel(ctx, parent, [x0 + 2.85, 0.75], z(0.05, 1.9), 0.22, p.steel, 'sofc.fuel-proc', `Unit ${n} — desulphuriser vessel A`);
  vessel(ctx, parent, [x0 + 2.85, 1.45], z(0.05, 1.9), 0.22, p.steel, 'sofc.fuel-proc', `Unit ${n} — desulphuriser vessel B`);
  box(ctx, parent, [x0 + 3.2, x0 + 3.9], [0.5, 1.9], z(0.05, 1.5), p.panel, 'sofc.fuel-proc', `Unit ${n} — reformer & pressure regulation skid`);
  // Thermal management: heat exchangers.
  pipe(ctx, parent, [x0 + 4.1, 0.6, z0 + 1.6], [x0 + 4.1, 1.8, z0 + 1.6], 0.25, p.steel, 'sofc.thermal', `Unit ${n} — recuperator / heat exchanger`);
  pipe(ctx, parent, [x0 + 4.1, 0.6, z0 + 0.8], [x0 + 4.1, 1.8, z0 + 0.8], 0.25, p.steel, 'sofc.thermal', `Unit ${n} — heat-recovery exchanger (CHP interface)`);
  // Power conversion cabinets and PLC.
  cabinet(ctx, parent, [x0 + 4.55, x0 + 5.35], [1.4, 2.25], z(0.05, 2.1), 'sofc.pcs', `Unit ${n} — DC/AC inverter`, { faceY: 'min', led: 'amber' });
  cabinet(ctx, parent, [x0 + 5.4, x0 + 5.95], [1.4, 2.25], z(0.05, 2.1), 'sofc.pcs', `Unit ${n} — grid-connect / off-grid control`, { faceY: 'min', led: 'amber' });
  cabinet(ctx, parent, [x0 + 4.55, x0 + 5.15], [0.18, 0.75], z(0.05, 1.9), 'sofc.control', `Unit ${n} — PLC control cabinet`, { faceY: 'max', led: 'cyan' });
  // Gas detection and emergency shutdown.
  box(ctx, parent, [x0 + 3.0, x0 + 3.15], [2.28, 2.33], z(2.1, 2.3), p.cyan, 'sofc.safety', `Unit ${n} — gas leak detector`);
  box(ctx, parent, [x0 + 5.6, x0 + 5.8], [0.12, 0.16], z(1.2, 1.4), p.fire, 'sofc.safety', `Unit ${n} — emergency shutdown`);
  // Internal fuel line.
  pipe(ctx, parent, [x0 + 2.85, 1.1, z0 + 2.3], [x0 + 6.2, 1.1, z0 + 2.3], 0.04, p.amber, 'sofc.fuel-proc', `Unit ${n} — natural gas feed`);
}

function buildSofc(ctx: Ctx, lower: THREE.Group, upper: THREE.Group) {
  buildSofcUnit(ctx, lower, 0.05, 0.55, 1);
  buildSofcUnit(ctx, lower, 6.5, 0.55, 2);
  buildSofcUnit(ctx, upper, 0.05, 3.98, 3);
  buildSofcUnit(ctx, upper, 6.5, 3.98, 4);
  box(ctx, lower, [6.42, 6.48], [0.1, 2.33], [0.6, 3.25], ctx.pal.partition, 'sofc.structure', 'Unit partition');
  box(ctx, upper, [6.42, 6.48], [0.1, 2.33], [4.0, 6.7], ctx.pal.partition, 'sofc.structure', 'Unit partition');
}

export function buildInterior(variant: InteriorVariant): InteriorBuild {
  const ctx: Ctx = { pal: palette(), parts: [], geos: [] };
  const group = new THREE.Group();
  group.name = `interior-${variant}`;
  const lower = new THREE.Group();
  const upper = new THREE.Group();
  group.add(lower, upper);
  if (variant === 'gpu') buildGpu(ctx, lower, upper);
  else if (variant === 'power-48') buildPower48(ctx, lower);
  else if (variant === 'power-2') buildPower2(ctx, lower);
  else buildSofc(ctx, lower, upper);
  const mats = Object.values(ctx.pal) as THREE.Material[];
  return {
    group,
    upper,
    lower,
    parts: ctx.parts,
    dispose: () => {
      ctx.geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Battery container (conceptual geometry — no supplied 3D model).
 * 20 ft high-cube footprint with four lithium battery units. Native Z-up coordinates.
 */
export function buildBatteryContainer(index: number): InteriorBuild {
  const ctx: Ctx = { pal: palette(), parts: [], geos: [] };
  const group = new THREE.Group();
  const lower = new THREE.Group();
  const upper = new THREE.Group();
  group.add(lower, upper);
  const shellMat = new THREE.MeshStandardMaterial({ color: '#0a1424', metalness: 0.45, roughness: 0.55 });
  const shell = box(ctx, lower, [0, 6.06], [0, 2.44], [0, 2.9], shellMat, 'pp48.battcont', `Battery container ${index + 1} (conceptual)`);
  shell.userData.representation = 'conceptual';
  shell.userData.shell = true;
  // Louvre band and brand stripe.
  box(ctx, lower, [0.4, 5.66], [-0.01, 0.0], [2.2, 2.5], ctx.pal.cabinetDark, 'pp48.battcont', `Battery container ${index + 1} (conceptual)`);
  box(ctx, lower, [0.3, 1.2], [-0.012, -0.002], [1.8, 1.95], ctx.pal.cyan, 'pp48.battcont', `Battery container ${index + 1} (conceptual)`);
  for (let i = 0; i < 4; i++) {
    const g = cabinet(ctx, lower, [0.4 + i * 1.35, 1.55 + i * 1.35], [0.9, 1.9], [0.15, 2.3], 'pp48.batt', `Lithium battery unit ${index * 4 + i + 1}`, { mat: ctx.pal.battery });
    g.userData.representation = 'conceptual';
    g.visible = false; // shown in interior mode only
    g.userData.interiorOnly = true;
  }
  ctx.parts.forEach((p) => (p.userData.representation = 'conceptual'));
  const mats = [...(Object.values(ctx.pal) as THREE.Material[]), shellMat];
  return { group, upper, lower, parts: ctx.parts, dispose: () => { ctx.geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); } };
}

/** External dry cooler (conceptual geometry — balance of plant). Native Z-up. */
export function buildDryCooler(): InteriorBuild {
  const ctx: Ctx = { pal: palette(), parts: [], geos: [] };
  const group = new THREE.Group();
  const lower = new THREE.Group();
  group.add(lower);
  box(ctx, lower, [0, 6.0], [0, 2.2], [0.6, 2.4], ctx.pal.steel, 'bop.drycooler', 'Dry cooler — 1,250 kW (conceptual)');
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 2; j++) {
      vessel(ctx, lower, [0.8 + i * 1.45, 0.55 + j * 1.1], [2.4, 2.46], 0.45, ctx.pal.cabinetDark, 'bop.drycooler', 'Dry cooler fan');
    }
  }
  for (const x of [0.2, 5.8]) for (const y of [0.2, 2.0]) box(ctx, lower, [x - 0.08, x + 0.08], [y - 0.08, y + 0.08], [0, 0.6], ctx.pal.steel, 'bop.drycooler');
  ctx.parts.forEach((p) => (p.userData.representation = 'conceptual'));
  const mats = Object.values(ctx.pal) as THREE.Material[];
  return { group, upper: new THREE.Group(), lower, parts: ctx.parts, dispose: () => { ctx.geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); } };
}
