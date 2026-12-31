// lib/divisions.ts
//
// MSAI Global — the single source of truth for the five business divisions.
//
// Everything that needs to know about the divisions reads from here: the
// global navigation mega-menus, the homepage ecosystem cards, the division
// landing pages, the footer and the structured data. A name, URL, tagline or
// product label can therefore only ever be wrong in one place.
//
// RULES
//  - No commercial claims (prices, discounts, availability dates) live here.
//    Pricing and offers come from the platforms that own them; this file links
//    to them. Where a figure appears it restates something the product or this
//    repository already publishes.
//  - `href` is the on-site division page. Where a dedicated division route does
//    not exist yet it points at the closest existing route so nothing 404s;
//    these are updated as the division pages land.
//  - `platforms` are the live external product surfaces the division opens into.

export type DivisionId =
  | 'modular'
  | 'cloud'
  | 'mother'
  | 'intuistudio'
  | 'robotics';

/** One of the five division accent identities. Each maps to an existing
 *  palette token so the ecosystem reads as one family while every division
 *  stays distinguishable. */
export type Accent = 'electric' | 'cyan' | 'iris' | 'magenta' | 'ember' | 'exo-gold';

export interface DivisionLink {
  label: string;
  href: string;
  /** External product surface (opens in a new tab). */
  external?: boolean;
  /** One-line role, shown in the mega-menu. */
  note?: string;
}

export interface Division {
  id: DivisionId;
  /** Short nav label. */
  nav: string;
  /** Full division name. */
  name: string;
  /** Division headline (sentence case). */
  tagline: string;
  /** One or two sentences, plain British English. */
  blurb: string;
  /** On-site division page. */
  href: string;
  /** Accent identity. */
  accent: Accent;
  /** Hero / card image in /public. Rendered through next/image. */
  image: string;
  /** Alt text for the card image. */
  imageAlt: string;
  /** Whether the card image sits best on a light or dark surface. */
  imageTone: 'light' | 'dark';
  /** Products and capabilities, for the mega-menu and the division page. */
  products: DivisionLink[];
  /** Live external platforms this division opens into. */
  platforms: DivisionLink[];
  /** Primary call to action for the division. */
  cta: { label: string; href: string; external?: boolean };
}

/** Accent → utility class fragments. Centralised so a card, chip, border and
 *  gradient all pull the same colour for a division. These are all classes that
 *  already exist in the Tailwind config. */
export const ACCENT: Record<Accent, { text: string; border: string; from: string; to: string; dot: string }> = {
  electric: { text: 'text-electric', border: 'border-electric/30', from: 'from-electric', to: 'to-cyan', dot: 'bg-electric' },
  cyan: { text: 'text-cyan', border: 'border-cyan/30', from: 'from-cyan', to: 'to-iris', dot: 'bg-cyan' },
  iris: { text: 'text-iris', border: 'border-iris/30', from: 'from-iris', to: 'to-violet', dot: 'bg-iris' },
  magenta: { text: 'text-magenta', border: 'border-magenta/30', from: 'from-magenta', to: 'to-violet', dot: 'bg-magenta' },
  ember: { text: 'text-ember', border: 'border-ember/30', from: 'from-ember', to: 'to-ember-bright', dot: 'bg-ember' },
  'exo-gold': { text: 'text-[color:var(--exo-gold)]', border: 'border-[color:var(--exo-gold)]/30', from: 'from-ember', to: 'to-ember-bright', dot: 'bg-[color:var(--exo-gold)]' },
};

