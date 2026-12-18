/**
 * MSAI Modular — authoritative technical specification registry.
 *
 * Every specification value shown anywhere on the site (product pages, 3D
 * hotspots, configurator, architecture diagrams, datasheets, proposal PDFs)
 * is read from this module. Do not hard-code engineering values elsewhere.
 *
 * Public-safety rules for this file (the repository is public):
 *  - No supplier, manufacturer or component brand names. MSAI Modular is the
 *    only brand. Sources are described generically and held privately by MSAI.
 *  - No procurement costs, margins or commercial pricing.
 *  - No site locations, security topology or credentials.
 *
 * Each value carries a `basis` (what kind of number it is) and a `status`
 * (how it is verified) so the UI can distinguish nameplate, target and
 * site-engineered figures.
 */

export const REGISTRY_VERSION = '2026.12.18-r1';
export const REGISTRY_DATE = '2026-12-18';

/** What kind of number a value is. */
export type Basis =
  | 'nameplate' // equipment rating stated in supplier documentation
  | 'design' // design-layout value (arrangement, quantities, temperatures)
  | 'target' // MSAI design or performance target, not a measured result
  | 'calculated' // derived from other registry values by the calculation library
  | 'indicative' // planning value, subject to site engineering / supplier confirmation
  | 'commercial'; // commercial programme wording

/** How a value has been verified. */
export type Status =
  | 'supplier-document' // stated in a current supplier technical document held by MSAI
  | 'supplier-to-confirm' // supplier-stated but subject to final configuration / confirmation
  | 'msai-stated' // MSAI reference specification, supplier rating not yet itemised
  | 'calculated' // reproducible from the calculation library
  | 'target' // design target, not a measured or guaranteed result
  | 'commercial'; // current approved MSAI commercial wording

export interface Source {
  id: SourceId;
  title: string;
  kind: 'supplier-specification' | 'supplier-design' | 'supplier-scope' | 'msai-reference' | 'msai-commercial' | 'msai-calculation';
  revision: string;
  date: string;
  /** Public description of what the source covers. The document itself is confidential. */
  note: string;
}

export type SourceId =
  | 'SRC-SOFC-UNIT'
  | 'SRC-PP-2MW'
  | 'SRC-GPU-DESIGN'
  | 'SRC-SUPPLY-SCOPE'
  | 'SRC-MSAI-4MW-REF'
  | 'SRC-MSAI-2MW-REF'
  | 'SRC-MSAI-COMMERCIAL'
  | 'SRC-MSAI-TARGET'
  | 'SRC-CALC';

export const SOURCES: Record<SourceId, Source> = {
  'SRC-SOFC-UNIT': {
    id: 'SRC-SOFC-UNIT',
    title: '500 kW SOFC power generation unit — technical specification',
    kind: 'supplier-specification',
    revision: 'Current issue',
    date: '2026-12',
    note: 'Electrical, fuel, operating-condition, structural and safety parameters for a single 500 kW unit.',
  },
  'SRC-PP-2MW': {
    id: 'SRC-PP-2MW',
    title: '2 MW IT Power POD — technical specification',
    kind: 'supplier-specification',
    revision: 'Rev. 03',
    date: '2025-01-21',
    note: 'MV/LV system, transformer, switchboard, UPS, battery, cooling, fire and BMS specification.',
  },
  'SRC-GPU-DESIGN': {
    id: 'SRC-GPU-DESIGN',
    title: 'GPU Compute POD — container data centre design layout',
    kind: 'supplier-design',
    revision: 'Design layout',
    date: '2026-12',
    note: 'Cabinet arrangement, power distribution, liquid and air cooling, fire protection and outdoor cooling facility.',
  },
  'SRC-SUPPLY-SCOPE': {
    id: 'SRC-SUPPLY-SCOPE',
    title: 'IT POD, IT Power POD and Cooling Power POD — supply scope',
    kind: 'supplier-scope',
    revision: 'Supply scope',
    date: '2026-12',
    note: 'Itemised equipment quantities per POD type. The IT Power POD section defines the 4.8 MW IT Power POD interior.',
  },
  'SRC-MSAI-4MW-REF': {
    id: 'SRC-MSAI-4MW-REF',
    title: 'MSAI Modular 4 MW reference system',
    kind: 'msai-reference',
    revision: 'r1',
    date: '2026-12',
    note: 'Approved 4 MW system composition: 2 × 2 MW SOFC arrays, 4.8 MW IT Power POD, 2 × 1.88 MW GPU PODs.',
  },
  'SRC-MSAI-2MW-REF': {
    id: 'SRC-MSAI-2MW-REF',
    title: 'MSAI Modular 2 MW reference system',
    kind: 'msai-reference',
    revision: 'r1',
    date: '2026-12',
    note: 'Approved 2 MW system composition: 2 MW SOFC array, 2 MW IT Power POD, 1.88 MW GPU POD.',
  },
  'SRC-MSAI-COMMERCIAL': {
    id: 'SRC-MSAI-COMMERCIAL',
    title: 'MSAI Modular delivery programme wording',
    kind: 'msai-commercial',
    revision: 'Dec 2026',
    date: '2026-12-17',
    note: 'Initial delivery 120 days from order date. Additional 8 MW every 30 days + delivery.',
  },
  'SRC-MSAI-TARGET': {
    id: 'SRC-MSAI-TARGET',
    title: 'MSAI Modular engineering design targets',
    kind: 'msai-reference',
    revision: 'r1',
    date: '2026-12',
    note: 'Facility PUE design target range. Targets are not measured or guaranteed results.',
  },
  'SRC-CALC': {
    id: 'SRC-CALC',
    title: 'MSAI Modular engineering calculation library',
    kind: 'msai-calculation',
    revision: REGISTRY_VERSION,
    date: REGISTRY_DATE,
    note: 'lib/calc/engineering.ts — transparent formulas, unit tested.',
  },
};

