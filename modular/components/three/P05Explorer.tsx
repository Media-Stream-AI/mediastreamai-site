'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VISUAL_PARTS } from '@/lib/spec/p05-visual-geometry';
import { P05_ASSETS } from '@/lib/spec/p05';

export const MODEL_LABELS = {
  'system-2mw': '2 MW IT system', 'system-4mw': '4 MW IT system',
  gpu: 'GPU Compute POD', power: 'Power and battery PODs', sofc: 'SOFC generation array',
} as const;
export type P05Model = keyof typeof MODEL_LABELS;
const POSTER: Record<P05Model, string> = {
  'system-2mw': P05_ASSETS.system2, 'system-4mw': P05_ASSETS.system4,
  gpu: P05_ASSETS.gpu, power: P05_ASSETS.power, sofc: P05_ASSETS.sofc,
};
const COLOR: Record<string, number> = {
  frame: 0x223548, panel: 0x5e6d79, deck: 0x2d4355, rack: 0x172e46,
  management: 0x006d94, CDU: 0x9eaeb9, air: 0xa8b5bf, SOFC: 0xd9e0e4,
  UPS: 0x273c53, switchgear: 0x344e62, battery: 0x64788b,
  cooler: 0xbccad1, plant: 0x80939f, source: 0x768c99,
};
export default function P05Explorer({ initialModel }: { initialModel: P05Model }) {
  const [model,setModel] = useState<P05Model>(initialModel);
  const [loaded,setLoaded] = useState(false);
  const [cutaway,setCutaway] = useState(initialModel==='gpu');
  const [error,setError] = useState('');
  const mount = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!loaded || !mount.current) return;
    const el=mount.current;
    let renderer: THREE.WebGLRenderer;
    try {renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});}
    catch {const frame=requestAnimationFrame(()=>setError('Interactive 3D is unavailable on this device. The P05 visualisation remains available.')); return ()=>cancelAnimationFrame(frame);}
    const scene=new THREE.Scene(); scene.background=new THREE.Color(0x0b1626);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-label',MODEL_LABELS[model]+' — interactive P05 candidate model');
    const box=new THREE.BoxGeometry(1,1,1);
    const bounds=new THREE.Box3();
    const group=new THREE.Group();
    const materials=new Map<string,THREE.MeshStandardMaterial>();
    for(const [block,area,kind,x,y,z,l,w,h] of VISUAL_PARTS) {
      if (model!=='system-4mw' && block!==1) continue;
      if(model==='gpu' && area!=='GPU') continue;
      if(model==='sofc' && area!=='SOFC') continue;
      if(model==='power' && area!=='POWER' && area!=='BAT') continue;
      if(cutaway && kind==='panel') continue;
      let mat=materials.get(kind);
      if(!mat){mat=new THREE.MeshStandardMaterial({color:COLOR[kind]??0x667f8f,roughness:.62,metalness:.2}); materials.set(kind,mat);}
      const mesh=new THREE.Mesh(box,mat);
      mesh.position.set(x+l/2,z+h/2,-y-w/2);
      mesh.scale.set(l,h,w);
      group.add(mesh);
    }
    scene.add(group);
    bounds.setFromObject(group);
    const center=bounds.getCenter(new THREE.Vector3());
    const size=bounds.getSize(new THREE.Vector3());
    const extent=Math.max(size.x,size.y,size.z,1);
    const camera=new THREE.PerspectiveCamera(45,1,.05,extent*20);
    camera.position.copy(center).add(new THREE.Vector3(extent*.9, extent*.65, extent*.95));
    const controls=new OrbitControls(camera,renderer.domElement);
    controls.target.copy(center);controls.enableDamping=true;controls.minDistance=extent*.12;controls.maxDistance=extent*5;controls.update();
    scene.add(new THREE.HemisphereLight(0xeafaff,0x202634,2.2));
    const sun=new THREE.DirectionalLight(0xffffff,2.8);sun.position.set(20,40,30);scene.add(sun);
    const grid=new THREE.GridHelper(extent*3,30,0x32516a,0x1a2b3c);grid.position.set(center.x,bounds.min.y-.03,center.z);scene.add(grid);
    function resize(){const width=el.clientWidth,height=el.clientHeight;if(!width||!height)return;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}
    const ro=new ResizeObserver(resize);ro.observe(el);resize();
    let frame=0;const draw=()=>{controls.update();renderer.render(scene,camera);frame=requestAnimationFrame(draw);};draw();
    const clearError=requestAnimationFrame(()=>setError(''));
    return ()=>{cancelAnimationFrame(frame);cancelAnimationFrame(clearError);ro.disconnect();controls.dispose();box.dispose();materials.forEach(m=>m.dispose());grid.geometry.dispose();if(Array.isArray(grid.material))grid.material.forEach(m=>m.dispose());else grid.material.dispose();renderer.dispose();renderer.domElement.remove();};
  },[loaded,model,cutaway]);
  return <div className="card" style={{padding:16}}>
    <div className="actions" style={{marginTop:0,marginBottom:16,flexWrap:'wrap'}}>
      <label>Model <select value={model} onChange={e=>{setModel(e.target.value as P05Model);setCutaway(e.target.value==='gpu');}}>{Object.entries(MODEL_LABELS).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
      <label><input type="checkbox" checked={cutaway} onChange={e=>setCutaway(e.target.checked)} /> Show internal equipment</label>
      <button type="button" className="btn ghost sm" onClick={()=>{setLoaded(v=>!v);setError('');}}>{loaded?'Close 3D explorer':'Load 3D explorer'}</button>
    </div>
    {loaded && !error ? <div ref={mount} style={{width:'100%',height:'clamp(300px,58vh,620px)',overflow:'hidden',touchAction:'none'}} /> : <img src={POSTER[model]+'-1536.webp'} alt={MODEL_LABELS[model]+' P05 candidate visualisation'} width={1536} height={864} style={{width:'100%',height:'auto'}} />}
    {error && <p role="status" className="small">{error}</p>}
    <p className="small muted" style={{margin:'12px 0 0'}}>{loaded?'Drag to orbit, pinch or scroll to zoom. Use the selector to inspect the P05 systems and PODs.':'Load the interactive 3D model when ready.'} Simplified P05 candidate equipment envelopes; not fabrication geometry.</p>
  </div>;
}