export const DIVISIONS: Division[] = [
  {
    id: 'modular',
    nav: 'Infrastructure',
    name: 'MSAI Modular',
    tagline: 'Sovereign AI infrastructure, engineered for Europe.',
    blurb:
      'Modular AI data centres, GPU and power PODs, solid-oxide fuel-cell energy and direct liquid cooling, built for organisations that need sovereign European capacity with sustainability by design.',
    href: '/colocation',
    accent: 'electric',
    image: '/brand/modular/family-hall.webp',
    imageAlt: 'MSAI Modular data-hall render: GPU PODs, power PODs, SOFC energy and liquid cooling modules on a factory floor',
    imageTone: 'light',
    products: [
      { label: 'Modular AI data centres', href: '/colocation', note: '2 MW and 4 MW IT modules' },
      { label: 'GPU PODs', href: '/colocation', note: 'High-density liquid-cooled compute' },
      { label: 'Power PODs · SOFC energy', href: '/colocation', note: 'Island-mode, hydrogen-ready where supported' },
      { label: 'Colocation', href: '/colocation', note: 'MSAI Scotland sovereign campus' },
      { label: 'Digital twins', href: '/colocation', note: 'Model the deployment before it ships' },
    ],
    platforms: [{ label: 'modular.mediastreamai.com', href: 'https://modular.mediastreamai.com', external: true, note: 'MSAI Modular' }],
    cta: { label: 'Explore MSAI Modular', href: '/colocation' },
  },
  {
    id: 'cloud',
    nav: 'Cloud & Compute',
    name: 'MSAI Cloud & Compute',
    tagline: 'Your whole business, powered by intelligence.',
    blurb:
      'A sovereign business cloud and accelerated-computing platform: business email and collaboration with MOTHER AI built in, plus GPU and CPU on demand, model hosting, storage and application hosting.',
    href: '/technology',
    accent: 'cyan',
    image: '/msai-cubes/msai-cloud-compute-gpu-1600.webp',
    imageAlt: 'MSAI Cloud & Compute: sovereign GPU cluster',
    imageTone: 'dark',
    products: [
      { label: 'Business Cloud', href: 'https://cloud.mediastreamai.com', external: true, note: 'Email, storage, collaboration, MOTHER CoWorker' },
      { label: 'GPU-as-a-Service', href: 'https://gpu.mediastreamai.com', external: true, note: 'On-demand and reserved GPUs' },
      { label: 'CPU compute', href: 'https://gpu.mediastreamai.com', external: true, note: 'Virtual machines and dedicated servers' },
      { label: 'Model inference & hosting', href: 'https://gpu.mediastreamai.com', external: true, note: 'Open-weight and private endpoints' },
      { label: 'Storage & app hosting', href: 'https://cloud.mediastreamai.com', external: true, note: 'Object storage, databases, deployments' },
    ],
    platforms: [
      { label: 'cloud.mediastreamai.com', href: 'https://cloud.mediastreamai.com', external: true, note: 'MSAI Business Cloud' },
      { label: 'gpu.mediastreamai.com', href: 'https://gpu.mediastreamai.com', external: true, note: 'MSAI Compute' },
    ],
    cta: { label: 'Explore Cloud & Compute', href: '/technology' },
  },
  {
    id: 'mother',
    nav: 'MOTHER AI',
    name: 'MOTHER AI',
    tagline: 'Intelligence you can own.',
    blurb:
      'The sovereign MOTHER model family: reasoning, vision, code, text-to-video, defence and the EXO world model, trained on owned licence-clean data and deployable privately on your own estate.',
    href: '/model-family',
    accent: 'iris',
    image: '/msai-cubes/mother-ai-assistant-1600.webp',
    imageAlt: 'MOTHER AI sovereign assistant interface',
    imageTone: 'dark',
    products: [
      { label: 'MOTHER CORE', href: '/model-family', note: 'Sovereign reasoning model' },
      { label: 'MOTHER DeepVision', href: '/model-family', note: 'Perception and computer vision' },
      { label: 'MOTHER Code', href: '/model-family', note: 'Code model' },
      { label: 'MOTHER Text-to-Video', href: '/model-family', note: 'Generative video' },
      { label: 'MOTHER Defence', href: '/defence', note: 'Air-gapped decision support' },
      { label: 'All model cards', href: '/model-family', note: 'Architecture, licensing, deployment' },
    ],
    platforms: [
      { label: 'motherai.uk', href: 'https://www.motherai.uk', external: true, note: 'MOTHER chat & model family' },
      { label: 'mother.mediastreamai.com', href: 'https://mother.mediastreamai.com', external: true, note: 'MOTHER platform' },
    ],
    cta: { label: 'Explore MOTHER AI', href: '/model-family' },
  },
  {
    id: 'intuistudio',
    nav: 'IntuiSTUDIO',
    name: 'IntuiSTUDIO',
    tagline: 'Create without limits.',
    blurb:
      'The AI media, production and creative technology ecosystem: filmmaking and text-to-video, browser-native editing, broadcast automation and distribution, from first idea to global playout.',
    href: '/intuitv',
    accent: 'magenta',
    image: '/msai-cubes/intuistudio-video-creation-1600.webp',
    imageAlt: 'IntuiSTUDIO AI video creation interface',
    imageTone: 'dark',
    products: [
      { label: 'IntuiSTUDIO', href: 'https://studio.intuitv.app', external: true, note: 'Browser-native creative studio' },
      { label: 'IntuiCREATOR', href: '/creators', note: 'Tools for individual creators' },
      { label: 'IntuiPLAYOUT', href: '/studios', note: 'Broadcast automation & continuity' },
      { label: 'IntuiTV', href: 'https://www.intuitv.app', external: true, note: 'AI television & FAST channels' },
      { label: 'For studios & broadcasters', href: '/studios', note: 'Enterprise production' },
    ],
    platforms: [
      { label: 'studio.intuitv.app', href: 'https://studio.intuitv.app', external: true, note: 'IntuiSTUDIO' },
      { label: 'intuitv.app', href: 'https://www.intuitv.app', external: true, note: 'IntuiTV' },
    ],
    cta: { label: 'Explore IntuiSTUDIO', href: '/intuitv' },
  },
  {
    id: 'robotics',
    nav: 'Robotics',
    name: 'MSAI Robotics',
    tagline: 'The dawn of physical intelligence.',
    blurb:
      'Physical AI research bringing together our infrastructure, compute and sovereign models in one embodied platform. We call it MOTHER EXO: it sees, speaks, walks, flies, drives, learns and dreams. For humanity and defence.',
    href: '/exo',
    accent: 'exo-gold',
    image: '/brand/exo/field-repair.png',
    imageAlt: 'MOTHER EXO humanoid assisting with a field repair beside an additive-manufacturing unit',
    imageTone: 'dark',
    products: [
      { label: 'MOTHER EXO', href: '/exo', note: '73-DoF sovereign humanoid' },
      { label: 'World modelling', href: '/exo', note: 'One model, many bodies' },
      { label: 'Simulation & learning', href: '/exo', note: 'Sim-to-real training' },
      { label: 'Defence research', href: '/defence', note: 'Observe-and-advise, Strike 0' },
      { label: 'Robotics research', href: 'https://robotics.mediastreamai.com', external: true, note: 'The humanoid programme' },
    ],
    platforms: [{ label: 'robotics.mediastreamai.com', href: 'https://robotics.mediastreamai.com', external: true, note: 'MSAI Robotics' }],
    cta: { label: 'Discover MOTHER EXO', href: '/exo' },
  },
];