export interface SpecValue {
  id: string;
  label: string;
  /** Numeric value in `unit`, where the value is numeric. */
  value?: number;
  unit?: string;
  /** Human-readable value, British English. */
  display: string;
  basis: Basis;
  status: Status;
  source: SourceId;
  note?: string;
}

export interface Component {
  id: string;
  name: string;
  qty: number;
  description: string;
  status: Status;
  source: SourceId;
  /** Where the 3D explorer shows it: supplied mesh geometry, rebuilt interior, or conceptual. */
  representation: 'model-geometry' | 'interior-rebuild' | 'conceptual' | 'not-shown';
}

export type ProductId = 'sofc' | 'power-pod-2' | 'power-pod-48' | 'gpu-pod';

export interface Product {
  id: ProductId;
  name: string;
  shortName: string;
  route: string;
  model: 'sofc' | 'pod' | 'gpu';
  summary: string;
  specs: SpecValue[];
  components: Component[];
  notes: string[];
}

// ---------------------------------------------------------------------------
// Primitive engineering constants (single source for calculations)
// ---------------------------------------------------------------------------

export const CONSTANTS = {
  sofcUnitKw: 500,
  sofcUnitsPerArray: 4,
  sofcElectricalEfficiencyLhv: 0.58,
  sofcGasMaxNm3PerHourPerUnit: 100,
  sofcShortTermMaxKw: 550,
  gpuRackKw: 230,
  mgmtRackKw: 20,
  gpuRacksPerPod: 8,
  mgmtRacksPerPod: 2,
  cdusPerPod: 2,
  cduRatedKw: 2000,
  cduAuxHeatKw: 15,
  psuAirHeatFraction: 0.03,
  inRowCoolerKw: 65,
  dryCoolerKw: 1250,
  powerPod2ProtectedMw: 2.0,
  powerPod48RatedMw: 4.8,
  pueTargetLow: 1.15,
  pueTargetHigh: 1.2,
  hoursPerYear: 8760,
  /** Indicative natural gas LHV used only for the flow cross-check (kWh/Nm³). */
  naturalGasLhvKwhPerNm3: 10.0,
  initialDeliveryDays: 120,
  additionalMwPerTranche: 8,
  trancheIntervalDays: 30,
} as const;

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

