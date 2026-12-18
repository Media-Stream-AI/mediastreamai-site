#!/usr/bin/env bash
# deploy.sh — deploy msai-modular to the MSAI Host (GB10) k3s cluster.
# Runs ON the GB10 node (self-hosted runner or operator shell).
#
# Required env:
#   IMAGE          image reference pinned by digest, e.g. ghcr.io/media-stream-ai/msai-modular@sha256:...
#   ORIGIN_PORT    loopback port verified free with find-tunnel-port.sh
# Optional:
#   NAMESPACE      default msai-modular
#   KUBECTL        default "kubectl" (k3s: "k3s kubectl")
#   SMOKE=1        run scripts/smoke.mjs against the loopback origin after rollout (needs node + playwright)
#   HOST_PULL_SECRET  imagePullSecret for the MSAI HOST registry (e.g. msai-registry-pull), so MSAI HOST
#                  can later redeploy this Deployment by image swap. Use with NAMESPACE=tenant-<id>.
#
# If NAMESPACE already exists (e.g. an MSAI HOST tenant namespace) it is used as-is: the Namespace
# object is not applied, so its labels and quotas are never changed.
#
# On any failure after apply, the previous ReplicaSet is restored with `rollout undo`.
set -euo pipefail
: "${IMAGE:?IMAGE (pinned by digest) is required}"
: "${ORIGIN_PORT:?ORIGIN_PORT is required (run find-tunnel-port.sh)}"
NS="${NAMESPACE:-msai-modular}"
K="${KUBECTL:-kubectl}"
HERE="$(cd "$(dirname "$0")" && pwd)"
BASE="$HERE/../k8s"

[[ "$IMAGE" == *@sha256:* ]] || { echo "IMAGE must be pinned by digest" >&2; exit 2; }
[[ "$ORIGIN_PORT" =~ ^[0-9]+$ ]] && (( ORIGIN_PORT >= 1024 && ORIGIN_PORT <= 65535 )) || { echo "invalid ORIGIN_PORT" >&2; exit 2; }

# Refuse to take a port another process already listens on (unless it is our own pod).
command -v ss >/dev/null || { echo "ss (iproute2) is required for the port check" >&2; exit 2; }
if ss -Htln "sport = :$ORIGIN_PORT" | grep -q . ; then
  OWNER=$($K -n "$NS" get pods -l app.kubernetes.io/name=msai-modular -o name 2>/dev/null | head -1 || true)
  if [[ -z "$OWNER" ]]; then echo "port $ORIGIN_PORT is in use by another process — aborting" >&2; exit 3; fi
fi

WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
cp -r "$BASE" "$WORK/base"
cat > "$WORK/kustomization.yaml" <<YAML
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: $NS
resources: [base]
patches:
  - target: { kind: ConfigMap, name: msai-modular-config }
    patch: |-
      - op: replace
        path: /data/PORT
        value: "$ORIGIN_PORT"
  - target: { kind: Deployment, name: msai-modular }
    patch: |-
      - op: replace
        path: /spec/template/spec/containers/0/image
        value: "$IMAGE"
      - op: replace
        path: /spec/template/spec/containers/0/ports/0/containerPort
        value: $ORIGIN_PORT
YAML
if [[ -n "${HOST_PULL_SECRET:-}" ]]; then
  [[ "$HOST_PULL_SECRET" =~ ^[a-z0-9]([-a-z0-9]*[a-z0-9])?$ ]] || { echo "invalid HOST_PULL_SECRET" >&2; exit 2; }
  cat >> "$WORK/kustomization.yaml" <<YAML
  - target: { kind: Deployment, name: msai-modular }
    patch: |-
      - op: add
        path: /spec/template/spec/imagePullSecrets
        value: [{ name: "$HOST_PULL_SECRET" }]
YAML
fi
if $K get namespace "$NS" >/dev/null 2>&1; then
  echo "namespace $NS exists — using it as-is (Namespace object not applied)"
  sed -i '/^  - namespace.yaml$/d' "$WORK/base/kustomization.yaml"
elif [[ "$NS" != "msai-modular" ]]; then
  sed -i "s/^  name: msai-modular$/  name: $NS/" "$WORK/base/namespace.yaml"
fi

echo "== render"; $K kustomize "$WORK" > "$WORK/rendered.yaml"
grep -q REPLACED_BY_DEPLOY "$WORK/rendered.yaml" && { echo "unrendered placeholder remains" >&2; exit 4; }
echo "== diff (server-side)"; $K diff -f "$WORK/rendered.yaml" || true

$K get secret -n "$NS" msai-modular-secrets >/dev/null 2>&1 || echo "WARNING: secret msai-modular-secrets missing — outbox CronJob will fail; site still serves"

HAD_PREVIOUS=0; $K -n "$NS" get deploy msai-modular >/dev/null 2>&1 && HAD_PREVIOUS=1
echo "== apply"; $K apply -f "$WORK/rendered.yaml"

rollback() {
  echo "!! deployment failed: $1" >&2
  if [[ $HAD_PREVIOUS == 1 ]]; then
    echo "!! rolling back to previous ReplicaSet" >&2
    $K -n "$NS" rollout undo deploy/msai-modular || true
    $K -n "$NS" rollout status deploy/msai-modular --timeout=180s || true
  else
    echo "!! first deployment — scaling to 0" >&2
    $K -n "$NS" scale deploy/msai-modular --replicas=0 || true
  fi
  exit 1
}

$K -n "$NS" rollout status deploy/msai-modular --timeout=240s || rollback "rollout did not complete"

echo "== health"
for i in $(seq 1 30); do
  if curl -fsS -m 5 "http://127.0.0.1:$ORIGIN_PORT/api/health" -o "$WORK/health.json"; then break; fi
  sleep 2; [[ $i == 30 ]] && rollback "health endpoint not responding"
done
cat "$WORK/health.json"; echo
curl -fsS -m 5 "http://127.0.0.1:$ORIGIN_PORT/api/ready" || rollback "readiness failed"; echo
EXPECT_SHA="${GIT_SHA:-}"
if [[ -n "$EXPECT_SHA" ]] && ! grep -q "$EXPECT_SHA" "$WORK/health.json"; then rollback "served commit does not match $EXPECT_SHA"; fi
for path in / /explorer /configurator /products/gpu-pod /api/datasheets/system-4mw; do
  code=$(curl -s -o /dev/null -w '%{http_code}' -m 15 "http://127.0.0.1:$ORIGIN_PORT$path")
  [[ "$code" == 200 ]] || rollback "$path returned $code"
  echo "ok $path"
done
if [[ "${SMOKE:-0}" == 1 ]]; then
  BASE_URL="http://127.0.0.1:$ORIGIN_PORT" node "$HERE/../../scripts/smoke.mjs" || rollback "smoke test failed"
fi
echo "== deployed $IMAGE on 127.0.0.1:$ORIGIN_PORT"
echo "Next (once only): route the tunnel with deploy/scripts/cf-tunnel-route.sh"
