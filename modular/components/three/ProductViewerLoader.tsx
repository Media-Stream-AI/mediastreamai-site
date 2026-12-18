'use client';
import dynamic from 'next/dynamic';
import type { ComponentProps } from 'react';
import type ProductViewer from './ProductViewer';

const Viewer = dynamic(() => import('./ProductViewer'), { ssr: false, loading: () => <div className="viewer" style={{ height: 520 }}><div className="loading">Loading 3D…</div></div> });

export default function ProductViewerLoader(props: ComponentProps<typeof ProductViewer>) {
  return <Viewer {...props} />;
}
