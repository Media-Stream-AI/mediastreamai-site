'use client';

import dynamic from 'next/dynamic';

// Load the WebGL viewer only on the client, after hydration, so the heavy
// three.js bundle never blocks first paint or SSR.
const PodAssembly = dynamic(() => import('./PodAssembly'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[460px] w-full items-center justify-center rounded-3xl border border-hair bg-night-900/60 text-sm text-ice-muted md:h-[620px]">
      Loading the POD model…
    </div>
  ),
});

export default function PodAssemblyLazy() {
  return <PodAssembly />;
}
