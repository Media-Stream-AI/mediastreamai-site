'use client';
import { useState } from 'react';
import { P05, p05Capacity } from '@/lib/spec/p05';
import Link from 'next/link';
export default function P05Configurator() {
  const [blocks,setBlocks]=useState(1);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const r=p05Capacity(blocks);
  async function download(){
    setBusy(true);setError('');
    try{
      const res=await fetch('/api/configurator/pdf',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({blocks})});
      if(!res.ok)throw new Error('Unable to generate PDF');
      const url=URL.createObjectURL(await res.blob());const a=document.createElement('a');
      a.href=url;a.download='msai-modular-p05-'+r.itMw+'mw-it.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    }catch{setError('PDF generation was unavailable. Please try again.');}finally{setBusy(false);}
  }
  return <div data-configurator className="grid g2">
    <div className="card"><h2>IT capacity</h2><label htmlFor="blocks">2 MW IT blocks</label><input id="blocks" type="number" min={1} max={200} step={1} value={blocks} onChange={e=>setBlocks(Math.max(1,Math.min(200,Math.trunc(Number(e.target.value)||1))))} />
      <p className="small muted">The {P05.revision} design repeats one complete 2 MW IT block. Each block has its own calculated capacity and equipment quantities.</p>
      <div className="actions"><button className="btn" type="button" onClick={()=>setBlocks(1)}>2 MW IT</button><button className="btn ghost" type="button" onClick={()=>setBlocks(2)}>4 MW IT</button></div>
      <div className="actions"><button className="btn ghost" type="button" onClick={download} disabled={busy}>{busy?'Generating…':'Download P05 summary (PDF)'}</button><Link className="btn ghost" href="/contact">Discuss your project</Link></div>{error&&<p role="alert">{error}</p>}
    </div>
    <div className="card" aria-live="polite"><h2>{r.itMw} MW IT</h2><dl className="spec-stack">
      <div><dt>GPU PODs / compute racks / management racks</dt><dd>{r.gpuPods} / {r.gpuRacks} / {r.managementRacks}</dd></div>
      <div><dt>Installed SOFC nameplate</dt><dd>{r.sofcMw} MW</dd><p>{r.sofcUnits} × {P05.sofcUnitKw} kW packages</p></div>
      <div><dt>Facility demand at target PUE {P05.pueTarget}</dt><dd>{r.targetFacilityMw.toFixed(2)} MW</dd><p>Design ceiling {r.ceilingFacilityMw.toFixed(2)} MW at PUE {P05.pueCeiling.toFixed(2)}</p></div>
      <div><dt>Power trains / battery enclosures</dt><dd>{r.powerTrains} / {r.batteryEnclosures}</dd></div>
      <div><dt>Dry coolers / CDUs</dt><dd>{r.dryCoolers} / {r.cdus}</dd></div>
    </dl></div>
  </div>;
}
