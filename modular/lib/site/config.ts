export const SITE = {
  name: 'MSAI Modular',
  legalName: 'Media Stream AI Limited',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://modular.mediastreamai.com',
  description:
    'MSAI Modular: factory-built modular AI data centre infrastructure combining solid oxide fuel cell generation, IT Power PODs and liquid-cooled GPU Compute PODs in 2 MW and 4 MW systems.',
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
      { href: '/products/sofc', label: 'SOFC Array', desc: '2 MW solid oxide fuel cell generation' },
      { href: '/products/power-pod', label: 'Power POD', desc: '2 MW and 4.8 MW IT Power PODs' },
      { href: '/products/gpu-pod', label: 'GPU POD', desc: 'Two-tier liquid-cooled compute' },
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

export const HERO_METRICS = [
  { value: '2 MW / 4 MW', label: 'Reference system configurations' },
  { value: '230 kW', label: 'Up to 230 kW per GPU rack' },
  { value: '≥ 58%', label: 'SOFC electrical efficiency (LHV, nameplate)' },
  { value: '1.15–1.20', label: 'Target PUE (design target)' },
  { value: '120 days', label: 'Initial delivery from order date' },
];
