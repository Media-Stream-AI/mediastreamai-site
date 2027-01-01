import { describe,it,expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { P11,p11Capacity,P11_SYSTEMS,P11_PRICING,P11_CONFIG_TABLE,P11_PRODUCTS } from '@/lib/spec/p11';
import { p11DatasheetPdf,p11CapacityPdf,P11_DATASHEET_IDS,isP11DatasheetId } from '@/lib/server/p11-documents';
describe('P11 public design basis',()=>{
  it('matches the IT, power and cooling arithmetic',()=>{
    expect(P11.gpuRacks*P11.gpuRackKw+P11.networkRacks*P11.networkRackKw).toBe(P11.itKw);
    expect(P11_SYSTEMS.map(s=>s.itMw)).toEqual([2,4]);
    expect(P11_SYSTEMS.map(s=>s.sofcMw)).toEqual([2,4]);
    expect(P11_SYSTEMS.map(s=>s.sofcUnits)).toEqual([4,8]);
    expect(P11_SYSTEMS.map(s=>s.cdus)).toEqual([2,4]);
    expect(P11_SYSTEMS.map(s=>s.sizingFacilityMw)).toEqual([2.4,4.8]);
    expect(P11_SYSTEMS.map(s=>s.targetFacilityMw)).toEqual([2.24,4.48]);
    expect(P11_SYSTEMS.map(s=>s.fuelMw)).toEqual([3.45,6.9]);
    expect(P11.upsModulesPerTrain*P11.upsModuleMw-P11.upsModuleMw).toBeCloseTo(P11.protectedMwPerTrain);
    expect(()=>p11Capacity(0)).toThrow();expect(()=>p11Capacity(201)).toThrow();
  });
  it('publishes only the approved external prices',()=>{
    expect(P11_SYSTEMS.map(s=>s.price)).toEqual(['£3.63m','£6.91m']);
    expect(p11Capacity(3).price).toBeNull();
    // Per MW is an equivalent rate, distinct from the system price; delivery is separate.
    expect(P11_SYSTEMS.map(s=>s.perMw)).toEqual(['£1.82m','£1.73m']);
    expect(P11_SYSTEMS.map(s=>s.delivery)).toEqual(['£156k','£299k']);
    expect(p11Capacity(3).perMw).toBeNull();expect(p11Capacity(3).delivery).toBeNull();
    expect(P11_PRICING.note).toMatch(/include SOFC/);
    expect(P11_PRICING.pods.map(p=>p[1])).toEqual(['Not separately quoted','Not separately quoted','Not separately quoted','Separately quoted']);
    const src=readFileSync('lib/spec/p11.ts','utf8').toLowerCase();
    for(const word of ['factory cost','margin','supplier bom','procurement cost'])expect(src.includes(word)).toBe(false);
  });
  it('keeps supplier names and site locations out of the public basis',()=>{
    const text=JSON.stringify({P11,P11_CONFIG_TABLE,P11_PRODUCTS,P11_PRICING}).toLowerCase();
    for(const w of ['glasgow','dundee','langlands','chint','daze','shenglin','umagine','nordic','eaton','schneider','vertiv'])expect(text.includes(w)).toBe(false);
  });
  it('generates only current datasheets',async()=>{
    expect(isP11DatasheetId('power-pod-48')).toBe(false);
    expect(P11_DATASHEET_IDS).toContain('cooling-pod');
    for(const id of P11_DATASHEET_IDS)expect(Buffer.from((await p11DatasheetPdf(id)).slice(0,5)).toString()).toBe('%PDF-');
    expect(Buffer.from((await p11CapacityPdf(2)).slice(0,5)).toString()).toBe('%PDF-');
  });
});
