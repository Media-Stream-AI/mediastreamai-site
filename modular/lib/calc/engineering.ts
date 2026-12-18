/**
 * MSAI Modular engineering calculation library.
 *
 * Pure, deterministic functions. All engineering constants come from the
 * specification registry. Every public result exposes the formula used so the
 * UI and proposal PDFs can show the working.
 *
 * Indicative planning tool only — not a substitute for site-specific
 * electrical, structural, mechanical, gas or safety engineering.
 */
import { CONSTANTS, SYSTEMS, type SystemId } from '../spec/registry';

const C = CONSTANTS;

/** Round to n decimal places without floating artefacts (e.g. 4.324000000001). */
export function round(v: number, dp = 3): number {
  const f = 10 ** dp;
  return Math.round((v + Number.EPSILON) * f) / f;
}

// ---------------------------------------------------------------------------
// Primitive formulas (each mirrors a line in the published calculation notes)
// ---------------------------------------------------------------------------

/** SOFC AC generation (MW) = units × 500 kW. */
export function sofcGenerationMw(units: number): number {
  return round((units * C.sofcUnitKw) / 1000, 6);
}

/** GPU rack capacity (MW) = GPU racks × 230 kW. */
export function gpuRackCapacityMw(racks: number): number {
  return round((racks * C.gpuRackKw) / 1000, 6);
}

/** Management rack capacity (MW) = management racks × 20 kW. */
export function mgmtRackCapacityMw(racks: number): number {
  return round((racks * C.mgmtRackKw) / 1000, 6);
}

/** Installed IT rack capacity (MW) = GPU rack capacity + management rack capacity. */
export function installedItMw(gpuRacks: number, mgmtRacks: number): number {
  return round(gpuRackCapacityMw(gpuRacks) + mgmtRackCapacityMw(mgmtRacks), 6);
}

/** Facility electrical demand (MW) = total IT load × facility PUE. */
export function facilityDemandMw(itMw: number, pue: number): number {
  if (pue < 1) throw new RangeError('PUE cannot be below 1.0');
  return round(itMw * pue, 6);
}

/** SOFC fuel input (MW LHV) = SOFC AC output ÷ electrical efficiency. */
export function fuelInputMwLhv(acOutputMw: number, efficiency: number): number {
  if (efficiency <= 0 || efficiency > 1) throw new RangeError('Efficiency must be in (0, 1]');
  return round(acOutputMw / efficiency, 6);
}

/** Supplementary supply (MW) = facility demand − available generation, floored at zero. */
export function supplementaryMw(demandMw: number, availableGenerationMw: number): number {
  return round(Math.max(0, demandMw - availableGenerationMw), 6);
}

/** Annual electrical consumption (MWh) = operating electrical load × 8,760 h × load factor. */
export function annualEnergyMwh(loadMw: number, loadFactor: number): number {
  if (loadFactor < 0 || loadFactor > 1) throw new RangeError('Load factor must be in [0, 1]');
  return round(loadMw * C.hoursPerYear * loadFactor, 3);
}

/** Natural gas flow cross-check (Nm³/h) from fuel input and an assumed LHV. */
export function gasFlowNm3h(fuelMwLhv: number, lhvKwhPerNm3: number = C.naturalGasLhvKwhPerNm3): number {
  return round((fuelMwLhv * 1000) / lhvKwhPerNm3, 1);
}

/** Supplier-stated maximum gas flow (Nm³/h) = units × 100 Nm³/h. */
export function gasFlowMaxNm3h(units: number): number {
  return units * C.sofcGasMaxNm3PerHourPerUnit;
}

/**
 * GPU POD heat split, following the supplier design method:
 *  liquid = GPU racks × 230 kW (100% direct liquid cooling)
 *  air    = GPU racks × 230 kW × 3% (PSU heat) + mgmt racks × 20 kW + CDUs × 15 kW
 */