export const DIVISION_BY_ID: Record<DivisionId, Division> = Object.fromEntries(
  DIVISIONS.map((d) => [d.id, d]),
) as Record<DivisionId, Division>;

/** The "What are you looking for?" homepage solution navigator. Each entry
 *  routes a visitor straight to the relevant product, platform or enquiry. */
export const SOLUTIONS: { label: string; href: string; external?: boolean; division: DivisionId }[] = [
  { label: 'Deploy sovereign AI infrastructure', href: '/colocation', division: 'modular' },
  { label: 'Rent GPUs and CPUs', href: 'https://gpu.mediastreamai.com', external: true, division: 'cloud' },
  { label: 'Move my business to the cloud', href: 'https://cloud.mediastreamai.com', external: true, division: 'cloud' },
  { label: 'Access AI models and APIs', href: '/model-family', division: 'mother' },
  { label: 'Deploy private, sovereign AI', href: '/model-family', division: 'mother' },
  { label: 'Create AI-powered media', href: 'https://studio.intuitv.app', external: true, division: 'intuistudio' },
  { label: 'Explore robotics', href: '/exo', division: 'robotics' },
  { label: 'Discuss an enterprise deployment', href: '/contact', division: 'modular' },
];

/** The one connected ecosystem — a genuine sequence, infrastructure through to
 *  physical intelligence. Rendered as the homepage's signature flow. */
export const ECOSYSTEM: { step: string; detail: string; division?: DivisionId }[] = [
  { step: 'Energy & power', detail: 'Island-mode power and SOFC energy', division: 'modular' },
  { step: 'Modular AI data centres', detail: 'GPU and power PODs, liquid cooling', division: 'modular' },
  { step: 'GPU & CPU computing', detail: 'Accelerated compute on demand', division: 'cloud' },
  { step: 'Sovereign cloud', detail: 'Business cloud and hosting', division: 'cloud' },
  { step: 'MOTHER models', detail: 'Reasoning, vision, code, video', division: 'mother' },
  { step: 'AUTM intelligent agents', detail: 'Agentic automation on MOTHER', division: 'mother' },
  { step: 'IntuiSTUDIO applications', detail: 'Media, production, broadcast', division: 'intuistudio' },
  { step: 'MOTHER EXO physical AI', detail: 'One world model in a body', division: 'robotics' },
];

/** Industries the group serves. */
export const INDUSTRIES: string[] = [
  'AI developers & researchers',
  'Enterprise',
  'Government & public services',
  'Media & entertainment',
  'Financial services',
  'Engineering & manufacturing',
  'Energy & infrastructure',
  'Healthcare & life sciences',
  'Education',
  'Defence & national security',
];
