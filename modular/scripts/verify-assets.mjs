#!/usr/bin/env node
/** Verify every manifest entry exists with the recorded checksum, and no unlisted public asset exists. */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const manifest = JSON.parse(readFileSync(path.join(root, 'ASSET_MANIFEST.json'), 'utf8'));
let bad = 0;
for (const e of manifest.files) {
  const p = path.join(root, e.path);
  if (!existsSync(p)) {
    console.error(`missing  ${e.path}`);
    bad++;
    continue;
  }
  const h = createHash('sha256').update(readFileSync(p)).digest('hex');
  if (h !== e.sha256) {
    console.error(`checksum ${e.path}`);
    bad++;
  }
}
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(path.join(d, f)).isDirectory() ? walk(path.join(d, f)) : [path.join(d, f)]));
const listed = new Set(manifest.files.map((e) => e.path));
for (const f of walk(path.join(root, 'public')).map((f) => path.relative(root, f))) {
  if (!listed.has(f)) {
    console.error(`unlisted ${f}`);
    bad++;
  }
}
// Forbidden third-party brand names must not appear in shipped text assets.
const FORBIDDEN = /nordic\s?epod|eaton|samsung|schneider|daikin|shenglin|wuxi daze/i;
for (const f of walk(path.join(root, 'public')).filter((f) => /\.(svg|json|txt|html)$/.test(f))) {
  if (FORBIDDEN.test(readFileSync(f, 'utf8'))) {
    console.error(`brand    ${path.relative(root, f)}`);
    bad++;
  }
}
if (bad) {
  console.error(`${bad} asset problem(s)`);
  process.exit(1);
}
console.log(`assets verified: ${manifest.files.length} files`);
