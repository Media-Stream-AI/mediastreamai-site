'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

function Poster() {
  return (
    <div className="hero-canvas" aria-hidden="true">
      <img className="fallback" src="/images/msai-modular-4mw-system-1600.webp" srcSet="/images/msai-modular-4mw-system-960.webp 960w, /images/msai-modular-4mw-system-1600.webp 1600w" sizes="100vw" alt="" fetchPriority="high" />
    </div>
  );
}

const HeroSystem = dynamic(() => import('./HeroSystem'), { ssr: false, loading: Poster });

/**
 * The hero scene is decorative (non-interactive), so constrained devices get the static
 * visualisation instead of a continuously animating WebGL scene. Reduced-motion users also keep the poster. The 3D explorer,
 * configurator and product viewers remain available on every device.
 */
function wantsLiveHero(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (nav.connection?.saveData) return false;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4) return false;
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency < 4) return false;
  if (window.matchMedia('(max-width: 900px), (pointer: coarse)').matches) return false;
  return true;
}

export default function HeroLoader() {
  const [live, setLive] = useState(false);
  useEffect(() => {
    // Client-only capability check; the server always renders the poster.
    if (!wantsLiveHero()) return;
    const timer = window.setTimeout(() => setLive(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);
  return live ? <HeroSystem /> : <Poster />;
}
