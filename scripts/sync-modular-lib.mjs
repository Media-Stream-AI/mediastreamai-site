#!/usr/bin/env node
// Synchronise the corporate site's P05 specification, visual geometry and stage.
// Also copy current P05 system visualisations used by the homepage.
//
//   node scripts/sync-modular-lib.mjs          write the copies
//   node scripts/sync-modular-lib.mjs --check  exit 1 if any copy has drifted
//
// Copies are byte-identical: edit modular/, never lib/modular/.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILES = [
  ['modular/lib/three/stage.ts', 'lib/modular/three/stage.ts'],
  ['modular/lib/spec/p05.ts', 'lib/modular/spec/p05.ts'],
  ['modular/lib/spec/p05-visual-geometry.ts', 'lib/modular/spec/p05-visual-geometry.ts'],
  ...[2, 4].flatMap(mw => [960, 1536].map(width => {
    const name = `msai-modular-p05-${mw}mw-it-system-${width}.webp`;
    return [`modular/public/images/${name}`, `public/modular/${name}`];
  })),
];

const check = process.argv.includes('--check');
const drift = [];
for (const [from, to] of FILES) {
  const src = readFileSync(join(root, from));
  const dest = join(root, to);
  if (check) {
    if (!existsSync(dest) || !readFileSync(dest).equals(src)) drift.push(to);
    continue;
  }
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, src);
  console.log(`synced ${to}`);
}
if (check) {
  if (drift.length) {
    console.error(`lib/modular is out of date with modular/: ${drift.join(', ')}\nRun: node scripts/sync-modular-lib.mjs`);
    process.exit(1);
  }
  console.log(`lib/modular in sync (${FILES.length} files)`);
}
