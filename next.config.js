/** @type {import('next').NextConfig} */

// Enforced security headers applied to every response (SSR pages + route
// handlers included). CSP origins: same-origin app + API routes, the intuitv.app
// / mediastreamai service subdomains, Google Fonts, Stripe, and
// Cloudflare Web Analytics (beacon script injected at the Cloudflare edge,
// reporting to cloudflareinsights.com).
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-site' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), usb=(), payment=(), interest-cohort=(), browsing-topics=()' },
  { key: 'X-XSS-Protection', value: '0' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self' https://hooks.stripe.com",
      "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://js.stripe.com https://static.cloudflareinsights.com https://sentinel.motherai.uk",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https:",
      "media-src 'self' blob: https://streams.intuitv.app https://stream.intuitv.app https://cdn.intuitv.app https://*.intuitv.app https://*.mediastreamai.com",
      "connect-src 'self' blob: data: https://*.intuitv.app https://api.intuitv.app https://*.mediastreamai.com https://api.stripe.com https://cloudflareinsights.com https://sentinel.motherai.uk",
      "frame-src 'self' https://js.stripe.com https://hooks.stripe.com",
      "worker-src 'self' blob:",
      "manifest-src 'self'",
      "upgrade-insecure-requests",
    ].join('; '),
  },
]

const nextConfig = {
  output: 'standalone',

  // Redirects served by the Next.js app on MSAI Host.
  async redirects() {
    return [
      { source: '/mother', destination: 'https://mother.mediastreamai.com', permanent: true },
      { source: '/gpu', destination: 'https://gpu.mediastreamai.com', permanent: true },
      { source: '/studio', destination: 'https://studio.intuitv.app', permanent: true },
      { source: '/models', destination: '/model-family', permanent: true },
      { source: '/robotics', destination: 'https://robotics.mediastreamai.com', permanent: true },
      { source: '/exo', destination: 'https://robotics.mediastreamai.com', permanent: false },
      { source: '/exo/:path*', destination: 'https://robotics.mediastreamai.com', permanent: false },
      { source: '/government-defence', destination: '/defence', permanent: true },
      { source: '/colocation', destination: '/modular', permanent: true },
      { source: '/data-centre', destination: '/modular', permanent: true },
      { source: '/water-cooling', destination: '/modular', permanent: true },
      { source: '/sovereign-infrastructure', destination: '/modular', permanent: true },
      { source: '/vp-studio', destination: '/intuitv', permanent: true },
      { source: '/open-api', destination: '/technology', permanent: true },
      { source: '/news', destination: '/blog', permanent: true },
      { source: '/partnerships', destination: '/contact', permanent: true },
      { source: '/thanks', destination: '/success', permanent: true },
      { source: '/about', destination: '/', permanent: true },
      { source: '/solutions', destination: '/', permanent: true },
      { source: '/sectors', destination: '/', permanent: true },
    ];
  },

  typescript: { ignoreBuildErrors: true },

  // Marketing pages prerender with framer-motion + SVG motifs; give the static
  // worker more headroom on slower CI boxes than the 60s default.
  staticPageGenerationTimeout: 180,

  // Keep native server dependencies external using the Next 16 option.
  serverExternalPackages: ["pg", "mongodb", "stripe"],
  experimental: {
    // Limit prerender concurrency on the shared GB10 hosting VM. This is a
    // mitigation for the current SIGABRT during static generation, not a
    // waiver of the build gate.
    cpus: 2,
    staticGenerationMaxConcurrency: 2,
  },

  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }]
  },
};

module.exports = nextConfig;
