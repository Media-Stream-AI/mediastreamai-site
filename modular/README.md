# MSAI Modular — modular.mediastreamai.com

Production site for MSAI Modular: modular AI data centre infrastructure (SOFC generation, IT Power PODs and
liquid-cooled GPU PODs in 2 MW and 4 MW reference systems).

Hosted on **MSAI Host** (GB10 node, k3s) behind the existing Cloudflare Tunnel. Not hosted on any third-party web
platform.

| | |
|---|---|
| Framework | Next.js 16 (App Router, standalone output), React 18, TypeScript strict |
| 3D | three.js 0.187, used directly (`lib/three/`) |
| Data | Central specification registry `lib/spec/registry.ts`; calculations `lib/calc/engineering.ts` |
| Enquiries | `POST /api/enquiries` → durable store (PostgreSQL or append-only JSONL) → Sales Platform outbox with retry |
| Documents | Datasheet and configuration PDFs generated server-side (`pdf-lib`) |
| Image | `ghcr.io/media-stream-ai/msai-modular`, non-root, read-only root filesystem |

## Develop

```bash
cd modular
npm ci
npm run dev            # http://localhost:3000
```

```bash
npm run lint && npm run type-check && npm test && npm run verify:assets && npm run build
```

Smoke test against any running origin (API, security headers, PDFs, 15 routes in Chromium):

```bash
BASE_URL=http://127.0.0.1:3100 node scripts/smoke.mjs
```

## Rules for content

- Every figure comes from `lib/spec/registry.ts`, labelled with its basis (nameplate, design, target, calculated,
  indicative, commercial) and status, with a source id. Do not type figures into pages.
- MSAI Modular is the only brand. No supplier names, no site locations, no procurement costs or margins. CI greps
  shipped source for forbidden terms.
- No carbon, CHP or comparison claims without a defined calculation boundary. No "zero-carbon".
- Delivery wording: "Initial delivery 120 days from order date. Additional 8 MW every 30 days + Delivery."
- No analytics, no tracking cookies, no third-party scripts or fonts (fonts are self-hosted in `app/fonts/`).

## Assets

`ASSET_MANIFEST.json` lists every shipped model and image with SHA-256. `npm run verify:assets` fails on a checksum
mismatch, an unlisted file or third-party branding in file names. Regenerate with
`node scripts/build-asset-manifest.mjs` after an intentional change.

## Shared with www.mediastreamai.com

The www home page renders the same 4 MW system from a byte-identical copy of `lib/three/{models,interiors,product,system,stage}.ts`,
`lib/spec/registry.ts`, `lib/calc/engineering.ts` and the GLBs. After editing any of them:

```bash
node scripts/sync-modular-lib.mjs     # from the repository root
```

CI fails if the copy drifts.

## Operations

- [deploy/RUNBOOK.md](deploy/RUNBOOK.md): first deployment, secrets, routing, monitoring
- [deploy/ROLLBACK.md](deploy/ROLLBACK.md): rollback and taking the site offline
- [COMMISSIONING.md](COMMISSIONING.md): commissioning evidence and outstanding items
