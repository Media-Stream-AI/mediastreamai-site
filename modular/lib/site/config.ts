export const SITE = {
  name: 'MSAI Modular',
  legalName: 'Media Stream AI Limited',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://modular.mediastreamai.com',
  description:
    'MSAI Modular: factory-built modular AI data centre infrastructure combining solid oxide fuel cell generation, IT Power PODs and liquid-cooled GPU Compute PODs in 2 MW and 4 MW IT load candidate systems (P05).',
  contactEmail: 'contact@mediastreamai.com',
  privacyEmail: 'privacy@mediastreamai.com',
  sentinelUrl: 'https://sentinel.motherai.uk',
  groupUrl: 'https://www.mediastreamai.com',
};

export const NAV = [
  { href: '/modular-systems', label: 'Systems' },
  {
    label: 'Products',
    children: [
      { href: '/products/sofc', label: 'SOFC Array', desc: 'P05 solid oxide fuel cell generation' },
      { href: '/products/power-pod', label: 'Power POD', desc: 'P05 A/B power trains and batteries' },
      { href: '/products/gpu-pod', label: 'GPU POD', desc: 'P05 two-tier liquid-cooled compute' },
    ],
  },
  { href: '/explorer', label: '3D Explorer' },
  { href: '/configurator', label: 'Configurator' },
  { href: '/engineering', label: 'Engineering' },
  { href: '/sustainability', label: 'Sustainability' },
  { href: '/deployment', label: 'Deployment' },
  { href: '/sentinel', label: 'SENTINEL' },
  { href: '/resources', label: 'Resources' },
] as const;