export function podHeatKw(gpuRacks: number, mgmtRacks: number, cdus: number) {
  const liquid = gpuRacks * C.gpuRackKw;
  const air = gpuRacks * C.gpuRackKw * C.psuAirHeatFraction + mgmtRacks * C.mgmtRackKw + cdus * C.cduAuxHeatKw;
  return { liquidKw: round(liquid, 3), airKw: round(air, 3) };
}

/** Dry coolers (N+1) for a heat load in kW at 1,250 kW per unit. */
export function dryCoolersNPlus1(heatKw: number): number {
  if (heatKw <= 0) return 0;
  return Math.ceil(heatKw / C.dryCoolerKw) + 1;
}

// ---------------------------------------------------------------------------
// Configurator
// ---------------------------------------------------------------------------

export type CapacityBasis = 'it' | 'generation';
export type EnergyArchitecture = 'onsite' | 'grid' | 'hybrid';
export type GenerationRedundancy = 'N' | 'N+1';

export interface ConfigInput {
  /** Target capacity in MW, interpreted according to `basis`. */
  targetMw: number;
  basis: CapacityBasis;
  system: SystemId;
  architecture: EnergyArchitecture;
  pue: number;
  /** Operating load factor 0–1 applied to annual energy. */
  loadFactor: number;
  sofcEfficiency: number;
  generationRedundancy: GenerationRedundancy;
  /** Explicit number of systems; overrides the derived count when > 0. */
  systemsOverride?: number;
  /** Logistics allowance in days added to each manufacturing release ("+ delivery"). */
  deliveryDays: number;
  /** Capacity (MW, generation basis) released in the initial 120-day tranche; defaults to one system. */
  initialTrancheMw?: number;
}

export const DEFAULT_CONFIG: ConfigInput = {
  targetMw: 4,
  basis: 'generation',
  system: '4mw',
  architecture: 'hybrid',
  pue: 1.2,
  loadFactor: 0.85,
  sofcEfficiency: C.sofcElectricalEfficiencyLhv,
  generationRedundancy: 'N',
  deliveryDays: 0,
};

export interface DeploymentTranche {
  index: number;
  systems: number;
  cumulativeSystems: number;
  cumulativeGenerationMw: number;
  cumulativeItMw: number;
  manufacturingReleaseDay: number;
  /** Release day + logistics allowance. Installation and commissioning follow. */
  deliveredDay: number;
}

export interface ConfigResult {
  input: ConfigInput;
  systems: number;
  sofcArrays: number;
  sofcUnits: number;
  powerPods: number;
  powerPodType: 'power-pod-2' | 'power-pod-48';
  batteryContainers: number;
  gpuPods: number;
  gpuRacks: number;
  mgmtRacks: number;
  cdus: number;
  gpuRackMw: number;
  mgmtRackMw: number;
  installedItMw: number;
  sofcGenerationMw: number;
  /** Generation counted as available after the redundancy allowance. */
  availableGenerationMw: number;
  distributionMw: number;
  facilityDemandMw: number;
  supplementaryMw: number;
  supplementarySource: string;
  fuelInputMwLhv: number;
  gasFlowEstimateNm3h: number;
  gasFlowMaxNm3h: number;
  annualEnergyMwh: number;
  annualSofcGenerationMwh: number;
  liquidHeatKw: number;
  airHeatKw: number;
  heatRejectionKw: number;
  dryCoolers: number;
  tranches: DeploymentTranche[];
  programmeDays: number;
  warnings: string[];
  assumptions: string[];
  workings: { label: string; formula: string; result: string }[];
}

export function perSystemCapacityMw(system: SystemId, basis: CapacityBasis): number {
  const s = SYSTEMS[system];
  if (basis === 'generation') return sofcGenerationMw(s.sofcArrays * C.sofcUnitsPerArray);
  return installedItMw(s.gpuPods * C.gpuRacksPerPod, s.gpuPods * C.mgmtRacksPerPod);
}

