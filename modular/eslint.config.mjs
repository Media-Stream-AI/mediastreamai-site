import next from 'eslint-config-next';

const config = [
  ...next,
  { ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts', 'data/**'] },
  {
    rules: {
      // Plain <img> is deliberate: images are pre-sized WebP derivatives and next/image optimisation is disabled for the standalone server.
      '@next/next/no-img-element': 'off',
    },
  },
];

export default config;
