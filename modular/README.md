# MSAI Modular — modular.mediastreamai.com

Production site for MSAI Modular: modular AI data centre infrastructure (SOFC generation, IT Power PODs and
liquid-cooled GPU PODs, Cooling PODs and A/B Power PODs in P11 2 MW and 4 MW IT systems, with optional SOFC generation).

Hosted on **MSAI Host** (GB10 node, k3s) behind the existing Cloudflare Tunnel. Not hosted on any third-party web
platform.

| | |
|---|---|
| Framework | Next.js 16 (App Router, standalone output), React 18, TypeScript strict |
| 3D | three.js 0.187, P11 digital twin explorer (`public/models/p11-twin.glb`, colour follows system) |
| Data | Current public `lib/spec/p11.ts`: design basis, capacity calculations, Table 2 configuration and approved external prices only |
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

- All current design figures originate in `lib/spec/p11.ts`; P11 is design development, formal fabrication release held. Never describe design values as measured, certified or fabrication approved. Only approved external selling prices may appear; never cost, margin or supplier data.
- MSAI Modular is the only brand. No supplier names, no site locations, no procurement costs or margins. CI greps
  shipped source for forbidden terms.
- No carbon, CHP or comparison claims without a defined calculation boundary. No "zero-carbon".
- Commercial delivery programme remains subject to contract, manufacturing release and confirmed supply.
- No analytics, no tracking cookies, no third-party scripts or fonts (fonts are self-hosted in `app/fonts/`).

## Assets

`ASSET_MANIFEST.json` lists every shipped model and image with SHA-256. `npm run verify:assets` fails on a checksum
mismatch, an unlisted file or third-party branding in file names. Regenerate with
`node scripts/build-asset-manifest.mjs` after an intentional change.

## Shared with www.mediastreamai.com

The corporate site retains its existing source modules and assets; the updated Modular site uses a separate P11 registry, images, and viewer. The legacy shared modules are retained only for corporate compatibility and are not loaded by the public P11 Modular pages. The sync script continues to verify shared source modules without overwriting independent corporate assets.

## Operations

- [deploy/RUNBOOK.md](deploy/RUNBOOK.md): first deployment, secrets, routing, monitoring
- [deploy/ROLLBACK.md](deploy/ROLLBACK.md): rollback and taking the site offline
- [COMMISSIONING.md](COMMISSIONING.md): commissioning evidence and outstanding items