export function systemsForTarget(targetMw: number, system: SystemId, basis: CapacityBasis): number {
  if (!(targetMw > 0)) return 1;
  // Tolerance avoids 3.7600000001 / 3.76 → 2 systems.
  return Math.max(1, Math.ceil(targetMw / perSystemCapacityMw(system, basis) - 1e-9));
}

function fmt(v: number, unit: string, dp = 3): string {
  return `${round(v, dp).toLocaleString('en-GB', { maximumFractionDigits: dp })} ${unit}`;
}

export function deploymentProgramme(
  systems: number,
  system: SystemId,
  deliveryDays: number,
  initialTrancheMw?: number,
): DeploymentTranche[] {
  const genPerSystem = perSystemCapacityMw(system, 'generation');
  const itPerSystem = perSystemCapacityMw(system, 'it');
  const initialSystems = Math.min(
    systems,
    Math.max(1, Math.floor((initialTrancheMw ?? genPerSystem) / genPerSystem + 1e-9)),
  );
  const perTranche = Math.max(1, Math.floor(C.additionalMwPerTranche / genPerSystem + 1e-9));
  const tranches: DeploymentTranche[] = [];
  let cumulative = 0;
  let index = 0;
  let day = C.initialDeliveryDays;
  let batch = initialSystems;
  while (cumulative < systems) {
    const n = Math.min(batch, systems - cumulative);
    cumulative += n;
    tranches.push({
      index: index + 1,
      systems: n,
      cumulativeSystems: cumulative,
      cumulativeGenerationMw: round(cumulative * genPerSystem, 3),
      cumulativeItMw: round(cumulative * itPerSystem, 3),
      manufacturingReleaseDay: day,
      deliveredDay: day + deliveryDays,
    });
    index += 1;
    day += C.trancheIntervalDays;
    batch = perTranche;
  }
  return tranches;
}

