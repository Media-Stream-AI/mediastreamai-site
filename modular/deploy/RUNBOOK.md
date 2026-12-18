# MSAI Modular — operational runbook

Target: **MSAI Host**, GB10 node, k3s. Public route: Cloudflare Tunnel `msai-gb10-pilot` →
`modular.mediastreamai.com` → `http://127.0.0.1:<ORIGIN_PORT>` (hostNetwork pod bound to loopback, the same
pattern as the existing origins).

Nothing in this runbook changes host firewall rules, SSH, management access, other namespaces, other tunnel
rules or other DNS records.

## 0. Current state (2026-12-18)

| Item | State |
|---|---|
| DNS `modular.mediastreamai.com` | Proxied CNAME to the tunnel (created) |
| Tunnel ingress rule | `http_status:503` (site offline until the origin is verified) |
| Image | Builds and passes the container smoke test locally; not yet published from `main` |
| k3s workload | **Not deployed** |
| Sales Platform forwarding | Not configured (contract and token unconfirmed); enquiries are stored durably |

## 1. Pre-flight on the GB10 node (read-only)

```bash
bash modular/deploy/scripts/find-tunnel-port.sh
```

Record the printed `MODULAR_ORIGIN_PORT`. Then confirm, without changing anything:

```bash
kubectl get ns
kubectl get storageclass
kubectl get nodes -o wide
```

- Namespace `msai-modular` must not already belong to something else. If it does, set `NAMESPACE=` to a free name.
- `local-path` must exist (k3s default). Otherwise edit `deploy/k8s/pvc.yaml`.
- The GPU training workloads, MOTHER, Sentinel, Sales and Cloud namespaces are not touched by these manifests.

## 2. Secrets (once, out of band)

```bash
kubectl create namespace msai-modular
```

```bash
kubectl -n msai-modular create secret generic msai-modular-secrets \
  --from-literal=OUTBOX_TOKEN="$(openssl rand -hex 32)" \
  --from-literal=IP_HASH_SALT="$(openssl rand -hex 16)"
```

Add `SALES_API_URL` and `SALES_API_TOKEN` only after the Sales Platform lead contract is confirmed (field mapping:
`lib/server/sales.ts`, `toSalesLead`). Add `DATABASE_URL` to use PostgreSQL instead of the JSONL volume. The token
is never sent to the browser.

If the image package on GHCR is private, add an image pull secret and reference it in `deployment.yaml`.

## 3. Deploy

### Option A: GitHub Actions (recommended)

1. Register a self-hosted runner on the GB10 node with labels `self-hosted, linux, msai-gb10`. It needs `kubectl`
   (or `KUBECTL="k3s kubectl"`), `curl`, `ss` and `jq`.
2. Create the GitHub environment `modular-production` with required reviewers.
3. Repository variables: `MODULAR_DEPLOY_ENABLED=true`, `MODULAR_ORIGIN_PORT=<port from step 1>`.
4. Optional automatic routing: `MODULAR_ROUTE_TUNNEL=true`, variable `CF_ACCOUNT_ID`, secret `CF_TUNNEL_API_TOKEN`
   (scope: Account › Cloudflare Tunnel › Edit only).
5. Merge to `main`. The workflow builds, scans (Trivy, fails on CRITICAL), attests and pushes the image, then deploys
   it by digest, checks health, readiness and commit SHA, and rolls back if any check fails.

### Option B: operator shell on the GB10 node

```bash
IMAGE=ghcr.io/media-stream-ai/msai-modular@sha256:<digest> ORIGIN_PORT=<port> \
  bash modular/deploy/scripts/deploy.sh
```

`deploy.sh` refuses a tag without a digest, refuses a port held by another process, shows a `kubectl diff`, applies,
waits for rollout, checks `/api/health`, `/api/ready` and the commit, and undoes the rollout on failure (or scales to
zero on a first deploy).

## 4. Route the public hostname

Only after the origin is healthy on loopback:

```bash
curl -fsS http://127.0.0.1:<port>/api/health
```

```bash
CF_API_TOKEN=... CF_ACCOUNT_ID=5f12aa315f9dd0f31c1aa4bdde7c78c9 \
  bash modular/deploy/scripts/cf-tunnel-route.sh http://127.0.0.1:<port>
```

The script edits only the `modular.mediastreamai.com` rule, writes a backup of the previous configuration and verifies
that every other rule is unchanged. Then verify publicly:

```bash
curl -fsS https://modular.mediastreamai.com/api/health
```

```bash
BASE_URL=https://modular.mediastreamai.com node modular/scripts/smoke.mjs
```

## 5. Recommended Cloudflare settings (not applied; need approval)

- WAF rate-limiting rule on `POST /api/enquiries` (e.g. 10 per minute per IP). The in-process limiter assumes one replica.
- Disable Web Analytics automatic injection for this hostname if enabled on the zone. The CSP blocks the beacon in any case.

## 6. Monitoring

| Check | Command |
|---|---|
| Liveness | `GET /api/health` → `{"status":"ok", "commit": ...}` |
| Readiness (store reachable) | `GET /api/ready` → `{"status":"ready"}` |
| Pod | `kubectl -n msai-modular get pods,events` |
| Logs | `kubectl -n msai-modular logs deploy/msai-modular` |
| Outbox | `kubectl -n msai-modular get cronjob,jobs` (runs every 5 minutes) |

