/** Datasheet and configuration-summary PDFs built from the specification registry and calculation library. */
import { PRODUCTS, SOURCES, BASIS_LABEL, STATUS_LABEL, REGISTRY_VERSION, SYSTEMS, TARGETS, type ProductId } from '../spec/registry';
import { calculate, type ConfigInput } from '../calc/engineering';
import { PdfWriter } from './pdf';

const DISCLAIMER =
  'Indicative technical information for project planning. Nameplate and design values are taken from supplier documentation; targets are design objectives, not guaranteed or measured results. Final performance, redundancy and capacity are established by site-specific engineering. MSAI Modular is a brand of Media Stream AI Limited.';

export const DATASHEET_IDS = ['sofc', 'power-pod-2', 'power-pod-48', 'gpu-pod', 'system-2mw', 'system-4mw'] as const;
export type DatasheetId = (typeof DATASHEET_IDS)[number];

export function isDatasheetId(v: string): v is DatasheetId {
  return (DATASHEET_IDS as readonly string[]).includes(v);
}

async function productSheet(w: PdfWriter, id: ProductId) {
  const p = PRODUCTS[id];
  w.heading(p.name, 18);
  w.paragraph(p.summary, 10);
  w.heading('Specification', 12);
  w.table(
    ['Parameter', 'Value', 'Basis', 'Status', 'Source'],
    p.specs.map((s) => [s.label, s.display + (s.note ? `\n${s.note}` : ''), BASIS_LABEL[s.basis], STATUS_LABEL[s.status], s.source]),
    [0.22, 0.38, 0.11, 0.15, 0.14],
  );
  w.heading('Principal components', 12);
  w.table(
    ['Component', 'Qty', 'Description', 'Status'],
    p.components.map((c) => [c.name, String(c.qty), c.description, STATUS_LABEL[c.status]]),
    [0.26, 0.06, 0.5, 0.18],
  );
  if (p.notes.length) {
    w.heading('Engineering notes', 12);
    for (const n of p.notes) w.paragraph(`•  ${n}`, 9);
  }
}

async function systemSheet(w: PdfWriter, id: '2mw' | '4mw') {
  const s = SYSTEMS[id];
  const r = calculate({ targetMw: id === '4mw' ? 4 : 2, basis: 'generation', system: id, architecture: 'hybrid', pue: 1.2, loadFactor: 0.85, sofcEfficiency: 0.58, generationRedundancy: 'N', deliveryDays: 0 });
  w.heading(s.name, 18);
  w.keyValues([
    ['SOFC arrays', `${s.sofcArrays} × 2 MW (${r.sofcUnits} × 500 kW units)`],
    ['SOFC generation (nameplate)', `${r.sofcGenerationMw} MW AC`],
    ['Power POD', id === '4mw' ? '4.8 MW IT Power POD' : '2 MW IT Power POD'],
    ['Battery containers', String(s.batteryContainers)],
    ['GPU PODs', `${s.gpuPods} × (8 × 230 kW GPU racks + 2 × 20 kW management racks)`],
    ['Installed IT capacity', `${r.installedItMw} MW`],
    ['Facility demand at PUE 1.15–1.20', `${(r.installedItMw * 1.15).toFixed(3)}–${(r.installedItMw * 1.2).toFixed(3)} MW`],
    ['Supplementary supply at PUE 1.15–1.20', `${Math.max(0, r.installedItMw * 1.15 - r.sofcGenerationMw).toFixed(3)}–${Math.max(0, r.installedItMw * 1.2 - r.sofcGenerationMw).toFixed(3)} MW`],
    ['Liquid heat to dry coolers', `${r.liquidHeatKw.toLocaleString('en-GB')} kW (${r.dryCoolers} × 1,250 kW dry coolers, N+1)`],
    ['Initial delivery', '120 days from order date'],
    ['Additional capacity', 'Additional 8 MW every 30 days + delivery'],
  ]);
  w.heading('Calculation workings', 12);
  w.table(['Item', 'Formula', 'Result'], r.workings.map((x) => [x.label, x.formula, x.result]), [0.3, 0.45, 0.25]);
  if (r.warnings.length) {
    w.heading('Engineering notes', 12);
    for (const n of r.warnings) w.paragraph(`•  ${n}`, 9);
  }
}

