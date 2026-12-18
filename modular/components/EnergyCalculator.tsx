'use client';
import { useMemo, useState } from 'react';
import { compareEnergy, type EnergyInput } from '@/lib/calc/engineering';

type Field = { key: keyof EnergyInput; label: string; unit: string; step: number; min: number; max: number; hint?: string };

const FIELDS: Field[] = [
  { key: 'itMw', label: 'Installed IT capacity', unit: 'MW', step: 0.01, min: 0.1, max: 400, hint: '3.76 MW = one 4 MW system' },
  { key: 'pue', label: 'PUE', unit: '', step: 0.01, min: 1, max: 2, hint: 'Design target 1.15–1.20' },
  { key: 'loadFactor', label: 'Load factor', unit: '0–1', step: 0.01, min: 0.05, max: 1 },
  { key: 'sofcEfficiency', label: 'SOFC electrical efficiency (LHV)', unit: '0–1', step: 0.01, min: 0.3, max: 0.7, hint: 'Nameplate ≥ 0.58' },
  { key: 'electricityCostPerMwh', label: 'Grid electricity price', unit: '£/MWh', step: 1, min: 0, max: 2000 },
  { key: 'gasCostPerMwh', label: 'Gas price (LHV)', unit: '£/MWh', step: 1, min: 0, max: 2000 },
  { key: 'gridIntensityKgPerMwh', label: 'Grid carbon intensity', unit: 'kgCO₂e/MWh', step: 1, min: 0, max: 2000, hint: 'Use your grid operator or published factor' },
  { key: 'gasEmissionsKgPerMwh', label: 'Gas combustion-equivalent factor', unit: 'kgCO₂e/MWh', step: 1, min: 0, max: 1000, hint: 'Use your published fuel factor (LHV basis)' },
  { key: 'recoverableHeatFraction', label: 'Recoverable heat (share of fuel)', unit: '0–1', step: 0.01, min: 0, max: 0.6, hint: 'Depends on the heat-recovery design' },
  { key: 'heatRecoveryUtilisation', label: 'Heat actually used on site', unit: '0–1', step: 0.01, min: 0, max: 1 },
];

const START: Record<keyof EnergyInput, string> = {
  itMw: '3.76',
  pue: '1.2',
  loadFactor: '0.85',
  sofcEfficiency: '0.58',
  electricityCostPerMwh: '',
  gasCostPerMwh: '',
  gridIntensityKgPerMwh: '',
  gasEmissionsKgPerMwh: '',
  recoverableHeatFraction: '',
  heatRecoveryUtilisation: '',
};

const n = (v: number, dp = 0) => v.toLocaleString('en-GB', { maximumFractionDigits: dp });

/** Energy, cost and emissions comparison using only the factors the user enters. */
export default function EnergyCalculator() {
  const [v, setV] = useState(START);
  const num = (k: keyof EnergyInput) => (v[k] === '' ? NaN : Number(v[k]));
  const base = ['itMw', 'pue', 'loadFactor', 'sofcEfficiency'] as const;
  const baseOk = base.every((k) => Number.isFinite(num(k)) && num(k) > 0) && num('pue') >= 1;
  const has = (k: keyof EnergyInput) => Number.isFinite(num(k));
  const r = useMemo(() => {
    if (!baseOk) return null;
    const val = (k: keyof EnergyInput) => (has(k) ? num(k) : 0);
    return compareEnergy({
      itMw: num('itMw'), pue: num('pue'), loadFactor: num('loadFactor'), sofcEfficiency: num('sofcEfficiency'),
      electricityCostPerMwh: val('electricityCostPerMwh'), gasCostPerMwh: val('gasCostPerMwh'), gridIntensityKgPerMwh: val('gridIntensityKgPerMwh'),
      gasEmissionsKgPerMwh: val('gasEmissionsKgPerMwh'), recoverableHeatFraction: val('recoverableHeatFraction'), heatRecoveryUtilisation: val('heatRecoveryUtilisation'),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, baseOk]);

  return (
    <div className="split" style={{ alignItems: 'start' }}>
      <form className="card form" onSubmit={(e) => e.preventDefault()} aria-label="Energy calculator inputs">
        <div className="grid g2" style={{ gap: 14 }}>
          {FIELDS.map((f) => (
            <div className="field" key={f.key}>
              <label htmlFor={`ec-${f.key}`}>{f.label}{f.unit ? ` (${f.unit})` : ''}</label>
              <input id={`ec-${f.key}`} type="number" inputMode="decimal" step={f.step} min={f.min} max={f.max} value={v[f.key]} placeholder="Enter value" onChange={(e) => setV((s) => ({ ...s, [f.key]: e.target.value }))} />
              {f.hint && <span className="small muted">{f.hint}</span>}
            </div>
          ))}
        </div>
        <p className="small muted" style={{ margin: 0 }}>Cost, carbon and heat fields are intentionally blank: MSAI does not publish default tariffs or emission factors. Enter values for your site.</p>
      </form>
      <div aria-live="polite">
        {!r ? (
          <p className="muted">Enter IT capacity, PUE, load factor and efficiency to calculate.</p>
        ) : (
          <>
            <div className="result-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))' }}>
              <div><div className="k">Facility demand</div><div className="v">{n(r.facilityMw, 3)} MW</div></div>
              <div><div className="k">Annual facility electricity</div><div className="v">{n(r.annualElectricityMwh)} MWh</div></div>
              <div><div className="k">SOFC fuel input (LHV)</div><div className="v">{n(r.sofc.fuelMwh)} MWh</div></div>
              <div><div className="k">Useful heat recovered</div><div className="v">{has('recoverableHeatFraction') && has('heatRecoveryUtilisation') ? `${n(r.sofc.usefulHeatMwh)} MWh` : '—'}</div></div>
            </div>
            <div className="table-wrap" style={{ marginTop: 18 }}>
              <table>
                <thead><tr><th>Annual</th><th>Grid supply</th><th>On-site SOFC</th></tr></thead>
                <tbody>
                  <tr><td>Energy cost</td><td className="num">{has('electricityCostPerMwh') ? `£${n(r.grid.costGbp)}` : '—'}</td><td className="num">{has('gasCostPerMwh') ? `£${n(r.sofc.costGbp)}` : '—'}</td></tr>
                  <tr><td>Emissions (tCO₂e)</td><td className="num">{has('gridIntensityKgPerMwh') ? n(r.grid.emissionsT, 1) : '—'}</td><td className="num">{has('gasEmissionsKgPerMwh') ? n(r.sofc.emissionsT, 1) : '—'}</td></tr>
                </tbody>
              </table>
            </div>
            <div className="callout info small">
              <p><b>Calculation boundary.</b> {r.boundary}</p>
              <p>SOFC operation on natural gas produces CO₂. Results are estimates from the factors you enter; they are not MSAI claims or guarantees.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
