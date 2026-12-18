'use client';
import dynamic from 'next/dynamic';

const HeroSystem = dynamic(() => import('./HeroSystem'), {
  ssr: false,
  loading: () => (
    <div className="hero-canvas" aria-hidden="true">
      <img className="fallback" src="/images/msai-modular-4mw-system-1600.webp" srcSet="/images/msai-modular-4mw-system-960.webp 960w, /images/msai-modular-4mw-system-1600.webp 1600w" sizes="100vw" alt="" fetchPriority="high" />
    </div>
  ),
});

export default function HeroLoader() {
  return <HeroSystem />;
}
