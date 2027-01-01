export const SITE = {
  name: 'MSAI Modular',
  legalName: 'Media Stream AI Limited',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://modular.mediastreamai.com',
  description:
    'MSAI Modular: factory-built modular AI data centre infrastructure combining solid oxide fuel cell generation, IT Power PODs, liquid-cooled GPU PODs, Cooling PODs and A/B Power PODs in 2 MW and 4 MW IT systems (P11), with optional SOFC generation.',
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
      { href: '/products/gpu-pod', label: 'GPU POD', desc: '2 MW liquid-cooled compute enclosure' },
      { href: '/products/power-pod', label: 'Power POD', desc: 'Independent A/B protected power trains' },
      { href: '/products/cooling-pod', label: 'Cooling POD', desc: 'CDUs, room air and heat rejection' },
      { href: '/products/sofc', label: 'SOFC Generation', desc: '500 kW fuel cell trains, included' },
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
