'use client';
import { useState } from 'react';
import { P11, p11Capacity } from '@/lib/spec/p11';
import Link from 'next/link';
export default function P11Configurator() {
  const [blocks,setBlocks]=useState(1);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const r=p11Capacity(blocks);
  async function download(){
    setBusy(true);setError('');
    try{
      const res=await fetch('/api/configurator/pdf',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({blocks})});
      if(!res.ok)throw new Error('Unable to generate PDF');
      const url=URL.createObjectURL(await res.blob());const a=document.createElement('a');
      a.href=url;a.download='msai-modular-p11-'+r.itMw+'mw-it.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    }catch{setError('PDF generation was unavailable. Please try again.');}finally{setBusy(false);}
  }
  return <div data-configurator className="grid g2">
    <div className="card"><h2>IT capacity</h2><label htmlFor="blocks">2 MW IT cells</label><input id="blocks" type="number" min={1} max={200} step={1} value={blocks} onChange={e=>setBlocks(Math.max(1,Math.min(200,Math.trunc(Number(e.target.value)||1))))} />
      <p className="small muted">The {P11.revision} design repeats one complete 2 MW cell: GPU POD, Cooling POD and A/B Power POD, with SOFC generation included.</p>
      <div className="actions"><button className="btn" type="button" onClick={()=>setBlocks(1)}>2 MW IT</button><button className="btn ghost" type="button" onClick={()=>setBlocks(2)}>4 MW IT</button></div>
      <div className="actions"><button className="btn ghost" type="button" onClick={download} disabled={busy}>{busy?'Generating…':'Download P11 summary (PDF)'}</button><Link className="btn ghost" href="/contact">Discuss your project</Link></div>{error&&<p role="alert">{error}</p>}
    </div>
    <div className="card" aria-live="polite"><h2>{r.itMw} MW IT</h2><dl className="spec-stack">
      <div><dt>GPU PODs / GPU positions / network positions</dt><dd>{r.gpuPods} / {r.gpuRacks} / {r.networkRacks}</dd></div>
      <div><dt>Power trains / UPS modules</dt><dd>{r.powerTrains} / {r.upsModules}</dd><p>{r.batteryKwh.toLocaleString('en-GB')} kWh battery (AC, end of life)</p></div>
      <div><dt>Cooling PODs / CDUs / dry coolers</dt><dd>{r.coolingPods} / {r.cdus} / {r.dryCoolers}</dd><p>Dry coolers indicative: {r.dutyCoolers} duty + 1 standby</p></div>
      <div><dt>Facility supply, sizing basis</dt><dd>{r.sizingFacilityMw.toFixed(2)} MW</dd><p>PUE {P11.pueSizing.toFixed(2)}; {r.targetFacilityMw.toFixed(2)} MW at the {P11.pueTarget.toFixed(2)} annual target</p></div>
      <div><dt>SOFC generation (included)</dt><dd>{r.sofcMw} MW</dd><p>{r.sofcUnits} × {P11.sofcUnitKw} kW; about {r.fuelMw.toFixed(2)} MW natural gas input (LHV)</p></div>
      <div><dt>System price</dt><dd>{r.price ?? 'On request'}</dd><p>{r.price ? `Excluding VAT, including ${r.sofcMw} MW SOFC generation` : 'Published prices cover the 2 MW and 4 MW systems'}</p></div>
      {r.price && <div><dt>Estimated delivery</dt><dd>{r.delivery}</dd><p>In addition to the system price; 120 days from order</p></div>}
      {r.price && <div><dt>Equivalent rate</dt><dd>{r.perMw} / MW</dd><p>Per MW of IT, for comparison only</p></div>}
    </dl></div>
  </div>;
}
