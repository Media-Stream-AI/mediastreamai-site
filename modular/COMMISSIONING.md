# MSAI Modular — commissioning report

Date: 2026-12-18 · Registry `2026.12.18-r1` · Branch `claude/peaceful-darwin-j8bexl`

**Overall status: BUILT AND VERIFIED OFF-HOST. NOT DEPLOYED TO MSAI HOST.**
`modular.mediastreamai.com` resolves through Cloudflare and deliberately returns **503** until an origin on the GB10
node is verified. No claim here relies on evidence that was not observed.

## 1. Completed and verified

| Area | Evidence |
|---|---|
| Type-check | `tsc --noEmit`: clean |
| Lint | ESLint 9 (`eslint-config-next` 16.4.6, react-hooks): clean |
| Unit tests | Vitest: 3 files, 46 tests passed (registry, Gate C calculations, validation, rate limit, idempotent durable store, spam rejection, outbox retry state machine, PDF generation) |
| Assets | `verify-assets`: 26 files match `ASSET_MANIFEST.json` SHA-256; no third-party branding in names; supplied GLBs unmodified |
| Brand / confidentiality | Grep of shipped source for supplier names and site location: no matches. GLB string tables: no supplier names. Pricing PDF and supplier PDFs not in the repository |
| Production build | `next build`: 25 static pages and dynamic API routes |
| Container image | Multi-stage `node:22-alpine`. The build stage re-runs type-check, tests and asset verification. The runtime runs as uid 10001 with a read-only root filesystem, all capabilities dropped and `no-new-privileges`. Docker `HEALTHCHECK` reported `healthy`. Image size 344 MB |
| Smoke (standalone and container) | `scripts/smoke.mjs` passed against the running container. Checks: `/api/health` and `/api/ready` (JSONL store); five security headers; no cookies set; six datasheet PDFs; configurator PDF; 422 on invalid enquiry; outbox endpoint hidden (404); 404 page; 15 routes rendered in Chromium with no console errors and a WebGL canvas where expected |
| Enquiry path | Test submission stored durably with reference `MSM-20261218-66B8Q6`, delivery reported honestly as `stored` / `not-configured` (Sales API not configured) |
| Kubernetes manifests | `kustomize` render + `kubeconform` (strict): 5/5 resources valid |
| Deployment scripts | `bash -n` clean: `deploy.sh`, `rollback.sh`, `cf-tunnel-route.sh`, `find-tunnel-port.sh` |
| DNS | Proxied CNAME `modular` → tunnel `msai-gb10-pilot`. Tunnel config v19 adds only `modular.mediastreamai.com → http_status:503`, before the catch-all. No other rule or record changed |
| 3D | Visual checks: upright 4 MW system with flow paths (hero); explorer cut-away and X-ray interiors for SOFC, 2 MW and 4.8 MW Power PODs and GPU POD; campus configurator (40 MW → 10 systems) |
| www.mediastreamai.com | "Sovereign data centre, built in three phases" section replaced with a live MSAI Modular 4 MW visualisation. The Media Stream AI cube is replaced with MSAI Modular, with new artwork. Main site `next build` passes. Home page renders with no console errors; desktop and mobile framing checked |

## 2. Blocked (needs MSAI Host access or an owner decision)

| Item | Blocker | Action |
|---|---|---|
| Deploy to GB10 k3s | No session access to MSAI Host; no self-hosted runner registered | Run `find-tunnel-port.sh`, then follow `deploy/RUNBOOK.md` §1–3 |
| Origin port | Unverified; previously known ports not assumed | Output of `find-tunnel-port.sh` |
| Namespace and storage class | `msai-modular` and `local-path` unverified on the node | `kubectl get ns,storageclass` |
| Public routing | Requires a healthy origin first | `cf-tunnel-route.sh` (RUNBOOK §4) |
| Public smoke test | Requires routing | `BASE_URL=https://modular.mediastreamai.com node scripts/smoke.mjs` |
| Sales Platform forwarding | `sales.mediastreamai.com/api/leads` returns 401; contract and token unconfirmed | Enquiries stored durably meanwhile (RUNBOOK §7) |
| Image publish, Trivy, provenance | Run only on `main` in CI; not yet executed | Merge, then check the workflow run |

## 3. Outstanding items and recorded findings

### Approvals and configuration

- **Privacy notice:** the 24-month enquiry retention period is a proposed figure and needs approval.
- **Rate limiting:** the in-process enquiry limiter assumes one replica. A Cloudflare WAF rule is recommended but has not been applied.
- **Pinning:** Trivy and the Docker actions use version tags, not digests; checkout and setup-node are SHA-pinned.
- **Cloudflare analytics:** zone-level Web Analytics injection, if enabled, is blocked by the CSP. Disable it for the hostname.

### Specification registry, shown as "to confirm"

- The 2 MW Power POD is about 17.3 m long, against the 40 ft visual model.
- GPU PODs are 45 ft containers.
- GPU racks are customer-supplied.
- UPS output (400 V AC or 800 V DC) is pending.
- Per-UPS ratings for the 4.8 MW Power POD are not itemised.
- SOFC cold start takes 8 h.
- The 2 MW specification has a UPS model inconsistency.
- CHP efficiency of 85% or more is supplier-to-confirm.
- The 40% CO₂ figure is omitted until a calculation boundary is defined.

### Other

- **Images:** three images named in the brief were never supplied: "MSAI power infrastructure overview", "1000121857" and "pro-MY7ufLN0(1)".
- **Main site, pre-existing issues (not introduced here):**
  - `package-lock.json` is out of sync with `package.json` (`eslint-config-next` 14 vs 16).
  - `next lint` no longer exists in Next 16.
  - TypeScript 7 rejects `baseUrl`.
  - Four type errors in auth/Stripe routes.
- **Redundancy wording:** the two-UPS configuration is not described as full-load N+1 anywhere on the site.
