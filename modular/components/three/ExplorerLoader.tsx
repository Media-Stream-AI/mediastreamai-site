'use client';
import dynamic from 'next/dynamic';

const Explorer = dynamic(() => import('./Explorer'), {
  ssr: false,
  loading: () => (
    <div className="explorer">
      <div className="explorer-panel" />
      <div className="viewer"><div className="loading">Loading explorer…</div></div>
    </div>
  ),
});

export default function ExplorerLoader() {
  return <Explorer />;
}
