#!/usr/bin/env node
// Synchronise the corporate site's retained shared code. Public P05 Modular assets
// have their own versioned paths and are not copied over the corporate viewer's
// earlier model assets; those belong to the corporate site until it is upgraded.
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
  ['modular/lib/three/models.ts', 'lib/modular/three/models.ts'],
  ['modular/lib/three/interiors.ts', 'lib/modular/three/interiors.ts'],
  ['modular/lib/three/product.ts', 'lib/modular/three/product.ts'],
  ['modular/lib/three/system.ts', 'lib/modular/three/system.ts'],
  ['modular/lib/three/stage.ts', 'lib/modular/three/stage.ts'],
  ['modular/lib/spec/registry.ts', 'lib/modular/spec/registry.ts'],
  ['modular/lib/calc/engineering.ts', 'lib/modular/calc/engineering.ts'],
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
