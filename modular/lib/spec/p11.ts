/** Current public design basis: MSAI Modular P11 (instruction-level coordination issue,
 * 27 December 2026). Values are design-basis figures and planning inputs taken from the
 * P11 drawing set, build instructions and digital twin. They are not certified product
 * ratings, and P11 is not released for fabrication, construction or energisation.
 * Commercial figures are the approved external selling prices only. */
export const P11 = {
  revision: 'P11',
  source: 'MSAI Modular P11 drawing set, build instructions and digital twin, 27 December 2026',
  status: 'Design development: formal fabrication release held',
  /** One repeatable 2 MW IT block ("cell"). */
  itKw: 2000,
  gpuRacks: 8,
  gpuRackKw: 245,
  networkRacks: 2,
  networkRackKw: 20,
  /** GPU rack module plan, millimetres (L x W). Transport width 3,500 mm maximum. */
  rackModuleMm: [13716, 3500] as const,
  transportWidthMm: 3500,
  /** Power: two independent trains (A and B) per block. */
  powerTrains: 2,
  upsModulesPerTrain: 3,
  upsModuleMw: 1.2,
  protectedMwPerTrain: 2.4,
  transformerMva: 3.15,
  batteryKwhPerTrain: 360,
  batteryMinutes: 9,
  mvKv: 10,
  /** Cooling. */
  cdus: 2,
  cduMw: 2.2,
  roomAirUnits: 5,
  roomAirLoadKw: 300,
  primaryC: [41, 51] as const,
  secondaryC: [45, 55] as const,
  primaryLs: 59.75,
  secondaryLs: 52.79,
  rackBranchLs: 5.88,
  dryCoolerMw: 1.25,
  roomAirPlantKw: [110, 138] as const,
  /** SOFC generation (included in system prices): 500 kW trains, two per 1 MW enclosure. */
  sofcUnitKw: 500,
  sofcUnitsPerBlock: 4,
  sofcEnclosureMm: [12192, 2438] as const,
  /** Planning fuel input per MW of SOFC output (LHV basis, about 58% electrical efficiency). */
  fuelMwPerMwe: 1.725,
  gasNm3hPer2Mw: 400,
  pueTarget: 1.12,
  pueSizing: 1.20,
} as const;

/** Approved external selling prices only, GBP, excluding VAT. */
export const P11_PRICING = {
  currency: 'GBP',
  basis: 'Complete-system selling price, excluding VAT',
  systems: { 1: 3.63, 2: 6.91 } as Record<number, number>,
  pods: [
    ['GPU POD', 'Not separately quoted'],
    ['Power POD', 'Not separately quoted'],
    ['Cooling POD / Plant', 'Not separately quoted'],
    ['SOFC Generation POD', 'Separately quoted'],
  ] as const,
  note: 'System prices include SOFC generation (4 × 500 kW per 2 MW cell). They exclude VAT, delivery and active IT equipment, and are subject to contract, site survey and final specification.',
  /** Equivalent rate only: orders are priced per complete system, never per MW. */
  perMwNote: 'Equivalent rate per MW of IT, shown for comparison only. Orders are priced per complete 2 MW or 4 MW system.',
  /** Estimated delivery charge (GBP million), charged in addition to the system price. */
  delivery: { 1: 0.156, 2: 0.299 } as Record<number, number>,
  leadTime: 'Initial delivery 120 days from order date. Additional 8 MW every 30 days + Delivery.',
  deliveryNote: 'Estimated delivery to a UK mainland site, charged in addition to the system price. Indicative until packed dimensions, route and Incoterms are confirmed at order. Excludes duty, VAT, unloading and installation.',
} as const;

/** Equivalent £m per MW of IT for a priced system (comparison only). */
export function p11PerMw(blocks: number): string | null {
  const v = P11_PRICING.systems[blocks];
  return v === undefined ? null : `£${(Math.round(Math.round(v * 100) / (blocks * 2)) / 100).toFixed(2)}m`;
}

/** Estimated delivery charge for a priced system. */
export function p11Delivery(blocks: number): string | null {
  const v = P11_PRICING.delivery[blocks];
  return v === undefined ? null : `£${Math.round(v * 1000)}k`;
}

export function p11Price(blocks: number): string | null {
  const v = P11_PRICING.systems[blocks];
  return v === undefined ? null : `£${v.toFixed(2)}m`;
}

const round2 = (v: number) => +v.toFixed(2);