Enquiry delivery states: `pending`, `forwarded`, `failed` (retried with backoff 1 min → 24 h, 9 attempts), and
`not-configured`. With the JSONL store, records are in `/data/enquiries.jsonl` on the PVC. Back up the PVC (or use
PostgreSQL) before any node rebuild.

## 7. Enabling Sales Platform forwarding later

1. Confirm the lead API contract with the Sales Platform owner and update `toSalesLead` if needed (add a test).
2. Add `SALES_API_URL` and `SALES_API_TOKEN` to the secret, then restart the deployment:

```bash
kubectl -n msai-modular rollout restart deploy/msai-modular
```

3. Enquiries already stored as `not-configured` are not picked up by the outbox (it only drains `pending`). They
   need a reviewed, manual re-queue to `pending`; no tool for that exists yet. Until then, export them to Sales by hand.

## 8. MSAI HOST admin (cloud.mediastreamai.com/host/admin)

Both sites are managed by MSAI HOST as applications in the MSAI tenant. `/host/admin` then lists them with
**Redeploy** (build latest `main` through the isolated HOST worker) and **Rollback** (to any healthy release). Every
action is audited.

| HOST app | Repository | Build | Port | Domains |
|---|---|---|---|---|
| `msai-corporate` | `Media-Stream-AI/mediastreamai-site` | `Dockerfile`, context `.` | 3000 | `mediastreamai.com`, `www.mediastreamai.com` |
| `msai-modular` | `Media-Stream-AI/mediastreamai-site` | `modular/Dockerfile`, context `modular` | 3100 | `modular.mediastreamai.com` |

Both serve `GET /health`, which the HOST worker uses for its readiness and liveness probes.

1. **Commission Modular once in the tenant namespace.** HOST then adopts the Deployment and only swaps its image,
   keeping the `/data` volume, the secret and the loopback tunnel origin. The existing namespace is used as-is.

```bash
NAMESPACE=tenant-<MSAI tenant id> HOST_PULL_SECRET=msai-registry-pull \
IMAGE=ghcr.io/media-stream-ai/msai-modular@sha256:<digest> ORIGIN_PORT=<port> \
  bash modular/deploy/scripts/deploy.sh
```

   Create `msai-modular-secrets` in that namespace first (§2). If the tenant namespace's Pod Security level rejects
   `hostNetwork`, the apply fails and nothing changes. In that case route through the HOST ingress instead.

2. **Register both apps and their domains.** Run this on the GB10 node from a `msai-cloud-portal-new` checkout. It
   needs a token with `workload:read` and `workload:write`; keep the token out of shell history.

```bash
python3 deploy/migration/register-msai-estate-via-host.py
```

```bash
read -rs MSAI_HOST_TOKEN && export MSAI_HOST_TOKEN
python3 deploy/migration/register-msai-estate-via-host.py --register
```

   The first run is a read-only plan. `--register` creates any missing apps, then prints a
   `_msai-host.<hostname>` TXT record for each domain. Publish those records in Cloudflare, then select
   **Verify domain** in HOST. Verifying a domain changes no routing: public traffic stays on the Cloudflare Tunnel.

3. **Redeploy.** Use `/host/admin` → **Redeploy**, or the command below. The HOST worker must report ready
   (BuildKit, registry, kubectl).

```bash
python3 deploy/migration/register-msai-estate-via-host.py --deploy msai-modular
```

4. **Automatic redeploy on push** (optional): enable the HOST GitHub webhook for each app (HOST → Apps →
   GitHub). A push to `main` then queues a build of the pushed commit. The two apps share one repository, so a push
   rebuilds both.

## 9. Live deployment: Docker on the GB10 node (current production)

The GB10 node (`zgx-4a5b`, aarch64) has Docker but no Kubernetes, so production runs as a single
hardened container rather than the k8s manifests above:

| Item | Value |
|---|---|
| Container | `msai-modular` (read-only rootfs, `--cap-drop ALL`, `no-new-privileges`, uid 10001) |
| Origin | `127.0.0.1:18181` → container port 3100 (loopback only) |
| Data | Docker volume `msai-modular-data` mounted at `/data` (enquiry store + outbox) |
| Secrets | `/etc/msai-modular/env` (root, mode 600): `OUTBOX_TOKEN`, `IP_HASH_SALT` |
| Tunnel | `msai-gb10-pilot` ingress `modular.mediastreamai.com` → `http://127.0.0.1:18181` |
| Cloudflare | Configuration rule `disable_rum` for `modular.mediastreamai.com` only (no analytics beacon) |
| State | `/var/lib/msai-modular/{current,previous}-image` |

The CI image is amd64-only, so the image is built on the node.

**Redeploy** (fetches `main`, builds, starts a candidate on `127.0.0.1:18199`, checks health,
commit, readiness, key routes, HTML revalidation and gzip, then swaps; it restores the previous
container automatically if the live checks fail):

```bash
sudo bash ~/mediastreamai-site/modular/deploy/scripts/docker-redeploy.sh
```

**Rollback**: `sudo bash ~/mediastreamai-site/modular/deploy/scripts/docker-redeploy.sh --rollback`

**Caching**: HTML is `max-age=0, must-revalidate` (always fresh after a redeploy). `/_next/static` is
content-hashed and immutable. Models and images are cached for 7 days and served gzip-compressed.
No Cloudflare purge is needed for a normal redeploy.
