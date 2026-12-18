import { describe, expect, it } from 'vitest';
import {
  calculate, DEFAULT_CONFIG, facilityDemandMw, fuelInputMwLhv, installedItMw, sofcGenerationMw,
  supplementaryMw, annualEnergyMwh, podHeatKw, dryCoolersNPlus1, systemsForTarget, deploymentProgramme,
  compareEnergy, gasFlowMaxNm3h,
} from '@/lib/calc/engineering';

describe('Gate C — primitive engineering values', () => {
  it('4 × 500 kW = 2 MW generation', () => expect(sofcGenerationMw(4)).toBe(2));
  it('8 × 500 kW = 4 MW generation', () => expect(sofcGenerationMw(8)).toBe(4));
  it('8 × 230 kW + 2 × 20 kW = 1.88 MW', () => expect(installedItMw(8, 2)).toBe(1.88));
  it('16 × 230 kW + 4 × 20 kW = 3.76 MW', () => expect(installedItMw(16, 4)).toBe(3.76));
  it('PUE: 3.76 MW × 1.15 = 4.324 MW; × 1.20 = 4.512 MW', () => {
    expect(facilityDemandMw(3.76, 1.15)).toBe(4.324);
    expect(facilityDemandMw(3.76, 1.2)).toBe(4.512);
  });
  it('rejects PUE below 1', () => expect(() => facilityDemandMw(1, 0.9)).toThrow());
  it('LHV fuel input: 2 MW / 0.58 ≈ 3.45 MW; 4 MW / 0.58 ≈ 6.90 MW', () => {
    expect(fuelInputMwLhv(2, 0.58)).toBeCloseTo(3.448, 3);
    expect(fuelInputMwLhv(4, 0.58)).toBeCloseTo(6.897, 3);
  });
  it('supplementary: 324–512 kW against 4 MW SOFC rating', () => {
    expect(supplementaryMw(4.324, 4)).toBe(0.324);
    expect(supplementaryMw(4.512, 4)).toBe(0.512);
    expect(supplementaryMw(3.5, 4)).toBe(0);
  });
  it('annual energy = load × 8,760 × load factor', () => expect(annualEnergyMwh(1, 1)).toBe(8760));
  it('GPU POD heat split matches supplier design (1,840 kW liquid, 125.2 kW air)', () => {
    expect(podHeatKw(8, 2, 2)).toEqual({ liquidKw: 1840, airKw: 125.2 });
  });
  it('dry coolers N+1 at 1,250 kW', () => {
    expect(dryCoolersNPlus1(1965.2)).toBe(3);
    expect(dryCoolersNPlus1(0)).toBe(0);
  });
  it('supplier gas maximum: 4 units ≤ 400 Nm³/h', () => expect(gasFlowMaxNm3h(4)).toBe(400));
});

describe('Gate C — modular scaling', () => {
  it('16 MW generation → four 4 MW systems', () => {
    expect(systemsForTarget(16, '4mw', 'generation')).toBe(4);
    const r = calculate({ ...DEFAULT_CONFIG, targetMw: 16, basis: 'generation', system: '4mw' });
    expect(r.systems).toBe(4);
    expect(r.sofcUnits).toBe(32);
    expect(r.gpuPods).toBe(8);
    expect(r.gpuRacks).toBe(64);
    expect(r.installedItMw).toBe(15.04);
    expect(r.distributionMw).toBe(19.2);
    expect(r.batteryContainers).toBe(20);
  });
  it('IT basis rounds up: 3.76 MW IT → 1 system; 3.77 MW → 2', () => {
    expect(systemsForTarget(3.76, '4mw', 'it')).toBe(1);
    expect(systemsForTarget(3.77, '4mw', 'it')).toBe(2);
  });
  it('100 MW generation → 25 systems', () => expect(systemsForTarget(100, '4mw', 'generation')).toBe(25));
  it('2 MW system: 1.88 MW IT, 2 MW generation, 2 MW distribution', () => {
    const r = calculate({ ...DEFAULT_CONFIG, targetMw: 2, system: '2mw', pue: 1.15 });
    expect(r.systems).toBe(1);
    expect(r.sofcUnits).toBe(4);
    expect(r.installedItMw).toBe(1.88);
    expect(r.distributionMw).toBe(2);
    expect(r.facilityDemandMw).toBe(2.162);
    expect(r.supplementaryMw).toBe(0.162);
    expect(r.warnings.some((w) => w.includes('not a full-load N+1'))).toBe(true);
  });
});

