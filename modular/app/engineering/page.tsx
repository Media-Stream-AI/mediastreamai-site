import type { Metadata } from 'next';
import { PageHead, CtaBand } from '@/components/site/blocks';
import { DesignNote } from '@/components/site/P05Design';
import { P05, P05_SYSTEMS } from '@/lib/spec/p05';
export const metadata: Metadata = { title: 'P05 engineering basis', description: 'Current candidate capacity, source reserve and IT-load engineering basis for MSAI Modular P05.', alternates: { canonical: '/engineering' } };
export default function Page(){
  return <><PageHead eyebrow="Engineering / P05" title="Engineering basis." lede="Transparent design targets, calculated capacity and screening assumptions for the 2 MW and 4 MW IT systems."/>
  <section className="section"><div className="wrap"><h2>Capacity and generation reserve.</h2><div className="table-wrap"><table><thead><tr><th>Design basis</th>{P05_SYSTEMS.map(s=><th key={s.blocks}>{s.itMw} MW IT</th>)}</tr></thead><tbody>
    <tr><td>GPU rack target</td>{P05_SYSTEMS.map(s=><td key={s.blocks}>{s.gpuRacks} × {P05.gpuRackKw} kW</td>)}</tr>
    <tr><td>Management rack target</td>{P05_SYSTEMS.map(s=><td key={s.blocks}>{s.managementRacks} × {P05.managementRackKw} kW</td>)}</tr>
    <tr><td>Total IT design capacity</td>{P05_SYSTEMS.map(s=><td key={s.blocks}>{s.itMw} MW</td>)}</tr>
    <tr><td>Facility demand at target PUE {P05.pueTarget}</td>{P05_SYSTEMS.map(s=><td key={s.blocks}>{s.targetFacilityMw.toFixed(2)} MW</td>)}</tr>
    <tr><td>Facility design ceiling at PUE {P05.pueCeiling.toFixed(2)}</td>{P05_SYSTEMS.map(s=><td key={s.blocks}>{s.ceilingFacilityMw.toFixed(2)} MW</td>)}</tr>
    <tr><td>SOFC installed nameplate</td>{P05_SYSTEMS.map(s=><td key={s.blocks}>{s.sofcMw} MW</td>)}</tr>
    <tr><td>Screened source output*</td>{P05_SYSTEMS.map(s=><td key={s.blocks}>{s.screenedSourceMw.toFixed(2)} MW</td>)}</tr>
    <tr><td>Screened margin above facility ceiling*</td>{P05_SYSTEMS.map(s=><td key={s.blocks}>{s.screenedMarginMw.toFixed(2)} MW</td>)}</tr>
  </tbody></table></div><p className="small muted">*Arithmetic screen assumes {P05.sofcUnavailableScreen} unavailable SOFC units per block, {P05.sofcDeratingScreen*100}% net derating and independent block operation. Does not establish available net generation, resilience or guaranteed performance. Confirm OEM rating, site conditions, auxiliaries, collection losses and common failure modes.</p><DesignNote/></div></section>
  <section className="section navy"><div className="wrap grid g2"><div><h2>Electrical coordination.</h2><p>Separate protected A/B power trains, grade-level battery enclosures and coordinated source interfaces. Select and validate actual UPS ratings, protection, isolation, earthing and alternative supply before release.</p></div><div><h2>Thermal and mechanical coordination.</h2><p>Direct liquid cooling with dedicated CDU and precision-air equipment positions. External dry coolers and fluid distribution are sized and confirmed against certified duties and site conditions. All stacking requires independent structural engineering.</p></div></div></section><CtaBand/></>;
}
