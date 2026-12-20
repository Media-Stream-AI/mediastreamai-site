import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead, CtaBand } from '@/components/site/blocks';
import { DesignNote } from '@/components/site/P05Design';
export const metadata: Metadata = { title: 'P05 datasheets and resources', description: 'Current MSAI Modular P05 candidate design datasheets and planning tools.', alternates: { canonical: '/resources' } };
const sheets=[['system-2mw','2 MW IT system'],['system-4mw','4 MW IT system'],['gpu-pod','GPU Compute POD'],['sofc','SOFC Generation Array'],['power-pod','IT Power POD']];
export default function Page(){return <><PageHead eyebrow="Resources / P05" title="Current design datasheets." lede="Download the current P05 public candidate design summaries. Detailed engineering and release materials are shared during project engagement."/><section className="section"><div className="wrap grid g3">{sheets.map(([id,title])=><a key={id} className="card link" href={'/api/datasheets/'+id}><span className="kicker">P05 PDF</span><h3>{title}</h3><p>Current design basis and candidate capacity.</p></a>)}</div><div className="wrap"><DesignNote/><div className="actions"><Link className="btn ghost" href="/configurator">Capacity configurator</Link><Link className="btn ghost" href="/explorer">3D Explorer</Link></div></div></section><CtaBand/></>;}
