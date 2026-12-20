import type { NextConfig } from 'next';
import path from 'node:path';

const dev = process.env.NODE_ENV !== 'production';

// No third-party scripts, analytics or trackers. Cloudflare beacons are blocked by omission.
const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  `connect-src 'self' blob: data:${dev ? ' ws:' : ''}`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "frame-src 'none'",
  ...(dev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
];

const config: NextConfig = {
  output: 'standalone',
  // This app lives in a sub-directory of the main site repository; keep it self-contained.
  turbopack: { root: path.resolve(__dirname) },
  outputFileTracingRoot: path.resolve(__dirname),
  poweredByHeader: false,
  reactStrictMode: true,
  images: { unoptimized: true },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // HTML routes revalidate on every visit, replacing Next's default `s-maxage=31536000` so a redeploy
      // is never masked by a stale cached page pointing at chunks that no longer exist. Hashed
      // /_next/static assets keep Next's immutable caching. (Cloudflare Web Analytics injection is off for
      // this host via a zone configuration rule, disable_rum; `no-transform` is deliberately not used
      // because it also disables gzip/brotli.)
      {
        source: '/((?!_next/|api/|models/|images/|brand/|favicon|icon|apple-icon|og-p05\\.jpg).*)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' }],
      },
      { source: '/models/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }] },
      { source: '/images/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }] },
    ];
  },
  async redirects() {
    return [
      { source: '/products', destination: '/modular-systems', permanent: false },
      { source: '/products/power-pods', destination: '/products/power-pod', permanent: true },
      { source: '/products/gpu-pods', destination: '/products/gpu-pod', permanent: true },
      { source: '/proposal', destination: '/contact', permanent: true },
    ];
  },
};

export default config;
