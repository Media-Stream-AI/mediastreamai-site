/**
 * Technical hotspots for the 3D explorer, in each model's native Z-up
 * coordinates. `representation` states what the hotspot points at:
 *  - model-geometry:   a mesh in the supplied GLB
 *  - interior-rebuild: rebuilt interior equipment (indicative arrangement)
 *  - conceptual:       an interface or system not present as geometry
 */
import type { ModelId } from './models';

export type Representation = 'model-geometry' | 'interior-rebuild' | 'conceptual';

export interface Hotspot {
  id: string;
  label: string;
  position: [number, number, number];
  representation: Representation;
  componentId?: string;
  specIds: string[];
  detail: string;
  /** Only shown when the interior is revealed. */
  interior?: boolean;
  variant?: 'power-48' | 'power-2';
}

export const HOTSPOTS: Record<ModelId, Hotspot[]> = {
  sofc: [
    { id: 'sofc-u1', label: 'Fuel cell unit 1', position: [3.2, -0.05, 2.0], representation: 'model-geometry', componentId: 'sofc.stack', specIds: ['sofc.unit.output', 'sofc.eff'], detail: '500 kW AC solid oxide fuel cell unit, lower tier.' },
    { id: 'sofc-u2', label: 'Fuel cell unit 2', position: [9.7, -0.05, 2.0], representation: 'model-geometry', componentId: 'sofc.stack', specIds: ['sofc.unit.output'], detail: '500 kW AC unit, lower tier.' },
    { id: 'sofc-u3', label: 'Fuel cell unit 3', position: [3.2, -0.05, 5.4], representation: 'model-geometry', componentId: 'sofc.stack', specIds: ['sofc.unit.output'], detail: '500 kW AC unit, upper tier.' },
    { id: 'sofc-u4', label: 'Fuel cell unit 4', position: [9.7, -0.05, 5.4], representation: 'model-geometry', componentId: 'sofc.stack', specIds: ['sofc.unit.output'], detail: '500 kW AC unit, upper tier.' },
    { id: 'sofc-gas', label: 'Natural gas inlet', position: [-1.65, 0.2, 4.45], representation: 'model-geometry', componentId: 'sofc.manifold', specIds: ['sofc.array.gas', 'sofc.gas.pressure', 'sofc.gas.quality'], detail: 'Gas connection and instrumentation at the array end. Upstream regulation and metering are site scope.' },
    { id: 'sofc-fuel', label: 'Fuel distribution header', position: [6.5, 1.25, 7.1], representation: 'model-geometry', componentId: 'sofc.manifold', specIds: ['sofc.array.fuel'], detail: 'Stainless steel distribution and exhaust manifolds above the upper units.' },
    { id: 'sofc-exhaust', label: 'Exhaust & heat recovery interface', position: [6.0, 1.0, 8.2], representation: 'model-geometry', componentId: 'sofc.thermal', specIds: ['sofc.chp'], detail: 'High-temperature exhaust; heat-recovery interface for CHP. Recoverable heat depends on the site heat-recovery design.' },
    { id: 'sofc-elec', label: 'Electrical output', position: [12.95, 1.2, 1.4], representation: 'conceptual', componentId: 'sofc.pcs', specIds: ['sofc.voltage', 'sofc.pf'], detail: '380 V ±10% three-phase AC from each unit, collected to the IT Power POD generator incomer.' },
    { id: 'sofc-struct', label: 'Structure, platform & stair', position: [-1.4, -4.2, 2.0], representation: 'model-geometry', componentId: 'sofc.structure', specIds: ['sofc.foundation', 'sofc.unit.mass'], detail: 'Two-tier steel structure with grating platform, guard rails and stair access for maintenance. Stacking subject to structural approval.' },
    { id: 'sofc-safety', label: 'Safety monitoring', position: [3.1, 2.3, 2.8], representation: 'interior-rebuild', componentId: 'sofc.safety', specIds: ['sofc.ip'], detail: 'Gas leak detection with automatic isolation, over-temperature and electrical protection, emergency shutdown.', interior: true },
    { id: 'sofc-hotbox', label: 'Stack hot box', position: [1.4, 1.2, 1.8], representation: 'interior-rebuild', componentId: 'sofc.stack', specIds: ['sofc.stack.temp', 'sofc.start'], detail: 'Planar stack modules in an insulated hot box operating at 750 °C ± 50 °C.', interior: true },
    { id: 'sofc-pcs', label: 'Power conversion', position: [11.4, 1.8, 2.0], representation: 'interior-rebuild', componentId: 'sofc.pcs', specIds: ['sofc.voltage', 'sofc.mode'], detail: 'DC/AC inverters with grid-connected / stand-alone control.', interior: true },
  ],
  pod: [
    { id: 'pod-input', label: 'Electrical input', position: [0.0, 1.2, 1.4], representation: 'conceptual', specIds: ['pp2.inputs', 'pp48.rated'], detail: 'Generator (SOFC) and MV/grid incomers. The 4.8 MW rating is distribution and protection capacity, not generation.' },
    { id: 'pod-ipm', label: 'Integrated power modules', position: [1.5, 1.9, 1.6], representation: 'interior-rebuild', componentId: 'pp48.ipm', specIds: ['pp48.ipm'], detail: 'Two integrated distribution and protection lineups.', interior: true, variant: 'power-48' },
    { id: 'pod-ups', label: 'Modular UPS', position: [4.1, 1.9, 1.6], representation: 'interior-rebuild', componentId: 'pp48.ups', specIds: ['pp48.ups'], detail: 'Four modular UPS frames.', interior: true, variant: 'power-48' },
    { id: 'pod-comb', label: 'Battery combiners', position: [6.2, 1.9, 1.6], representation: 'interior-rebuild', componentId: 'pp48.combiner', specIds: ['pp48.combiner', 'pp48.batt'], detail: 'Four combiner cabinets connecting 20 lithium battery units in five battery containers.', interior: true, variant: 'power-48' },
    { id: 'pod-cool', label: 'Precision cooling', position: [3.2, 0.3, 2.3], representation: 'interior-rebuild', componentId: 'pp48.room', specIds: ['pp48.cooling'], detail: 'Six in-row and four room-level precision air conditioners.', interior: true, variant: 'power-48' },
    { id: 'pod-fire48', label: 'Fire protection', position: [11.5, 0.5, 1.2], representation: 'interior-rebuild', componentId: 'pp48.fire', specIds: ['pp48.safety'], detail: 'Fire protection systems with detection; access control and video surveillance across the system.', interior: true, variant: 'power-48' },
    { id: 'pod-mon48', label: 'Monitoring', position: [1.3, 0.2, 1.5], representation: 'interior-rebuild', componentId: 'pp48.monitor', specIds: ['pp48.safety'], detail: 'Environmental & power monitoring feeding MOTHER SENTINEL.', interior: true, variant: 'power-48' },
    { id: 'pod-rmu', label: 'Switchgear (MV)', position: [0.9, 1.85, 1.3], representation: 'interior-rebuild', componentId: 'pp2.rmu', specIds: ['pp2.inputs'], detail: '24 kV ring main unit with transformer protection.', interior: true, variant: 'power-2' },
    { id: 'pod-tx', label: 'Transformer', position: [2.55, 1.05, 2.1], representation: 'interior-rebuild', componentId: 'pp2.tx', specIds: ['pp2.tx'], detail: '2,500 kVA 22 kV / 400 V cast-resin transformer.', interior: true, variant: 'power-2' },
    { id: 'pod-swb', label: 'LV switchboard', position: [7.2, 1.9, 1.6], representation: 'interior-rebuild', componentId: 'pp2.swb', specIds: ['pp2.lv'], detail: 'Form 4a, 4,000 A, interlocked transformer and generator incomers, UPS bypass and client sections.', interior: true, variant: 'power-2' },
    { id: 'pod-ups2', label: 'UPS', position: [5.0, 0.6, 1.5], representation: 'interior-rebuild', componentId: 'pp2.ups', specIds: ['pp2.ups', 'pp2.protected'], detail: '2 × 1,020 kW double-conversion UPS (not full-load N+1).', interior: true, variant: 'power-2' },
    { id: 'pod-batt2', label: 'Battery systems', position: [9.0, 0.5, 1.4], representation: 'interior-rebuild', componentId: 'pp2.batt', specIds: ['pp2.battery', 'pp2.runtime'], detail: '12 lithium-ion cabinets, 415 kWh; 6 minutes at full load (end of life).', interior: true, variant: 'power-2' },
    { id: 'pod-crah', label: 'Mechanical cooling', position: [11.4, 1.9, 1.6], representation: 'interior-rebuild', componentId: 'pp2.crah', specIds: ['pp2.cooling'], detail: '2 × 53 kW CRAH units with common plenum.', interior: true, variant: 'power-2' },
    { id: 'pod-out', label: 'Protected IT output', position: [12.19, 1.2, 1.4], representation: 'conceptual', specIds: ['pp2.protected', 'pp48.rated'], detail: 'UPS-protected AC distribution to the GPU Compute PODs.' },
    { id: 'pod-safety', label: 'Monitoring & safety equipment', position: [6.45, -0.08, 2.0], representation: 'model-geometry', specIds: ['pp2.fire', 'pp2.bms'], detail: 'Hazard labelling and controlled access on the supplied enclosure; detection and suppression inside.' },
  ],
  gpu: [
    { id: 'gpu-racks', label: 'GPU compute racks', position: [6.0, -0.05, 1.4], representation: 'model-geometry', componentId: 'gpu.rack', specIds: ['gpu.racks', 'gpu.form', 'gpu.cooling'], detail: 'Eight 230 kW liquid-cooled rack positions behind the front glazing. GPU racks are customer-supplied.' },
    { id: 'gpu-mgmt', label: 'Network & management racks', position: [8.35, -0.05, 1.4], representation: 'model-geometry', componentId: 'gpu.mgmt', specIds: ['gpu.mgmt'], detail: 'Two 20 kW air-cooled racks for fabric, management and storage.' },
    { id: 'gpu-supply', label: 'Cooling supply', position: [7.0, -0.35, 3.35], representation: 'model-geometry', componentId: 'gpu.piping', specIds: ['gpu.primary'], detail: 'External primary supply pipework (blue) to the CDUs.' },
    { id: 'gpu-return', label: 'Cooling return', position: [9.0, -0.35, 3.82], representation: 'model-geometry', componentId: 'gpu.piping', specIds: ['gpu.primary'], detail: 'External primary return pipework (red) to dry coolers.' },
    { id: 'gpu-upper', label: 'Upper technical tier', position: [4.0, -0.08, 4.6], representation: 'model-geometry', specIds: ['gpu.power', 'gpu.fire'], detail: 'Mechanical and electrical services tier: primary headers, 400 V feeders, containment and fire systems.' },
    { id: 'gpu-lower', label: 'Lower compute tier', position: [2.0, -0.08, 1.6], representation: 'model-geometry', specIds: ['gpu.enclosure'], detail: 'Compute tier with anti-static floor, plant zone and rack hall.' },
    { id: 'gpu-cdu', label: 'CDUs & heat-rejection interface', position: [1.3, 0.8, 1.5], representation: 'interior-rebuild', componentId: 'gpu.cdu', specIds: ['gpu.cdu', 'gpu.loop', 'gpu.primary'], detail: '2 × 2,000 kW L2L CDUs (1+1). Server loop 45/55 °C; primary loop 41/51 °C to external dry coolers.', interior: true },
    { id: 'gpu-elec', label: 'Electrical distribution', position: [3.3, 0.7, 1.5], representation: 'interior-rebuild', componentId: 'gpu.rowend', specIds: ['gpu.power', 'gpu.ups'], detail: 'Row-end distribution cabinets and 400 V busway; 4 × 200 A 3P inputs per GPU rack.', interior: true },
    { id: 'gpu-inrow', label: 'In-row cooling', position: [4.27, 0.8, 1.5], representation: 'interior-rebuild', componentId: 'gpu.inrow', specIds: ['gpu.air', 'gpu.inrow'], detail: 'Three 65 kW in-row precision coolers (2+1) for the 125.2 kW residual air load. Positions indicative.', interior: true },
    { id: 'gpu-fire', label: 'Fire protection', position: [11.5, 1.7, 4.0], representation: 'interior-rebuild', componentId: 'gpu.fire', specIds: ['gpu.fire'], detail: 'Piped clean-agent suppression and VESDA in each container.', interior: true },
    { id: 'gpu-access', label: 'Maintenance access', position: [3.0, -0.08, 1.3], representation: 'model-geometry', specIds: ['gpu.enclosure'], detail: 'Service doors to the plant zone; upper tier accessed via external stair (site scope).' },
  ],
};

/** Supplied mesh names → registry component, for click selection on model geometry. */
export function componentForMesh(model: ModelId, name: string): string | undefined {
  if (model === 'gpu') {
    if (name.startsWith('pipes_')) return 'gpu.piping';
    if (name === 'bot_rack' || name.startsWith('bot_rackf')) return 'gpu.rack';
  }
  if (model === 'sofc') {
    if (name.startsWith('steel_')) return 'sofc.structure';
    if (name.startsWith('pipes_')) return 'sofc.manifold';
    if (name.includes('sofc')) return 'sofc.stack';
  }
  return undefined;
}