export function calculate(input: ConfigInput): ConfigResult {
  const s = SYSTEMS[input.system];
  const systems =
    input.systemsOverride && input.systemsOverride > 0
      ? Math.floor(input.systemsOverride)
      : systemsForTarget(input.targetMw, input.system, input.basis);

  const onsite = input.architecture !== 'grid';
  const sofcArrays = onsite ? systems * s.sofcArrays : 0;
  const sofcUnits = sofcArrays * C.sofcUnitsPerArray;
  const powerPods = systems * s.powerPods;
  const gpuPods = systems * s.gpuPods;
  const gpuRacks = gpuPods * C.gpuRacksPerPod;
  const mgmtRacks = gpuPods * C.mgmtRacksPerPod;
  const cdus = gpuPods * C.cdusPerPod;

  const gpuMw = gpuRackCapacityMw(gpuRacks);
  const mgmtMw = mgmtRackCapacityMw(mgmtRacks);
  const itMw = installedItMw(gpuRacks, mgmtRacks);
  const genMw = sofcGenerationMw(sofcUnits);
  const redundancyAllowance = input.generationRedundancy === 'N+1' && sofcUnits > 0 ? C.sofcUnitKw / 1000 : 0;
  const availableGen = round(Math.max(0, genMw - redundancyAllowance), 6);
  const demand = facilityDemandMw(itMw, input.pue);
  const supp = supplementaryMw(demand, availableGen);
  const fuel = genMw > 0 ? fuelInputMwLhv(genMw, input.sofcEfficiency) : 0;
  const heat = podHeatKw(gpuRacks, mgmtRacks, cdus);
  const heatTotal = round(heat.liquidKw + heat.airKw, 3);
  const distribution = round(powerPods * s.distributionMw, 3);
  const sofcOperatingMw = Math.min(availableGen, demand);

  const supplementarySource =
    input.architecture === 'grid'
      ? 'Grid connection supplies the full facility demand.'
      : input.architecture === 'hybrid'
        ? 'Grid connection supplies the balance above available SOFC generation.'
        : 'Additional on-site generation or a grid connection is required for the balance.';

  const warnings: string[] = [];
  if (supp > 0 && input.architecture === 'onsite') {
    warnings.push(
      `Facility demand exceeds available SOFC generation by ${fmt(supp * 1000, 'kW', 0)}. An on-site-only architecture needs additional generation capacity or design reserve.`,
    );
  }
  if (itMw > distribution) {
    warnings.push('Installed IT capacity exceeds Power POD distribution rating — review the electrical design.');
  }
  if (input.system === '2mw') {
    warnings.push('The 2 MW Power POD uses two parallel UPS modules; this is not a full-load N+1 UPS configuration.');
  }
  if (input.pue < C.pueTargetLow || input.pue > C.pueTargetHigh) {
    warnings.push(`PUE ${input.pue} is outside the 1.15–1.20 design target range.`);
  }

  const assumptions = [
    `Installed IT capacity is nameplate rack capacity (${C.gpuRackKw} kW per GPU rack, ${C.mgmtRackKw} kW per network rack); actual IT load depends on deployed hardware.`,
    `Facility demand applies the selected PUE (${input.pue}) to installed IT capacity. PUE 1.15–1.20 is a design target, not a measured result.`,
    `SOFC generation is rated AC output (${C.sofcUnitKw} kW per unit) before site auxiliaries, derating or design reserve.`,
    `Fuel input uses ${round(input.sofcEfficiency * 100, 1)}% electrical efficiency (LHV) at rated output.`,
    `Gas flow estimate assumes ${C.naturalGasLhvKwhPerNm3} kWh/Nm³ LHV; the supplier-stated maximum is ${C.sofcGasMaxNm3PerHourPerUnit} Nm³/h per unit.`,
    `Annual energy uses ${C.hoursPerYear.toLocaleString('en-GB')} h × load factor ${input.loadFactor}.`,
    'Heat split follows the GPU POD design method (100% liquid-cooled GPU racks; 3% PSU heat, network racks and CDU losses to air).',
    `Dry coolers sized at ${C.dryCoolerKw.toLocaleString('en-GB')} kW each with N+1 redundancy.`,
    `Programme: initial delivery ${C.initialDeliveryDays} days from order; additional ${C.additionalMwPerTranche} MW every ${C.trancheIntervalDays} days + delivery. Installation, integration and commissioning follow delivery and are site-dependent.`,
  ];

  const workings = [
    { label: 'GPU rack capacity', formula: `${gpuRacks} × ${C.gpuRackKw} kW`, result: fmt(gpuMw, 'MW') },
    { label: 'Management rack capacity', formula: `${mgmtRacks} × ${C.mgmtRackKw} kW`, result: fmt(mgmtMw, 'MW') },
    { label: 'Installed IT capacity', formula: 'GPU + management rack capacity', result: fmt(itMw, 'MW') },
    { label: 'Facility demand', formula: `${fmt(itMw, 'MW')} × PUE ${input.pue}`, result: fmt(demand, 'MW') },
    { label: 'SOFC generation', formula: `${sofcUnits} × ${C.sofcUnitKw} kW`, result: fmt(genMw, 'MW') },
    {
      label: 'Available generation',
      formula: redundancyAllowance > 0 ? `${fmt(genMw, 'MW')} − one 500 kW unit (N+1)` : 'SOFC generation (N)',
      result: fmt(availableGen, 'MW'),
    },
    { label: 'Supplementary supply', formula: 'max(0, demand − available generation)', result: fmt(supp, 'MW') },
    {
      label: 'Fuel input (LHV)',
      formula: genMw > 0 ? `${fmt(genMw, 'MW')} ÷ ${input.sofcEfficiency}` : 'No on-site generation',
      result: fmt(fuel, 'MW'),
    },
    {
      label: 'Annual electricity consumption',
      formula: `${fmt(demand, 'MW')} × 8,760 h × ${input.loadFactor}`,
      result: fmt(annualEnergyMwh(demand, input.loadFactor), 'MWh', 0),
    },
  ];

  const tranches = deploymentProgramme(systems, input.system, input.deliveryDays, input.initialTrancheMw);

  return {
    input,
    systems,
    sofcArrays,
    sofcUnits,
    powerPods,
    powerPodType: s.powerPod,
    batteryContainers: systems * s.batteryContainers,
    gpuPods,
    gpuRacks,
    mgmtRacks,
    cdus,
    gpuRackMw: gpuMw,
    mgmtRackMw: mgmtMw,
    installedItMw: itMw,
    sofcGenerationMw: genMw,
    availableGenerationMw: availableGen,
    distributionMw: distribution,
    facilityDemandMw: demand,
    supplementaryMw: supp,
    supplementarySource,
    fuelInputMwLhv: fuel,
    gasFlowEstimateNm3h: fuel > 0 ? gasFlowNm3h(fuel) : 0,
    gasFlowMaxNm3h: gasFlowMaxNm3h(sofcUnits),
    annualEnergyMwh: annualEnergyMwh(demand, input.loadFactor),
    annualSofcGenerationMwh: annualEnergyMwh(sofcOperatingMw, input.loadFactor),
    liquidHeatKw: heat.liquidKw,
    airHeatKw: heat.airKw,
    heatRejectionKw: heatTotal,
    dryCoolers: dryCoolersNPlus1(heatTotal),
    tranches,
    programmeDays: tranches.at(-1)?.deliveredDay ?? 0,
    warnings,
    assumptions,
    workings,
  };
}

