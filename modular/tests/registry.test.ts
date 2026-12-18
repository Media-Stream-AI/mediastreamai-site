import { describe, expect, it } from 'vitest';
import { PRODUCTS, SOURCES, SYSTEMS, allSpecValues, CONSTANTS } from '@/lib/spec/registry';
import { installedItMw, sofcGenerationMw } from '@/lib/calc/engineering';

const FORBIDDEN = /nordic|epod|eaton|samsung|schneider|daikin|shenglin|daze|wuxi|shanghai|novec|3m™|£|\$|€|margin|procurement|dundee/i;

describe('Specification registry', () => {
  it('every value references a known source', () => {
    for (const v of allSpecValues()) expect(SOURCES[v.source], v.id).toBeDefined();
  });
  it('ids are unique per product', () => {
    for (const p of Object.values(PRODUCTS)) {
      const ids = p.specs.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
  it('contains no supplier names, pricing or site locations (public repository)', () => {
    const text = JSON.stringify({ PRODUCTS, SOURCES, SYSTEMS });
    expect(text.match(FORBIDDEN)).toBeNull();
  });
  it('registry display values agree with the calculation library', () => {
    expect(PRODUCTS.sofc.specs.find((s) => s.id === 'sofc.array.output')?.value).toBe(sofcGenerationMw(CONSTANTS.sofcUnitsPerArray));
    expect(PRODUCTS['gpu-pod'].specs.find((s) => s.id === 'gpu.it')?.value).toBe(installedItMw(8, 2));
    expect(PRODUCTS['power-pod-48'].specs.find((s) => s.id === 'pp48.rated')?.value).toBe(SYSTEMS['4mw'].distributionMw);
  });
  it('never labels the 2 MW UPS pair as N+1', () => {
    const ups = PRODUCTS['power-pod-2'].specs.find((s) => s.id === 'pp2.ups');
    expect(ups?.note).toMatch(/not a full-load N\+1/);
  });
});