export function p11Capacity(blocks: number) {
  if (!Number.isInteger(blocks) || blocks < 1 || blocks > 200) throw new RangeError('Select 1–200 blocks');
  const itMw = blocks * P11.itKw / 1000;
  const sofcUnits = blocks * P11.sofcUnitsPerBlock;
  const sofcMw = sofcUnits * P11.sofcUnitKw / 1000;
  const dutyCoolers = Math.ceil(itMw / P11.dryCoolerMw);
  return {
    blocks, itMw,
    gpuPods: blocks, gpuRacks: blocks * P11.gpuRacks, networkRacks: blocks * P11.networkRacks,
    powerTrains: blocks * P11.powerTrains,
    upsModules: blocks * P11.powerTrains * P11.upsModulesPerTrain,
    batteryKwh: blocks * P11.powerTrains * P11.batteryKwhPerTrain,
    coolingPods: blocks, cdus: blocks * P11.cdus, roomAirUnits: blocks * P11.roomAirUnits,
    dryCoolers: dutyCoolers + 1, dutyCoolers,
    sofcUnits, sofcEnclosures: sofcUnits / 2, sofcMw,
    fuelMw: round2(sofcMw * P11.fuelMwPerMwe),
    gasNm3h: blocks * P11.gasNm3hPer2Mw,
    targetFacilityMw: round2(itMw * P11.pueTarget),
    sizingFacilityMw: round2(itMw * P11.pueSizing),
    supplementaryMw: round2(itMw * P11.pueSizing - sofcMw),
    roomAirPlantKw: [blocks * P11.roomAirPlantKw[0], blocks * P11.roomAirPlantKw[1]] as const,
    price: p11Price(blocks),
    perMw: p11PerMw(blocks),
    delivery: p11Delivery(blocks),
  };
}
export const P11_SYSTEMS = [p11Capacity(1), p11Capacity(2)] as const;
export type P11System = ReturnType<typeof p11Capacity>;

export const P11_NOTE = 'P11 design-basis figures. Equipment envelopes are placeholders until certified OEM data replaces them. Final equipment selection, site engineering, structure, electrical protection, cooling and performance validation are required before fabrication or operation.';

export const P11_ASSETS = {
  system2: '/images/msai-modular-p11-2mw-system',
  system4: '/images/msai-modular-p11-4mw-system',
  twin: '/images/msai-modular-p11-digital-twin',
  gpu: '/images/msai-modular-p11-gpu-pod',
  gpuFront: '/images/msai-modular-p11-gpu-pod-front',
  cooling: '/images/msai-modular-p11-cooling-pod',
  gpuCooling: '/images/msai-modular-p11-gpu-cooling',
  power: '/images/msai-modular-p11-power-pod',
  powerAB: '/images/msai-modular-p11-power-ab',
  sofc: '/images/msai-modular-p11-sofc',
  heat: '/images/msai-modular-p11-heat-rejection',
  // Product visualisations (photo-realistic, illustrative)
  photoGpu: '/images/msai-modular-p11-photo-gpu',
  photoPower: '/images/msai-modular-p11-photo-power',
  photoPowerAB: '/images/msai-modular-p11-photo-power-ab',
  photoSofc: '/images/msai-modular-p11-photo-sofc',
  photoHall: '/images/msai-modular-p11-photo-hall',
  // Simplified public line diagrams (not construction drawings)
  diagramPower: '/images/msai-modular-p11-diagram-power',
  diagramCooling: '/images/msai-modular-p11-diagram-cooling',
  diagramSofc: '/images/msai-modular-p11-diagram-sofc',
} as const;

/** Table 2: POD equipment and configuration (public). */
export const P11_CONFIG_TABLE: readonly (readonly [pod: string, twoMw: string, fourMw: string])[] = [
  ['GPU POD', '1 × 2 MW compute enclosure, 8 GPU positions and 2 network positions', '2 × 2 MW enclosures, 16 GPU positions and 4 network positions'],
  ['Power POD', 'Independent A/B protected power, UPS, transformers, switchgear, batteries and distribution', 'Two independent 2 MW power systems with A/B protection'],
  ['Cooling POD / Plant', 'Liquid cooling with 2 CDUs, supporting air cooling and external heat rejection', '4 CDUs and doubled thermal capacity'],
  ['SOFC Generation', '4 × 500 kW generation modules', '8 × 500 kW generation modules'],
  ['Controls & Safety', 'Local monitoring, safety interfaces, detection and protection provisions', 'Replicated across both independent 2 MW cells'],
];

const fmt = (n: number) => n.toLocaleString('en-GB');

