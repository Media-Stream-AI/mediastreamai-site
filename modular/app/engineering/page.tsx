import type { Metadata } from 'next';
import { PageHead, CtaBand, Figure } from '@/components/site/blocks';
import { DesignNote, P11Inputs } from '@/components/site/P11Design';
import { P11, P11_ASSETS, P11_SYSTEMS } from '@/lib/spec/p11';
export const metadata: Metadata = { title: 'P11 engineering basis', description: 'MSAI Modular P11 design basis: IT capacity, A/B protected power, liquid cooling, heat rejection and optional SOFC generation.', alternates: { canonical: '/engineering' } };
export default function Page(){
  return <><PageHead eyebrow="Engineering / P11" title="Engineering basis." lede="The P11 design basis for the 2 MW and 4 MW IT systems, taken from the current drawing set and digital twin."/>
  <section className="section"><div className="wrap"><h2>Capacity.</h2><div className="table-wrap"><table><thead><tr><th>Design basis</th>{P11_SYSTEMS.map(s=><th key={s.blocks}>{s.itMw} MW IT</th>)}</tr></thead><tbody>
    <tr><td>GPU positions</td>{P11_SYSTEMS.map(s=><td key={s.blocks}>{s.gpuRacks} × {P11.gpuRackKw} kW</td>)}</tr>
    <tr><td>Network positions</td>{P11_SYSTEMS.map(s=><td key={s.blocks}>{s.networkRacks} × {P11.networkRackKw} kW</td>)}</tr>
    <tr><td>Total IT allocation</td>{P11_SYSTEMS.map(s=><td key={s.blocks}>{s.itMw} MW</td>)}</tr>
    <tr><td>Power trains (A/B per cell)</td>{P11_SYSTEMS.map(s=><td key={s.blocks}>{s.powerTrains}</td>)}</tr>
    <tr><td>UPS modules ({P11.upsModuleMw} MW)</td>{P11_SYSTEMS.map(s=><td key={s.blocks}>{s.upsModules}</td>)}</tr>
    <tr><td>Battery (AC, end of life)</td>{P11_SYSTEMS.map(s=><td key={s.blocks}>{s.batteryKwh.toLocaleString('en-GB')} kWh</td>)}</tr>
    <tr><td>CDUs ({P11.cduMw} MW, 1+1 per cell)</td>{P11_SYSTEMS.map(s=><td key={s.blocks}>{s.cdus}</td>)}</tr>
    <tr><td>Facility supply at PUE {P11.pueSizing.toFixed(2)} (sizing basis)</td>{P11_SYSTEMS.map(s=><td key={s.blocks}>{s.sizingFacilityMw.toFixed(2)} MW</td>)}</tr>
    <tr><td>Facility demand at PUE {P11.pueTarget.toFixed(2)} (annual target)</td>{P11_SYSTEMS.map(s=><td key={s.blocks}>{s.targetFacilityMw.toFixed(2)} MW</td>)}</tr>
    <tr><td>Optional SOFC generation</td>{P11_SYSTEMS.map(s=><td key={s.blocks}>{s.sofcUnits} × {P11.sofcUnitKw} kW ({s.sofcMw} MW)</td>)}</tr>
  </tbody></table></div><p className="small muted">Supply and source capacity are sized at PUE {P11.pueSizing.toFixed(2)}. The {P11.pueTarget.toFixed(2)} figure is an annual target and stays unproven until measured at a defined meter boundary.</p></div></section>
  <section className="section navy"><div className="wrap"><h2>Power, fuel and cooling inputs.</h2><P11Inputs/></div></section>
  <section className="section"><div className="wrap grid g2">
    <div><Figure src={P11_ASSETS.diagramPower} alt="MSAI Modular P11 simplified single line: paths A and B from MV ring main through transformer, modular UPS with battery and busway to the GPU POD" caption="Simplified single line, not a construction drawing"/><h2 style={{marginTop:24}}>Electrical coordination.</h2><p>Two independent trains per cell. Each takes a {P11.mvKv} kV class supply through a ring main unit and a {P11.transformerMva} MVA class transformer to {P11.upsModulesPerTrain} × {P11.upsModuleMw} MW UPS modules, a 400 V switchboard and its own battery. Paths A and B remain separate to the rack terminals, with no parallel 400 V tie. Protection, fault levels and cable sizes are set by approved studies for each site.</p></div>
    <div><Figure src={P11_ASSETS.diagramCooling} alt="MSAI Modular P11 simplified cooling process flow: dry coolers, primary loop, two CDUs and the secondary loop to eight GPU rack branches" caption="Simplified process flow, not a construction drawing"/><h2 style={{marginTop:24}}>Thermal and mechanical coordination.</h2><p>Primary PG25 at {P11.primaryC[0]}/{P11.primaryC[1]} °C feeds two {P11.cduMw} MW CDUs (1+1). The secondary loop runs at {P11.secondaryC[0]}/{P11.secondaryC[1]} °C to each GPU rack branch. Five chilled-water room air units (4+1) take the residual air load. Modules ship at up to {P11.transportWidthMm.toLocaleString('en-GB')} mm wide and all structures need independent structural engineering.</p></div>
  </div><div className="wrap"><DesignNote/></div></section><CtaBand/></>;
}
