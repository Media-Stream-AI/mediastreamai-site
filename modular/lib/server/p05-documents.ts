import { P05, P05_NOTE, P05_PRODUCTS, p05Capacity } from '../spec/p05';
import { PdfWriter } from './pdf';
export const P05_DATASHEET_IDS = ['system-2mw','system-4mw','gpu-pod','sofc','power-pod'] as const;
export type P05DatasheetId = (typeof P05_DATASHEET_IDS)[number];
export function isP05DatasheetId(id:string): id is P05DatasheetId { return (P05_DATASHEET_IDS as readonly string[]).includes(id); }
async function finish(w:PdfWriter) {w.heading('Status and basis',12);w.paragraph(P05.status+'. '+P05_NOTE);w.note(P05.source);return w.bytes();}
export async function p05CapacityPdf(blocks:number) {
  const r=p05Capacity(blocks);const w=await PdfWriter.create('P05 IT capacity summary');
  w.heading(r.itMw+' MW IT system',18);
  w.paragraph('Public design-development capacity summary. '+r.blocks+' repeatable IT block(s).');
  w.keyValues([
    ['IT design capacity', r.itMw+' MW'],['GPU PODs',String(r.gpuPods)],
    ['Compute racks',r.gpuRacks+' × '+P05.gpuRackKw+' kW'],['Management racks',r.managementRacks+' × '+P05.managementRackKw+' kW'],
    ['SOFC packages',r.sofcUnits+' × '+P05.sofcUnitKw+' kW'],['SOFC generation nameplate',r.sofcMw+' MW'],
    ['Power trains / battery enclosures',r.powerTrains+' / '+r.batteryEnclosures],
    ['Dry coolers / CDUs',r.dryCoolers+' / '+r.cdus],
    ['Facility target at PUE '+P05.pueTarget,r.targetFacilityMw.toFixed(2)+' MW'],
    ['Facility design ceiling at PUE '+P05.pueCeiling.toFixed(2),r.ceilingFacilityMw.toFixed(2)+' MW'],
    ['Screened margin above facility ceiling',r.screenedMarginMw.toFixed(2)+' MW'],
  ]);
  w.note('Screening arithmetic only: '+P05.sofcUnavailableScreen+' unavailable units per block and '+(P05.sofcDeratingScreen*100)+'% net derating. Not a certified reserve or guarantee.');
  return finish(w);
}
export async function p05DatasheetPdf(id:P05DatasheetId) {
  if(id==='system-2mw'||id==='system-4mw')return p05CapacityPdf(id==='system-2mw'?1:2);
  const product=Object.values(P05_PRODUCTS).find(p=>p.id===id);
  if(!product)throw new Error('Unknown P05 product');
  const w=await PdfWriter.create('P05 product datasheet');w.heading(product.title,18);w.paragraph(product.summary);
  w.table(['Parameter','Candidate basis'],product.specs.map(([k,v])=>[k,v]),[.46,.54],9);
  return finish(w);
}