describe('Gate C — 4 MW reference system separation of capacities', () => {
  const r115 = calculate({ ...DEFAULT_CONFIG, pue: 1.15 });
  const r120 = calculate({ ...DEFAULT_CONFIG, pue: 1.2 });
  it('keeps generation, distribution and IT distinct', () => {
    expect(r115.sofcGenerationMw).toBe(4);
    expect(r115.distributionMw).toBe(4.8);
    expect(r115.installedItMw).toBe(3.76);
    expect(r115.fuelInputMwLhv).toBeCloseTo(6.897, 3);
  });
  it('facility demand 4.324–4.512 MW and supplementary 324–512 kW', () => {
    expect(r115.facilityDemandMw).toBe(4.324);
    expect(r120.facilityDemandMw).toBe(4.512);
    expect(r115.supplementaryMw).toBe(0.324);
    expect(r120.supplementaryMw).toBe(0.512);
  });
  it('N+1 generation removes one 500 kW unit from available generation', () => {
    const r = calculate({ ...DEFAULT_CONFIG, pue: 1.15, generationRedundancy: 'N+1' });
    expect(r.availableGenerationMw).toBe(3.5);
    expect(r.supplementaryMw).toBe(0.824);
  });
  it('grid-only architecture has no SOFC and supplies full demand', () => {
    const r = calculate({ ...DEFAULT_CONFIG, architecture: 'grid', pue: 1.2 });
    expect(r.sofcUnits).toBe(0);
    expect(r.fuelInputMwLhv).toBe(0);
    expect(r.supplementaryMw).toBe(4.512);
  });
  it('on-site-only warns when demand exceeds generation', () => {
    const r = calculate({ ...DEFAULT_CONFIG, architecture: 'onsite' });
    expect(r.warnings[0]).toMatch(/exceeds available SOFC generation by 512 kW/);
  });
});

describe('Deployment programme', () => {
  it('initial at day 120, then +8 MW (two 4 MW systems) every 30 days', () => {
    const t = deploymentProgramme(5, '4mw', 0);
    expect(t.map((x) => [x.systems, x.manufacturingReleaseDay])).toEqual([[1, 120], [2, 150], [2, 180]]);
    expect(t.at(-1)?.cumulativeGenerationMw).toBe(20);
  });
  it('adds logistics allowance to delivered day', () => {
    expect(deploymentProgramme(1, '4mw', 21)[0]?.deliveredDay).toBe(141);
  });
  it('2 MW systems: four per 8 MW tranche', () => {
    expect(deploymentProgramme(5, '2mw', 0).map((x) => x.systems)).toEqual([1, 4]);
  });
});

describe('Energy comparison', () => {
  it('uses only entered factors and reports its boundary', () => {
    const r = compareEnergy({
      itMw: 3.76, pue: 1.2, sofcEfficiency: 0.58, loadFactor: 1, gasCostPerMwh: 40, electricityCostPerMwh: 150,
      gasEmissionsKgPerMwh: 200, gridIntensityKgPerMwh: 100, heatRecoveryUtilisation: 0, recoverableHeatFraction: 0.3,
    });
    expect(r.annualElectricityMwh).toBeCloseTo(4.512 * 8760, 3);
    expect(r.sofc.fuelMwh).toBeCloseTo((4.512 * 8760) / 0.58, 1);
    expect(r.sofc.usefulHeatMwh).toBe(0);
    expect(r.boundary).toMatch(/Excludes upstream/);
  });
});