export const P11_PRODUCTS = {
  gpu: {
    id: 'gpu-pod', href: '/products/gpu-pod',
    title: 'GPU POD', eyebrow: 'Compute', asset: P11_ASSETS.photoGpu, twin: P11_ASSETS.gpu, diagram: P11_ASSETS.diagramCooling, diagramTitle: 'Rack cooling process flow',
    summary: 'A 2 MW liquid-cooled compute enclosure: ten rack positions at grade, with an open upper technical gallery carrying the A and B busways and the coolant headers.',
    specs: [
      ['IT allocation per enclosure', `${P11.itKw / 1000} MW`],
      ['GPU positions', `${P11.gpuRacks} × ${P11.gpuRackKw} kW`],
      ['Network positions', `${P11.networkRacks} × ${P11.networkRackKw} kW`],
      ['Rack supply', '400 V, independent paths A and B to every rack'],
      ['Liquid cooling', `Secondary ${P11.secondaryC[0]}/${P11.secondaryC[1]} °C, ${P11.rackBranchLs} L/s per GPU rack branch`],
      ['Rack module plan', `${fmt(P11.rackModuleMm[0])} × ${fmt(P11.rackModuleMm[1])} mm`],
      ['Transport width', `${fmt(P11.transportWidthMm)} mm maximum`],
      ['Variants', 'Racks installed, or next-generation ready with positions capped and isolated'],
    ],
  },
  power: {
    id: 'power-pod', href: '/products/power-pod',
    title: 'Power POD', eyebrow: 'Protected power', asset: P11_ASSETS.photoPower, twin: P11_ASSETS.power, diagram: P11_ASSETS.diagramPower, diagramTitle: 'Single line: paths A and B',
    summary: 'Two independent power trains per 2 MW block. Each train carries MV switchgear, a transformer, modular UPS, a low-voltage switchboard and its own battery section. No parallel 400 V tie between paths.',
    specs: [
      ['Power trains per 2 MW block', `${P11.powerTrains} (A and B), independent to the rack terminals`],
      ['Supply to each train', `${P11.mvKv} kV class MV, ring main unit`],
      ['Transformer', `${P11.transformerMva} MVA class per train`],
      ['UPS', `${P11.upsModulesPerTrain} × ${P11.upsModuleMw} MW modules per train`],
      ['Protected capacity', `${P11.protectedMwPerTrain} MW per train with one UPS module out (design basis, proven at factory test)`],
      ['Battery', `${P11.batteryKwhPerTrain} kWh AC end of life per train, about ${P11.batteryMinutes} minutes at ${P11.protectedMwPerTrain} MW`],
      ['Sections per train', 'MV and transformer, UPS and low voltage, battery (at grade)'],
    ],
  },
  cooling: {
    id: 'cooling-pod', href: '/products/cooling-pod',
    title: 'Cooling POD', eyebrow: 'Liquid cooling and plant', asset: P11_ASSETS.cooling, twin: P11_ASSETS.heat, diagram: P11_ASSETS.diagramCooling, diagramTitle: 'Process flow: primary, CDU and secondary loops',
    summary: 'The wet service module sits alongside the GPU POD: two CDUs, five room air units, manifolds, fill and filtration. External dry coolers reject the heat.',
    specs: [
      ['CDUs per 2 MW block', `${P11.cdus} × ${P11.cduMw} MW, 1+1`],
      ['Primary loop', `PG25, ${P11.primaryC[0]}/${P11.primaryC[1]} °C, ${P11.primaryLs} L/s`],
      ['Secondary loop', `${P11.secondaryC[0]}/${P11.secondaryC[1]} °C, ${P11.secondaryLs} L/s`],
      ['Room air', `${P11.roomAirUnits} chilled-water units, 4+1, for ${P11.roomAirLoadKw} kW residual air load`],
      ['Heat rejection', `External dry coolers, ${P11.dryCoolerMw} MW effective each, N+1`],
      ['Room air plant demand', `${P11.roomAirPlantKw[0]} to ${P11.roomAirPlantKw[1]} kW per block on a design day (estimate)`],
      ['Transport', 'Ships as a 3.0 m base and a 1.0 m upper pipe section'],
    ],
  },
  sofc: {
    id: 'sofc', href: '/products/sofc',
    title: 'SOFC Generation POD', eyebrow: 'On-site generation', asset: P11_ASSETS.photoSofc, twin: P11_ASSETS.sofc, diagram: P11_ASSETS.diagramSofc, diagramTitle: 'Process flow: from gas to AC, per train',
    summary: 'On-site generation from solid oxide fuel cells, included in each complete system. Each 1 MW enclosure carries two independent 500 kW trains, running on natural gas.',
    specs: [
      ['Module', `${P11.sofcUnitKw} kW net per train, two trains per 1 MW enclosure`],
      ['2 MW configuration', `${P11.sofcUnitsPerBlock} × ${P11.sofcUnitKw} kW (2 enclosures)`],
      ['4 MW configuration', `${P11.sofcUnitsPerBlock * 2} × ${P11.sofcUnitKw} kW (4 enclosures)`],
      ['Enclosure plan', `${fmt(P11.sofcEnclosureMm[0])} × ${fmt(P11.sofcEnclosureMm[1])} mm`],
      ['Fuel', 'Natural gas: filtered, metered, sulfur treated and pre-reformed in each train'],
      ['Fuel input (planning)', `About ${(2 * P11.fuelMwPerMwe).toFixed(2)} MW (LHV) and up to ${P11.gasNm3hPer2Mw} Nm³/h per 2 MW of generation`],
      ['Heat', 'Optional hot-water heat export; independent heat rejection when no heat user is connected'],
    ],
  },
} as const;
export type P11Product = keyof typeof P11_PRODUCTS;
export const P11_PRODUCT_ORDER: readonly P11Product[] = ['gpu', 'power', 'cooling', 'sofc'];
