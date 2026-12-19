# MSAI Modular — rollback

Every procedure here affects only the `msai-modular` namespace and the `modular.mediastreamai.com` tunnel rule.

## 1. Automatic

`deploy.sh` (and the CI `deploy` job) roll back on their own when rollout, health, readiness or the commit check
fails: `kubectl rollout undo` to the previous ReplicaSet, or scale to zero on a first deployment. CI runs
`rollback.sh` if public checks fail after a successful deploy step.

## 2. Previous revision (manual, on the GB10 node)

```bash
bash modular/deploy/scripts/rollback.sh
```

A specific revision:

```bash
kubectl -n msai-modular rollout history deploy/msai-modular
```

```bash
bash modular/deploy/scripts/rollback.sh <revision>
```

The script waits for rollout and prints `/api/health` from the loopback origin. Confirm the `commit` field is the
one you expect.

## 3. Redeploy a known-good image

Images are immutable and deployed by digest. On the GB10 Docker deployment (RUNBOOK section 9) use
`docker-redeploy.sh --rollback`. For the k8s path, find the digest of the last good image on GHCR, then:

```bash
IMAGE=ghcr.io/media-stream-ai/msai-modular@sha256:<good-digest> ORIGIN_PORT=<port> \
  bash modular/deploy/scripts/deploy.sh
```

## 4. Take the site offline (public 503, origin untouched)

```bash
CF_API_TOKEN=... CF_ACCOUNT_ID=5f12aa315f9dd0f31c1aa4bdde7c78c9 \
  bash modular/deploy/scripts/cf-tunnel-route.sh http_status:503
```

## 5. Stop the workload

```bash
kubectl -n msai-modular scale deploy/msai-modular --replicas=0
```

```bash
kubectl -n msai-modular patch cronjob msai-modular-outbox -p '{"spec":{"suspend":true}}'
```

Do not delete the PVC: it holds stored enquiries when the JSONL store is in use.

## 6. Disable deployments from CI

Set repository variable `MODULAR_DEPLOY_ENABLED` to `false` (or delete it). The deploy job then never runs.
