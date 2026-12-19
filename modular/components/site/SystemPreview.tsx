'use client';
import { useState } from 'react';
import Link from 'next/link';
import { imageBackdrop } from '@/lib/images';

type System = { id: '2mw' | '4mw'; generation: number; installedIt: number; facility: string; coolers: number };
export default function SystemPreview({ systems }: { systems: [System, System] }) {
  const [selected, setSelected] = useState<'2mw' | '4mw'>('4mw');
  const system = systems.find((item) => item.id === selected) ?? systems[1];
  const label = selected === '2mw' ? '2 MW' : '4 MW';
  const image = '/images/msai-modular-' + selected + '-system';
  return (
    <div className="system-preview">
      <div className="system-preview-visual" style={{ background: imageBackdrop(image) }}>
        <img key={system.id} src={image + '-960.webp'} srcSet={image + '-960.webp 960w, ' + image + (selected === '2mw' ? '-1536.webp 1536w' : '-1600.webp 1600w')} sizes="(min-width: 901px) 55vw, 100vw" alt={label + ' MSAI Modular reference system visualisation'} width={960} height={640} loading="lazy" decoding="async" />
      </div>
      <div className="system-preview-info">
        <div className="system-selector" role="group" aria-label="Select reference system">
          {systems.map((item) => (
            <button key={item.id} type="button" aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}>{item.id === '2mw' ? '2 MW' : '4 MW'}</button>
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h3>{label} reference system</h3>
          <p className="small muted" style={{ margin: 0 }}>Reference system visualisation</p>
          <dl className="system-preview-data">
            <div><dt>SOFC nameplate generation</dt><dd>{system.generation} MW</dd></div>
            <div><dt>Installed IT capacity</dt><dd>{system.installedIt} MW</dd></div>
            <div><dt>Facility demand at target PUE</dt><dd>{system.facility} MW</dd></div>
            <div><dt>Dry coolers (N+1)</dt><dd>{system.coolers}</dd></div>
          </dl>
        </div>
        <Link href={'/explorer?model=system-' + selected} className="btn">Explore {label} in 3D</Link>
      </div>
    </div>
  );
}
