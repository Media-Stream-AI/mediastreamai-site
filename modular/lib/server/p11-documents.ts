import { P11, P11_NOTE, P11_PRODUCTS, P11_PRICING, P11_CONFIG_TABLE, p11Capacity } from '../spec/p11';
import { PdfWriter } from './pdf';
export const P11_DATASHEET_IDS = ['system-2mw','system-4mw','gpu-pod','power-pod','cooling-pod','sofc'] as const;
export type P11DatasheetId = (typeof P11_DATASHEET_IDS)[number];
export function isP11DatasheetId(id:string): id is P11DatasheetId { return (P11_DATASHEET_IDS as readonly string[]).includes(id); }
async function finish(w:PdfWriter) {w.heading('Status and basis',12);w.paragraph(P11.status+'. '+P11_NOTE);w.note(P11.source);return w.bytes();}
export async function p11CapacityPdf(blocks:number) {
  const r=p11Capacity(blocks);const w=await PdfWriter.create('P11 IT capacity summary');
  w.heading(r.itMw+' MW IT system',18);
  w.paragraph('Public design-basis capacity summary. '+r.blocks+' repeatable 2 MW cell(s).');
  w.keyValues([
    ['IT design capacity', r.itMw+' MW'],['GPU PODs',String(r.gpuPods)],
    ['GPU positions',r.gpuRacks+' × '+P11.gpuRackKw+' kW'],['Network positions',r.networkRacks+' × '+P11.networkRackKw+' kW'],
    ['Power trains / UPS modules',r.powerTrains+' / '+r.upsModules+' × '+P11.upsModuleMw+' MW'],
    ['Battery (AC, end of life)',r.batteryKwh.toLocaleString('en-GB')+' kWh'],
    ['Cooling PODs / CDUs',r.coolingPods+' / '+r.cdus+' × '+P11.cduMw+' MW'],
    ['Dry coolers (indicative)',r.dryCoolers+' ('+r.dutyCoolers+' duty + 1 standby)'],
    ['Facility supply at PUE '+P11.pueSizing.toFixed(2)+' (sizing)',r.sizingFacilityMw.toFixed(2)+' MW'],
    ['Facility demand at PUE '+P11.pueTarget.toFixed(2)+' (annual target)',r.targetFacilityMw.toFixed(2)+' MW'],
    ['SOFC generation (included)',r.sofcUnits+' × '+P11.sofcUnitKw+' kW ('+r.sofcMw+' MW)'],
    ['Natural gas input for SOFC (planning, LHV)','about '+r.fuelMw.toFixed(2)+' MW'],
    ['System price',r.price?r.price+' excluding VAT, including '+r.sofcMw+' MW SOFC generation':'On request'],
    ...(r.price?[['Estimated delivery',r.delivery+', in addition to the system price'] as [string,string],['Lead time','Initial delivery 120 days from order date'] as [string,string],['Equivalent rate',r.perMw+' per MW of IT (comparison only)'] as [string,string]]:[]),
  ]);
  if(blocks<=2) w.table(['POD',r.itMw+' MW configuration'],P11_CONFIG_TABLE.map(([p,a,b])=>[p,blocks===1?a:b]),[.3,.7],9);
  w.note(P11_PRICING.note);
  return finish(w);
}
export async function p11DatasheetPdf(id:P11DatasheetId) {
  if(id==='system-2mw'||id==='system-4mw')return p11CapacityPdf(id==='system-2mw'?1:2);
  const product=Object.values(P11_PRODUCTS).find(p=>p.id===id);
  if(!product)throw new Error('Unknown P11 product');
  const w=await PdfWriter.create('P11 product datasheet');w.heading(product.title,18);w.paragraph(product.summary);
  w.table(['Parameter','P11 design basis'],product.specs.map(([k,v])=>[k,v]),[.42,.58],9);
  w.note(P11_PRICING.note);
  return finish(w);
}