const sofc: Product = {
  id: 'sofc',
  name: 'MSAI Modular 2 MW SOFC Array',
  shortName: 'SOFC Array',
  route: '/products/sofc',
  model: 'sofc',
  summary:
    'Four 500 kW solid oxide fuel cell units on a two-tier steel structure, converting natural gas to AC electricity electrochemically, without combustion.',
  specs: [
    { id: 'sofc.array.units', label: 'Fuel cell units per array', value: 4, display: '4 × 500 kW', basis: 'design', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.array.output', label: 'Array AC output (rated)', value: 2.0, unit: 'MW', display: '2.0 MW AC', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT', note: '4 × 500 kW steady-state rated output. Net site output after auxiliaries is site-engineered.' },
    { id: 'sofc.unit.output', label: 'Unit rated output', value: 500, unit: 'kW', display: '500 kW AC, steady state', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.unit.max', label: 'Unit short-term maximum', value: 550, unit: 'kW', display: '550 kW AC for ≤ 30 minutes', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.unit.range', label: 'Power regulation range', display: '20–100% of rated power', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.eff', label: 'Electrical efficiency (LHV)', value: 0.58, display: '≥ 58% (natural gas, rated conditions)', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.array.fuel', label: 'Fuel input at 58% (LHV)', value: 3.45, unit: 'MW', display: '≈ 3.45 MW LHV', basis: 'calculated', status: 'calculated', source: 'SRC-CALC', note: '2.0 MW ÷ 0.58 = 3.448 MW.' },
    { id: 'sofc.array.gas', label: 'Natural gas consumption', value: 400, unit: 'Nm³/h', display: '≤ 400 Nm³/h per array (≤ 100 Nm³/h per unit)', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT', note: 'Supplier-stated maximum at rated conditions; depends on gas composition and operating conditions.' },
    { id: 'sofc.gas.pressure', label: 'Fuel supply pressure', display: '0.2–0.3 MPa, fluctuation ≤ ±5%', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.gas.quality', label: 'Natural gas quality', display: 'Methane ≥ 95%, total sulphur ≤ 10 ppm', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.fuels', label: 'Compatible fuels', display: 'Natural gas, reformed gas, high-purity hydrogen (≥ 99.97%)', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.voltage', label: 'Output', display: '380 V ±10%, three-phase four-wire, 50 Hz ±0.5 Hz', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.pf', label: 'Power factor / THD', display: '≥ 0.98 / ≤ 3%', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.mode', label: 'Operating modes', display: 'Grid-connected or stand-alone', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.stack.temp', label: 'Stack operating temperature', display: '750 °C ± 50 °C', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.start', label: 'Start time', display: '≤ 8 h cold start to full power; ≤ 1.5 h hot start', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT', note: 'SOFC is continuous base-load generation, not a fast-start standby source.' },
    { id: 'sofc.response', label: 'Load response', display: '≤ 10 s for load changes', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.ambient', label: 'Ambient operating range', display: '−10 °C to 45 °C, ≤ 90% RH, ≤ 2,000 m', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.life', label: 'Service life / degradation', display: '≥ 40,000 h; ≤ 1.5% per year at rated conditions', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.chp', label: 'Total efficiency with heat recovery', display: '≥ 85% (supplier-stated, with waste heat recovery system)', basis: 'nameplate', status: 'supplier-to-confirm', source: 'SRC-SOFC-UNIT', note: 'Depends on heat-recovery design and site heat demand; not an MSAI performance guarantee.' },
    { id: 'sofc.noise', label: 'Noise', display: '≤ 65 dB(A) at 1 m, rated conditions', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.ip', label: 'Ingress protection', display: 'IP54 (IP56 option for outdoor)', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.unit.dims', label: 'Unit enclosure', display: '≤ 12,192 × 2,438 × 2,896 mm (40 ft high-cube)', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.unit.mass', label: 'Unit mass', display: '≤ 18 t net; ≤ 20 t operating', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
    { id: 'sofc.foundation', label: 'Foundation bearing', display: '≥ 2,000 kg/m²', basis: 'nameplate', status: 'supplier-document', source: 'SRC-SOFC-UNIT' },
  ],
  components: [
    { id: 'sofc.stack', name: 'SOFC stack modules', qty: 4, description: 'Planar stacks (YSZ electrolyte, Ni-YSZ anode, LSCF cathode) inside an insulated hot box — one stack group per 500 kW unit.', status: 'supplier-document', source: 'SRC-SOFC-UNIT', representation: 'interior-rebuild' },
    { id: 'sofc.fuel-proc', name: 'Fuel processing system', qty: 4, description: 'Desulphurisation, reforming, pressure stabilisation and filtration before the stack.', status: 'supplier-document', source: 'SRC-SOFC-UNIT', representation: 'interior-rebuild' },
    { id: 'sofc.thermal', name: 'Thermal management system', qty: 4, description: 'Heat exchangers, insulation and temperature control; heat-recovery interface for CHP.', status: 'supplier-document', source: 'SRC-SOFC-UNIT', representation: 'interior-rebuild' },
    { id: 'sofc.pcs', name: 'Power conversion system', qty: 4, description: 'DC/AC inverters, rectifier modules and grid-connected / off-grid control.', status: 'supplier-document', source: 'SRC-SOFC-UNIT', representation: 'interior-rebuild' },
    { id: 'sofc.control', name: 'PLC control system', qty: 4, description: 'Condition monitoring, fault alarms, start-stop control, data logging and remote supervision.', status: 'supplier-document', source: 'SRC-SOFC-UNIT', representation: 'interior-rebuild' },
    { id: 'sofc.safety', name: 'Safety protection system', qty: 4, description: 'Gas leak detection with automatic isolation, over-temperature, over-voltage, short-circuit and emergency shutdown.', status: 'supplier-document', source: 'SRC-SOFC-UNIT', representation: 'interior-rebuild' },
    { id: 'sofc.structure', name: 'Two-tier steel structure', qty: 1, description: 'Steel frame, grating platform, guard rails and stair access carrying the upper pair of units.', status: 'msai-stated', source: 'SRC-MSAI-2MW-REF', representation: 'model-geometry' },
    { id: 'sofc.manifold', name: 'Fuel and exhaust manifolds', qty: 1, description: 'Stainless steel gas distribution and exhaust headers with instrumentation.', status: 'msai-stated', source: 'SRC-MSAI-2MW-REF', representation: 'model-geometry' },
  ],
  notes: [
    'Stacking of units is subject to structural engineering approval for each site.',
    'Gas supply, pressure regulation and metering upstream of the array are site scope.',
  ],
};

const powerPod2: Product = {
  id: 'power-pod-2',
  name: 'MSAI Modular 2 MW IT Power POD',
  shortName: '2 MW Power POD',
  route: '/products/power-pod',
  model: 'pod',
  summary:
    'Medium-voltage intake, transformation, low-voltage switchboard, double-conversion UPS and lithium-ion battery storage in one factory-built enclosure with separate MV and LV fire cells.',
  specs: [
    { id: 'pp2.protected', label: 'Protected (no-break) IT output', value: 2.0, unit: 'MW', display: '2.00 MW UPS output', basis: 'nameplate', status: 'supplier-document', source: 'SRC-PP-2MW' },
    { id: 'pp2.input', label: 'Input power capability', value: 2.5, unit: 'MW', display: '2.50 MW', basis: 'nameplate', status: 'supplier-document', source: 'SRC-PP-2MW' },
    { id: 'pp2.shortbreak', label: 'Non-backed (short-break) output', value: 0.42, unit: 'MW', display: '0.42 MW', basis: 'nameplate', status: 'supplier-document', source: 'SRC-PP-2MW', note: 'Additional power available from short break if UPS runs at lower load.' },
    { id: 'pp2.aux', label: 'Internal consumption', value: 80, unit: 'kW', display: '80 kW (auxiliaries + UPS heat loss)', basis: 'nameplate', status: 'supplier-document', source: 'SRC-PP-2MW' },
    { id: 'pp2.inputs', label: 'Electrical inputs', display: '22 kV MV intake or 400 V generator incomer', basis: 'nameplate', status: 'supplier-document', source: 'SRC-PP-2MW' },
    { id: 'pp2.tx', label: 'Transformer', display: '2,500 kVA, 22 kV / 400 V, Dyn11, 6% impedance, cast resin', basis: 'nameplate', status: 'supplier-to-confirm', source: 'SRC-PP-2MW', note: 'Project transformer may change subject to availability.' },
    { id: 'pp2.lv', label: 'LV main switchboard', display: 'Form 4a, 4,000 A busbar, 66 kA for 1 s, TN-C-S', basis: 'nameplate', status: 'supplier-document', source: 'SRC-PP-2MW' },
    { id: 'pp2.ups', label: 'UPS', display: '2 × 1,020 kVA/kW double-conversion (SiC), 2,040 kW total', basis: 'nameplate', status: 'supplier-to-confirm', source: 'SRC-PP-2MW', note: 'Two UPS modules in parallel. This is not a full-load N+1 configuration.' },
    { id: 'pp2.battery', label: 'Battery', display: 'Lithium-ion, 12 cabinets, 415 kWh nominal', basis: 'nameplate', status: 'supplier-document', source: 'SRC-PP-2MW' },
    { id: 'pp2.runtime', label: 'Battery runtime', value: 6, unit: 'min', display: '6 minutes at full load (end of life)', basis: 'nameplate', status: 'supplier-to-confirm', source: 'SRC-PP-2MW' },
    { id: 'pp2.cooling', label: 'LV room cooling', display: '2 × 53 kW CRAH (water-to-air); MV room forced-air ventilation', basis: 'nameplate', status: 'supplier-document', source: 'SRC-PP-2MW' },
    { id: 'pp2.fire', label: 'Fire suppression', display: 'FK-5-1-12 clean agent; EI60 fire-rated wall panels', basis: 'nameplate', status: 'supplier-document', source: 'SRC-PP-2MW' },
    { id: 'pp2.bms', label: 'Building management', display: 'Integrated power monitoring; ready for data centre BMS integration', basis: 'nameplate', status: 'supplier-document', source: 'SRC-PP-2MW' },
    { id: 'pp2.dims', label: 'Transport dimensions', display: '≈ 17.3 × 3.7 × 3.9 m', basis: 'nameplate', status: 'supplier-to-confirm', source: 'SRC-PP-2MW' },
    { id: 'pp2.mass', label: 'Mass', display: '≈ 47 t transport / ≈ 50 t final (to be confirmed)', basis: 'nameplate', status: 'supplier-to-confirm', source: 'SRC-PP-2MW' },
    { id: 'pp2.life', label: 'Structure design life', display: '25 years', basis: 'nameplate', status: 'supplier-document', source: 'SRC-PP-2MW' },
  ],
  components: [
    { id: 'pp2.rmu', name: 'Ring main unit', qty: 1, description: 'SF6-free vacuum-insulated MV switchgear with remote operation and transformer protection relay.', status: 'supplier-document', source: 'SRC-PP-2MW', representation: 'interior-rebuild' },
    { id: 'pp2.tx', name: 'MV/LV transformer', qty: 1, description: '2,500 kVA cast-resin dry-type transformer with winding temperature monitoring.', status: 'supplier-to-confirm', source: 'SRC-PP-2MW', representation: 'interior-rebuild' },
    { id: 'pp2.swb', name: 'LV main switchboard', qty: 1, description: 'Form 4a switchboard: transformer and generator incomers (interlocked), UPS feeds, UPS bypass, client short-break and no-break sections.', status: 'supplier-document', source: 'SRC-PP-2MW', representation: 'interior-rebuild' },
    { id: 'pp2.ups', name: 'UPS modules', qty: 2, description: '1,020 kW double-conversion UPS modules in parallel.', status: 'supplier-to-confirm', source: 'SRC-PP-2MW', representation: 'interior-rebuild' },
    { id: 'pp2.batt', name: 'Lithium-ion battery cabinets', qty: 12, description: '34.6 kWh per cabinet, individual BMS with redundant feeds, Modbus TCP.', status: 'supplier-document', source: 'SRC-PP-2MW', representation: 'interior-rebuild' },
    { id: 'pp2.crah', name: 'CRAH units', qty: 2, description: '53 kW net each, common hot-air plenum with UPS.', status: 'supplier-document', source: 'SRC-PP-2MW', representation: 'interior-rebuild' },
    { id: 'pp2.fans', name: 'MV room extract fans', qty: 2, description: 'Redundant EC extract fans on separate circuits; loss of one fan does not reduce cooling.', status: 'supplier-document', source: 'SRC-PP-2MW', representation: 'interior-rebuild' },
    { id: 'pp2.fire', name: 'Clean-agent fire suppression', qty: 1, description: 'FK-5-1-12 suppression with detection; separate MV and LV fire cells.', status: 'supplier-document', source: 'SRC-PP-2MW', representation: 'interior-rebuild' },
  ],
  notes: [
    'The 2 MW Power POD supplier enclosure (≈ 17.3 m) is longer than the supplied 40 ft 3D shell. The 3D interior is an indicative arrangement scaled to the supplied model.',
  ],
};

const powerPod48: Product = {
  id: 'power-pod-48',
  name: 'MSAI Modular 4.8 MW IT Power POD',
  shortName: '4.8 MW Power POD',
  route: '/products/power-pod',
  model: 'pod',
  summary:
    'An integrated power system with five battery containers: four modular UPS units, twenty lithium battery units, combiner cabinets, two integrated power modules and precision cooling.',
  specs: [
    { id: 'pp48.rated', label: 'Rated electrical distribution capacity', value: 4.8, unit: 'MW', display: '4.8 MW', basis: 'nameplate', status: 'msai-stated', source: 'SRC-MSAI-4MW-REF', note: 'Distribution and protection capacity — not electrical generation. Per-UPS ratings to be itemised by the supplier.' },
    { id: 'pp48.system', label: 'Integrated power system', value: 1, display: '1', basis: 'design', status: 'msai-stated', source: 'SRC-MSAI-4MW-REF' },
    { id: 'pp48.battcont', label: 'Battery containers', value: 5, display: '5', basis: 'design', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE' },
    { id: 'pp48.ups', label: 'Modular UPS', value: 4, display: '4', basis: 'design', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE' },
    { id: 'pp48.batt', label: 'Lithium battery units', value: 20, display: '20', basis: 'design', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE' },
    { id: 'pp48.combiner', label: 'Battery combiner cabinets', value: 4, display: '4', basis: 'design', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE' },
    { id: 'pp48.ipm', label: 'Integrated power modules', value: 2, display: '2', basis: 'design', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE' },
    { id: 'pp48.cooling', label: 'Precision air conditioning', display: '6 in-row + 4 room-level units', basis: 'design', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE' },
    { id: 'pp48.safety', label: 'Monitoring and safety', display: 'Environmental & power monitoring, video surveillance, access control (6), fire protection', basis: 'design', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE' },
  ],
  components: [
    { id: 'pp48.ipm', name: 'Integrated power modules', qty: 2, description: 'Factory-integrated distribution and protection lineups feeding the UPS and IT outputs.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
    { id: 'pp48.ups', name: 'Modular UPS', qty: 4, description: 'Hot-swappable modular UPS frames.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
    { id: 'pp48.combiner', name: 'Battery combiner cabinets', qty: 4, description: 'DC combining and protection between battery strings and UPS.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
    { id: 'pp48.batt', name: 'Lithium battery units', qty: 20, description: 'Four battery units per battery container.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'conceptual' },
    { id: 'pp48.battcont', name: 'Battery containers', qty: 5, description: 'Separate battery enclosures alongside the integrated power system. No supplied 3D model — shown as conceptual geometry.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'conceptual' },
    { id: 'pp48.inrow', name: 'In-row precision air conditioners', qty: 6, description: 'Close-coupled cooling between power lineups.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
    { id: 'pp48.room', name: 'Room-level precision air conditioners', qty: 4, description: 'Room cooling for the power system enclosure.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
    { id: 'pp48.cabling', name: 'Cabling assemblies', qty: 2, description: 'Pre-terminated power and control cabling.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
    { id: 'pp48.monitor', name: 'Environmental & power monitoring system', qty: 1, description: 'Electrical, battery and environmental telemetry for MOTHER SENTINEL integration.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
    { id: 'pp48.cctv', name: 'Video surveillance system', qty: 1, description: 'Internal camera coverage.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'not-shown' },
    { id: 'pp48.access', name: 'Access control points', qty: 6, description: 'Controlled entry across the power system and battery containers.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'not-shown' },
    { id: 'pp48.fire', name: 'Fire protection systems', qty: 3, description: 'Two fire protection system lines plus one additional system, per supply scope.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
  ],
  notes: [
    'The supply scope itemises quantities; individual UPS, battery and module ratings will be itemised in the supplier design for each project.',
    'The 3D interior is an indicative arrangement within the supplied 40 ft model. Battery containers are conceptual geometry.',
  ],
};

const gpuPod: Product = {
  id: 'gpu-pod',
  name: 'MSAI Modular 1.88 MW GPU Compute POD',
  shortName: 'GPU Compute POD',
  route: '/products/gpu-pod',
  model: 'gpu',
  summary:
    'Two stacked containers: a lower compute tier with eight 230 kW liquid-cooled GPU rack positions and two network racks, and an upper technical tier carrying liquid-cooling, power and services distribution.',
  specs: [
    { id: 'gpu.it', label: 'Installed IT rack capacity', value: 1.88, unit: 'MW', display: '1.88 MW', basis: 'calculated', status: 'calculated', source: 'SRC-CALC', note: '8 × 230 kW + 2 × 20 kW.' },
    { id: 'gpu.racks', label: 'GPU rack positions', value: 8, display: '8 × 230 kW', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
    { id: 'gpu.mgmt', label: 'Network and management racks', value: 2, display: '2 × 20 kW', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
    { id: 'gpu.form', label: 'Cabinet form factor', display: 'ORV3; GPU racks customer-supplied into pre-reserved positions', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
    { id: 'gpu.cooling', label: 'GPU cooling', display: '100% direct-to-chip liquid cooling', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
    { id: 'gpu.liquid', label: 'Liquid cooling load', value: 1840, unit: 'kW', display: '1,840 kW', basis: 'calculated', status: 'calculated', source: 'SRC-CALC', note: '8 × 230 kW.' },
    { id: 'gpu.cdu', label: 'Coolant distribution units', display: '2 × 2,000 kW liquid-to-liquid CDUs, 1+1 redundant', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
    { id: 'gpu.loop', label: 'Server loop supply / return', display: '45 °C / 55 °C', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
    { id: 'gpu.primary', label: 'Primary loop supply / return', display: '41 °C / 51 °C', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
    { id: 'gpu.air', label: 'Residual air cooling load', value: 125.2, unit: 'kW', display: '125.2 kW', basis: 'calculated', status: 'calculated', source: 'SRC-CALC', note: '8 × 230 kW × 3% PSU heat + 2 × 20 kW + 2 × 15 kW CDU.' },
    { id: 'gpu.inrow', label: 'In-row precision air conditioning', display: '3 × 65 kW, 2+1 redundant, water-cooled', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
    { id: 'gpu.power', label: 'Power distribution', display: '4 × AC 400 V / 1,600 A feeds per row; 4 × 200 A 3P inputs per GPU rack; 2 × 40 A 3P PDUs per network rack', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
    { id: 'gpu.ups', label: 'UPS distribution', display: 'Outside the GPU POD — via IT Power POD; AC 400 V or DC 800 V to be confirmed', basis: 'design', status: 'supplier-to-confirm', source: 'SRC-GPU-DESIGN' },
    { id: 'gpu.fire', label: 'Fire protection', display: 'Piped FK-5-1-12 clean agent per container with VESDA early warning', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
    { id: 'gpu.enclosure', label: 'Enclosure', display: 'Two stacked containers, 100 mm insulated fire-resistant walls, anti-static floor, LED lighting', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
    { id: 'gpu.standard', label: 'Design basis', display: 'Designed to Tier III principles (supplier design statement, not a certification)', basis: 'design', status: 'supplier-to-confirm', source: 'SRC-GPU-DESIGN' },
  ],
  components: [
    { id: 'gpu.rack', name: 'GPU rack positions', qty: 8, description: '230 kW ORV3 positions with liquid manifolds and 4 × 200 A feeds. GPU racks supplied by the customer.', status: 'supplier-document', source: 'SRC-GPU-DESIGN', representation: 'model-geometry' },
    { id: 'gpu.mgmt', name: 'Network / storage racks', qty: 2, description: '20 kW air-cooled racks for fabric, management and storage.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
    { id: 'gpu.cdu', name: 'Coolant distribution units', qty: 2, description: '2,000 kW liquid-to-liquid CDUs, 1+1, one at each end of the row.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
    { id: 'gpu.rowend', name: 'Row-end power distribution cabinets', qty: 2, description: 'AC 400 V distribution to rack inputs.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
    { id: 'gpu.inrow', name: 'In-row precision air conditioners', qty: 3, description: '65 kW water-cooled units, 2+1, sharing the primary cooling source.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
    { id: 'gpu.pdu', name: 'Basic PDUs', qty: 4, description: 'Rack power distribution for network and management racks.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'not-shown' },
    { id: 'gpu.piping', name: 'Liquid cooling piping module', qty: 1, description: 'Prefabricated supply and return headers with rack drops and isolation valves.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'model-geometry' },
    { id: 'gpu.cabling', name: 'Cabling assembly', qty: 1, description: 'Pre-installed power and data containment.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
    { id: 'gpu.monitor', name: 'Environmental & power monitoring', qty: 1, description: 'Temperature, leak, power and access telemetry for MOTHER SENTINEL integration.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
    { id: 'gpu.access', name: 'Access control system', qty: 1, description: 'Controlled entry to both tiers.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'not-shown' },
    { id: 'gpu.cctv', name: 'Video surveillance system', qty: 1, description: 'Internal camera coverage.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'not-shown' },
    { id: 'gpu.fire', name: 'Fire protection system', qty: 1, description: 'Piped clean-agent suppression and VESDA in each container.', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE', representation: 'interior-rebuild' },
  ],
  notes: [
    'GPU servers and GPU racks are not included in the POD supply; positions, power and liquid cooling are pre-engineered.',
    'Supplier containers are 45 ft; the supplied 3D model uses a 40 ft shell. The 3D interior is an indicative arrangement scaled to the supplied model.',
  ],
};

export const PRODUCTS: Record<ProductId, Product> = {
  sofc,
  'power-pod-2': powerPod2,
  'power-pod-48': powerPod48,
  'gpu-pod': gpuPod,
};

// ---------------------------------------------------------------------------
// Reference systems
// ---------------------------------------------------------------------------

export type SystemId = '2mw' | '4mw';

export interface ReferenceSystem {
  id: SystemId;
  name: string;
  source: SourceId;
  sofcArrays: number;
  powerPod: 'power-pod-2' | 'power-pod-48';
  powerPods: number;
  gpuPods: number;
  /** Electrical distribution / protection rating of the power POD system (MW). */
  distributionMw: number;
  batteryContainers: number;
}

export const SYSTEMS: Record<SystemId, ReferenceSystem> = {
  '2mw': { id: '2mw', name: 'MSAI Modular 2 MW system', source: 'SRC-MSAI-2MW-REF', sofcArrays: 1, powerPod: 'power-pod-2', powerPods: 1, gpuPods: 1, distributionMw: CONSTANTS.powerPod2ProtectedMw, batteryContainers: 0 },
  '4mw': { id: '4mw', name: 'MSAI Modular 4 MW system', source: 'SRC-MSAI-4MW-REF', sofcArrays: 2, powerPod: 'power-pod-48', powerPods: 1, gpuPods: 2, distributionMw: CONSTANTS.powerPod48RatedMw, batteryContainers: 5 },
};

/** Balance-of-plant items referenced by architecture and configurator. */
export const BALANCE_OF_PLANT: SpecValue[] = [
  { id: 'bop.drycooler', label: 'Dry cooler capacity', value: 1250, unit: 'kW', display: '1,250 kW per unit, N+1', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
  { id: 'bop.storage', label: 'Thermal storage', display: '≥ 10 minutes thermal storage tank', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
  { id: 'bop.pumps', label: 'Pump skids', display: 'Independent variable-frequency pump per dry cooler; pumps UPS-backed', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
  { id: 'bop.water', label: 'Water treatment', display: 'Automatic pressurisation and make-up, dosing and filtration', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
  { id: 'bop.feeds', label: 'Cooling plant power', display: 'Dual A/B feeds; Cooling Power POD with UPS and battery', basis: 'design', status: 'supplier-document', source: 'SRC-SUPPLY-SCOPE' },
];

export const TARGETS: SpecValue[] = [
  { id: 'target.pue', label: 'Facility PUE design target', display: '1.15–1.20', basis: 'target', status: 'target', source: 'SRC-MSAI-TARGET', note: 'Design target range. Achieved PUE depends on climate, load and site design.' },
  { id: 'target.rack', label: 'Maximum rack density', value: 230, unit: 'kW', display: 'Up to 230 kW per GPU rack', basis: 'design', status: 'supplier-document', source: 'SRC-GPU-DESIGN' },
  { id: 'commercial.initial', label: 'Initial delivery', display: '120 days from order date', basis: 'commercial', status: 'commercial', source: 'SRC-MSAI-COMMERCIAL' },
  { id: 'commercial.additional', label: 'Additional capacity', display: 'Additional 8 MW every 30 days + delivery', basis: 'commercial', status: 'commercial', source: 'SRC-MSAI-COMMERCIAL' },
];

export const BASIS_LABEL: Record<Basis, string> = {
  nameplate: 'Nameplate',
  design: 'Design',
  target: 'Target',
  calculated: 'Calculated',
  indicative: 'Indicative',
  commercial: 'Commercial',
};

export const STATUS_LABEL: Record<Status, string> = {
  'supplier-document': 'Supplier document',
  'supplier-to-confirm': 'Supplier — to confirm',
  'msai-stated': 'MSAI reference',
  calculated: 'Calculated',
  target: 'Design target',
  commercial: 'Commercial terms',
};

export function getSpec(productId: ProductId, specId: string): SpecValue {
  const s = PRODUCTS[productId].specs.find((x) => x.id === specId);
  if (!s) throw new Error(`Unknown spec ${productId}/${specId}`);
  return s;
}

export function allSpecValues(): SpecValue[] {
  return [
    ...Object.values(PRODUCTS).flatMap((p) => p.specs),
    ...BALANCE_OF_PLANT,
    ...TARGETS,
  ];
}
