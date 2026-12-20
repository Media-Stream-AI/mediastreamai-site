#!/usr/bin/env node
/** Regenerate the P05 asset manifest from public/ and the retained brand source. */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const walk=d=>readdirSync(d).flatMap(f=>statSync(path.join(d,f)).isDirectory()?walk(path.join(d,f)):[path.join(d,f)]);
const entries=[...walk(path.join(root,'public')),...walk(path.join(root,'assets/source-images'))].map(f=>path.relative(root,f)).filter(f=>!f.endsWith('.DS_Store')).sort().map(f=>{
 const buf=readFileSync(path.join(root,f));
 const note=f.startsWith('public/images/msai-modular-p05-')?'Optimised MSAI Modular P05 candidate design artwork.':f==='public/og-p05.jpg'?'P05 GPU POD social preview.':f.startsWith('assets/')?'Original MSAI brand source.':undefined;
 return {path:f,bytes:buf.length,sha256:createHash('sha256').update(buf).digest('hex'),note};
});
writeFileSync(path.join(root,'ASSET_MANIFEST.json'),JSON.stringify({generated:new Date().toISOString().slice(0,10),count:entries.length,files:entries},null,2)+'\n');
console.log('ASSET_MANIFEST.json: '+entries.length+' files');
