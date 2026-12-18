#!/usr/bin/env node
/** Regenerate ASSET_MANIFEST.json from public/ and assets/source-images/. */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(path.join(d, f)).isDirectory() ? walk(path.join(d, f)) : [path.join(d, f)]));
const NOTES = {
  'public/models/gpu.glb': 'Supplied GLB, unmodified. Two-tier GPU Compute POD exterior.',
  'public/models/pod.glb': 'Supplied GLB, unmodified. IT Power POD exterior (40 ft shell).',
  'public/models/sofc.glb': 'Supplied GLB, unmodified. 2 MW SOFC Array (4 × 500 kW).',
  'public/images/msai-modular-2mw-system-960.webp': 'Derived from supplied 2 MW system image; third-party label removed.',
  'public/images/msai-modular-2mw-system-1536.webp': 'Derived from supplied 2 MW system image; third-party label removed.',
};
const files = [...walk(path.join(root, 'public')), ...walk(path.join(root, 'assets/source-images'))]
  .map((f) => path.relative(root, f))
  .filter((f) => !f.endsWith('.DS_Store'))
  .sort();
const entries = files.map((f) => {
  const buf = readFileSync(path.join(root, f));
  return { path: f, bytes: buf.length, sha256: createHash('sha256').update(buf).digest('hex'), note: NOTES[f] ?? (f.startsWith('assets/') ? 'Original supplied image (source of record).' : undefined) };
});
writeFileSync(path.join(root, 'ASSET_MANIFEST.json'), JSON.stringify({ generated: new Date().toISOString().slice(0, 10), count: entries.length, files: entries }, null, 2) + '\n');
console.log(`ASSET_MANIFEST.json: ${entries.length} files`);
