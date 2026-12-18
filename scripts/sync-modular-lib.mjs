#!/usr/bin/env node
// Copies the MSAI Modular 3D, specification and calculation modules from
// modular/ (the single source of truth) into lib/modular/ and the GLBs and fallback
// image into public/modular/, so the www home page can render the same system the
// modular site does without a second, drifting implementation.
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
  ['modular/public/models/sofc.glb', 'public/modular/models/sofc.glb'],
  ['modular/public/models/pod.glb', 'public/modular/models/pod.glb'],
  ['modular/public/models/gpu.glb', 'public/modular/models/gpu.glb'],
  ['modular/public/images/msai-modular-4mw-system-960.webp', 'public/modular/msai-modular-4mw-system-960.webp'],
  ['modular/public/images/msai-modular-4mw-system-1600.webp', 'public/modular/msai-modular-4mw-system-1600.webp'],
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
