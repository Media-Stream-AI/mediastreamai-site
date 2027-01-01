import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead, CtaBand } from '@/components/site/blocks';
import { DesignNote } from '@/components/site/P11Design';
export const metadata: Metadata = { title: 'P11 datasheets and resources', description: 'Current MSAI Modular P11 design-basis datasheets and planning tools.', alternates: { canonical: '/resources' } };
const sheets=[['system-2mw','2 MW IT system'],['system-4mw','4 MW IT system'],['gpu-pod','GPU POD'],['power-pod','Power POD'],['cooling-pod','Cooling POD'],['sofc','SOFC Generation POD']];
export default function Page(){return <><PageHead eyebrow="Resources / P11" title="Current design datasheets." lede="Download the current P11 public design-basis summaries. Detailed engineering and release materials are shared during project engagement."/><section className="section"><div className="wrap grid g3">{sheets.map(([id,title])=><a key={id} className="card link" href={'/api/datasheets/'+id}><span className="kicker">P11 PDF</span><h3>{title}</h3><p>P11 design basis, inputs and pricing.</p></a>)}</div><div className="wrap"><DesignNote/><div className="actions"><Link className="btn ghost" href="/configurator">Capacity configurator</Link><Link className="btn ghost" href="/explorer">Digital twin</Link></div></div></section><CtaBand/></>;}