export async function datasheetPdf(id: DatasheetId): Promise<Uint8Array> {
  const title = id.startsWith('system') ? `Datasheet — ${SYSTEMS[id === 'system-2mw' ? '2mw' : '4mw'].name}` : `Datasheet — ${PRODUCTS[id as ProductId].name}`;
  const w = await PdfWriter.create(title);
  if (id === 'system-2mw') await systemSheet(w, '2mw');
  else if (id === 'system-4mw') await systemSheet(w, '4mw');
  else await productSheet(w, id as ProductId);
  w.heading('Design targets and programme', 12);
  w.table(['Item', 'Value', 'Basis'], TARGETS.map((t) => [t.label, t.display, BASIS_LABEL[t.basis]]), [0.35, 0.45, 0.2]);
  sources(w);
  return w.bytes();
}

function sources(w: PdfWriter) {
  w.heading('Sources and verification', 12);
  w.table(['ID', 'Document', 'Revision'], Object.values(SOURCES).map((s) => [s.id, s.title, `${s.revision} (${s.date})`]), [0.22, 0.56, 0.22]);
  w.note(`Specification registry ${REGISTRY_VERSION}. Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC.`);
  w.note(DISCLAIMER);
}

export async function configurationPdf(input: ConfigInput): Promise<Uint8Array> {
  const r = calculate(input);
  const w = await PdfWriter.create('Configuration summary');
  w.heading('MSAI Modular configuration summary', 18);
  w.paragraph(
    `Target ${input.targetMw} MW (${input.basis === 'it' ? 'IT capacity' : 'generation'} basis) using the ${SYSTEMS[input.system].name}, ${input.architecture} energy architecture, PUE ${input.pue}, load factor ${Math.round(input.loadFactor * 100)}%, generation redundancy ${input.generationRedundancy}.`,
  );
  w.heading('Equipment', 12);
  w.keyValues([
    ['Reference systems', String(r.systems)],
    ['SOFC arrays / units', `${r.sofcArrays} / ${r.sofcUnits}`],
    ['Power PODs', `${r.powerPods} × ${r.powerPodType === 'power-pod-48' ? '4.8 MW' : '2 MW'}`],
    ['Battery containers', String(r.batteryContainers)],
    ['GPU PODs', String(r.gpuPods)],
    ['GPU racks / management racks', `${r.gpuRacks} / ${r.mgmtRacks}`],
    ['CDUs', String(r.cdus)],
    ['Dry coolers (N+1)', String(r.dryCoolers)],
  ]);
  w.heading('Capacity and energy', 12);
  w.keyValues([
    ['Installed IT capacity', `${r.installedItMw} MW`],
    ['SOFC generation (nameplate)', `${r.sofcGenerationMw} MW`],
    ['Generation counted available', `${r.availableGenerationMw} MW`],
    ['Power POD distribution rating', `${r.distributionMw} MW`],
    ['Facility demand', `${r.facilityDemandMw} MW`],
    ['Supplementary supply', `${r.supplementaryMw} MW — ${r.supplementarySource}`],
    ['Fuel input (LHV)', `${r.fuelInputMwLhv} MW`],
    ['Gas flow (estimate / supplier max)', `${r.gasFlowEstimateNm3h.toLocaleString('en-GB')} / ${r.gasFlowMaxNm3h.toLocaleString('en-GB')} Nm³/h`],
    ['Annual facility energy', `${r.annualEnergyMwh.toLocaleString('en-GB')} MWh`],
    ['Heat rejection (liquid / air)', `${r.liquidHeatKw.toLocaleString('en-GB')} / ${r.airHeatKw.toLocaleString('en-GB')} kW`],
  ]);
  w.heading('Deployment programme', 12);
  w.table(
    ['Tranche', 'Systems', 'Cumulative generation', 'Cumulative IT', 'Release day', 'Delivered day'],
    r.tranches.map((t) => [String(t.index), String(t.systems), `${t.cumulativeGenerationMw} MW`, `${t.cumulativeItMw} MW`, String(t.manufacturingReleaseDay), String(t.deliveredDay)]),
    [0.12, 0.12, 0.22, 0.2, 0.17, 0.17],
  );
  w.note('Initial delivery 120 days from order date. Additional 8 MW every 30 days + delivery. Installation, grid/gas connection, permitting and commissioning durations are site-specific and not included.');
  w.heading('Workings', 12);
  w.table(['Item', 'Formula', 'Result'], r.workings.map((x) => [x.label, x.formula, x.result]), [0.3, 0.45, 0.25]);
  if (r.warnings.length) {
    w.heading('Engineering warnings', 12);
    for (const n of r.warnings) w.paragraph(`•  ${n}`, 9);
  }
  w.heading('Assumptions', 12);
  for (const a of r.assumptions) w.paragraph(`•  ${a}`, 8.5);
  sources(w);
  return w.bytes();
}
