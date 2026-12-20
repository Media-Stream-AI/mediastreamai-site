import { describe,it,expect } from 'vitest';
import { P05,p05Capacity,P05_SYSTEMS } from '@/lib/spec/p05';
import { VISUAL_PARTS } from '@/lib/spec/p05-visual-geometry';
import { p05DatasheetPdf,p05CapacityPdf,P05_DATASHEET_IDS,isP05DatasheetId } from '@/lib/server/p05-documents';
describe('P05 public design basis',()=>{
  it('matches the IT and source capacity arithmetic',()=>{
    expect(P05.gpuRacks*P05.gpuRackKw+P05.managementRacks*P05.managementRackKw).toBe(P05.itKw);
    expect(P05_SYSTEMS.map(s=>s.itMw)).toEqual([2,4]);expect(P05_SYSTEMS.map(s=>s.sofcMw)).toEqual([4,8]);
    expect(P05_SYSTEMS.map(s=>s.targetFacilityMw)).toEqual([2.24,4.48]);expect(P05_SYSTEMS.map(s=>s.ceilingFacilityMw)).toEqual([2.4,4.8]);
    expect(P05_SYSTEMS.map(s=>s.screenedMarginMw)).toEqual([.3,.6]);
    expect(()=>p05Capacity(0)).toThrow();expect(()=>p05Capacity(201)).toThrow();
  });
  it('matches the two-block visual geometry counts',()=>{
    expect(VISUAL_PARTS.filter(p=>p[2]==='rack')).toHaveLength(16);
    expect(VISUAL_PARTS.filter(p=>p[2]==='management')).toHaveLength(4);
    expect(VISUAL_PARTS.filter(p=>p[2]==='SOFC')).toHaveLength(16);
  });
  it('generates only current datasheets',async()=>{
    expect(isP05DatasheetId('power-pod-48')).toBe(false);
    for(const id of P05_DATASHEET_IDS)expect(Buffer.from((await p05DatasheetPdf(id)).slice(0,5)).toString()).toBe('%PDF-');
    expect(Buffer.from((await p05CapacityPdf(2)).slice(0,5)).toString()).toBe('%PDF-');
  });
});
