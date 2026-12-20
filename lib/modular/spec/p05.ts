/** Current public design basis: MSAI Modular P05 engineering development.
 * The values are candidate design targets and screening inputs, not certified
 * product ratings or an approved construction release. */
export const P05 = {
  revision: 'P05',
  source: 'MSAI Modular P05 engineering validation and visual coordination, 20 December 2026',
  status: 'Design development — formal fabrication release held',
  itKw: 2000,
  gpuRacks: 8,
  gpuRackKw: 245,
  managementRacks: 2,
  managementRackKw: 20,
  envelopeMm: [13716, 4000, 6000],
  sofcUnits: 8,
  sofcUnitKw: 500,
  powerTrains: 2,
  batteryEnclosures: 2,
  cdus: 2,
  precisionAirPositions: 3,
  dryCoolers: 3,
  pueTarget: 1.12,
  pueCeiling: 1.20,
  sofcDeratingScreen: 0.10,
  sofcUnavailableScreen: 2,
} as const;

export function p05Capacity(blocks: number) {
  if (!Number.isInteger(blocks) || blocks < 1 || blocks > 200) throw new RangeError('Select 1–200 blocks');
  const itMw = blocks * P05.itKw / 1000;
  const sofcMw = blocks * P05.sofcUnits * P05.sofcUnitKw / 1000;
  const targetFacilityMw = +(itMw * P05.pueTarget).toFixed(2);
  const ceilingFacilityMw = +(itMw * P05.pueCeiling).toFixed(2);
  const screenedSourceMw = +(blocks * (P05.sofcUnits - P05.sofcUnavailableScreen) * P05.sofcUnitKw * (1-P05.sofcDeratingScreen) / 1000).toFixed(2);
  return {
    blocks, itMw, sofcMw, targetFacilityMw, ceilingFacilityMw, screenedSourceMw,
    screenedMarginMw: +(screenedSourceMw - ceilingFacilityMw).toFixed(2),
    gpuPods: blocks, gpuRacks: blocks * P05.gpuRacks, managementRacks: blocks * P05.managementRacks,
    sofcUnits: blocks * P05.sofcUnits, powerTrains: blocks * P05.powerTrains,
    batteryEnclosures: blocks * P05.batteryEnclosures, cdus: blocks * P05.cdus,
    precisionAirPositions: blocks * P05.precisionAirPositions, dryCoolers: blocks * P05.dryCoolers,
  };
}
export const P05_SYSTEMS = [p05Capacity(1), p05Capacity(2)] as const;
export const P05_NOTE = 'Candidate geometry and calculated design targets. Final equipment selection, site engineering, structure, electrical protection, cooling and performance validation are required before fabrication or operation.';
export const P05_ASSETS = {
  gpu: '/images/msai-modular-p05-gpu-pod',
  gpu4: '/images/msai-modular-p05-gpu-pods-4mw',
  sofc: '/images/msai-modular-p05-sofc-array',
  power: '/images/msai-modular-p05-power-pods',
  system2: '/images/msai-modular-p05-2mw-it-system',
  system4: '/images/msai-modular-p05-4mw-it-system',
} as const;
export const P05_PRODUCTS = {
  gpu: {
    title: 'GPU Compute POD', eyebrow: 'Compute', asset: P05_ASSETS.gpu,
    summary: 'Two-tier, liquid-cooled AI compute with a dedicated technical deck.',
    specs: [
      ['IT load design capacity', `${P05.itKw / 1000} MW`],
      ['Compute racks', `${P05.gpuRacks} × ${P05.gpuRackKw} kW`],
      ['Management racks', `${P05.managementRacks} × ${P05.managementRackKw} kW`],
      ['Candidate envelope (L × W × H)', P05.envelopeMm.map(v=>v.toLocaleString('en-GB')).join(' × ')+' mm'],
      ['Upper technical deck', `${P05.cdus} CDU and ${P05.precisionAirPositions} precision-air positions`],
    ],
    id: 'gpu-pod',
  },
  sofc: {
    title: 'SOFC Generation Array', eyebrow: 'Generation', asset: P05_ASSETS.sofc,
    summary: 'Modular solid oxide fuel cell generation, with capacity reserved for site auxiliary demand and unit unavailability.',
    specs: [
      ['SOFC packages per 2 MW IT block', `${P05.sofcUnits} × ${P05.sofcUnitKw} kW`],
      ['Installed nameplate per block', `${P05_SYSTEMS[0].sofcMw} MW`],
      ['Installed nameplate for 4 MW IT', `${P05_SYSTEMS[1].sofcMw} MW`],
      ['Arrangement', 'Independent structural support subject to engineering approval'],
    ],
    id: 'sofc',
  },
  power: {
    title: 'IT Power POD', eyebrow: 'Protected power', asset: P05_ASSETS.power,
    summary: 'Separate A and B power trains with grade-level battery enclosures and coordinated source interfaces.',
    specs: [
      ['Power trains per 2 MW IT block', String(P05.powerTrains)],
      ['Battery enclosures per block', String(P05.batteryEnclosures)],
      ['Facility design ceiling per block', `${P05_SYSTEMS[0].ceilingFacilityMw} MW`],
      ['Structure', 'Independent support; battery enclosures at grade'],
    ],
    id: 'power-pod',
  },
} as const;
export type P05Product = keyof typeof P05_PRODUCTS;