// ---------------------------------------------------------------------------
// Energy & carbon comparison (user-editable assumptions, no embedded claims)
// ---------------------------------------------------------------------------

export interface EnergyInput {
  itMw: number;
  pue: number;
  sofcEfficiency: number;
  loadFactor: number;
  /** £ per MWh of gas (LHV basis). */
  gasCostPerMwh: number;
  /** £ per MWh of purchased electricity. */
  electricityCostPerMwh: number;
  /** kgCO₂e per MWh of gas burned (LHV). User supplied. */
  gasEmissionsKgPerMwh: number;
  /** kgCO₂e per MWh of grid electricity. User supplied. */
  gridIntensityKgPerMwh: number;
  /** Share (0–1) of recoverable SOFC exhaust heat actually used on site. */
  heatRecoveryUtilisation: number;
  /** Recoverable heat as a share of fuel input (0–1). User supplied; boundary-dependent. */
  recoverableHeatFraction: number;
}

export interface EnergyResult {
  facilityMw: number;
  annualElectricityMwh: number;
  grid: { costGbp: number; emissionsT: number };
  sofc: { fuelMwh: number; costGbp: number; emissionsT: number; usefulHeatMwh: number };
  boundary: string;
}

export function compareEnergy(e: EnergyInput): EnergyResult {
  const facilityMw = facilityDemandMw(e.itMw, e.pue);
  const elec = annualEnergyMwh(facilityMw, e.loadFactor);
  const fuel = round(elec / e.sofcEfficiency, 3);
  return {
    facilityMw,
    annualElectricityMwh: elec,
    grid: {
      costGbp: round(elec * e.electricityCostPerMwh, 0),
      emissionsT: round((elec * e.gridIntensityKgPerMwh) / 1000, 1),
    },
    sofc: {
      fuelMwh: fuel,
      costGbp: round(fuel * e.gasCostPerMwh, 0),
      emissionsT: round((fuel * e.gasEmissionsKgPerMwh) / 1000, 1),
      usefulHeatMwh: round(fuel * e.recoverableHeatFraction * e.heatRecoveryUtilisation, 1),
    },
    boundary:
      'Operational (scope 1 and 2) emissions of facility electricity only, using the factors entered. Excludes upstream gas supply-chain emissions, grid losses, embodied carbon, standby and maintenance. Useful heat is reported separately and is not netted off emissions.',
  };
}
