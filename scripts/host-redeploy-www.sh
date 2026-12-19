#!/usr/bin/env bash
# host-redeploy-www.sh: deploy main of Media-Stream-AI/mediastreamai-site (www.mediastreamai.com)
# to MSAI Host (k3s in the msai-host-01 VM, deployment tenant-2/mediastreamai-site).
# Run ON the GB10 node as the operator account (needs sudo docker and the pinned SSH to the VM):
#
#   bash scripts/host-redeploy-www.sh              # deploy current main
#   bash scripts/host-redeploy-www.sh --rollback   # restore the image recorded before the last deploy
#
# Same pattern as msai-cloud-portal deploy/host/gb10-auto-deploy.sh: build ARM64 on GB10, import into
# k3s containerd, set image, wait for rollout, verify via the public origin path, roll back on failure.
# Touches only deployment tenant-2/mediastreamai-site. Never firewall, SSH, tunnels or training.
set -Eeuo pipefail
NS=tenant-2
APP=mediastreamai-site
VM="${MSAI_HOST_SSH:-msaiadmin@192.168.122.63}"
REPO=https://github.com/Media-Stream-AI/mediastreamai-site
REGISTRY=registry.msai-host-registry.svc.cluster.local:5000
ORIGIN="${WWW_ORIGIN:-http://127.0.0.1:18186}"   # GB10 forward to the service (msai-host-app-forward)
STATE="$HOME/.local/state/msai-www"
mkdir -p "$STATE"

k() { ssh -o BatchMode=yes "$VM" "sudo -n k3s kubectl -n $NS $*"; }
die() { echo "!! $*" >&2; exit 1; }

verify() { # expected marker: wait for /health and (for a new build) the Modular section on /
  local want_modular=$1
  for _ in $(seq 1 30); do
    if curl -fsS -m 5 "$ORIGIN/health" >/dev/null 2>&1; then
      [[ "$want_modular" == 0 ]] && return 0
      curl -fsS -m 15 "$ORIGIN/" | grep -q 'modular.mediastreamai.com' && return 0
    fi
    sleep 3
  done
  return 1
}

CTR=$(k get deploy "$APP" -o "jsonpath='{.spec.template.spec.containers[0].name}'")
CUR=$(k get deploy "$APP" -o "jsonpath='{.spec.template.spec.containers[0].image}'")
[[ -n "$CTR" && -n "$CUR" ]] || die "cannot read deployment $NS/$APP"
echo "current: $CUR"

if [[ "${1:-}" == "--rollback" ]]; then
  PREV=$(cat "$STATE/previous-image" 2>/dev/null) || die "no previous image recorded"
  k set image "deploy/$APP" "$CTR=$PREV"
  k rollout status "deploy/$APP" --timeout=300s
  verify 0 || die "rolled back to $PREV but /health is not answering"
  echo "== rolled back to $PREV"; exit 0
fi

MEM_KB=$(awk '/MemAvailable:/ {print $2}' /proc/meminfo)
[[ "$MEM_KB" -ge 8388608 ]] || die "less than 8 GB free on GB10; not building alongside current workloads"

SHA=$(git ls-remote "$REPO" refs/heads/main | cut -f1)
[[ "$SHA" =~ ^[0-9a-f]{40}$ ]] || die "cannot resolve main"
IMG="$REGISTRY/$NS/$APP:${SHA:0:12}"
[[ "$CUR" == "$IMG" ]] && { echo "already running ${SHA:0:12}"; exit 0; }

TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
git clone -q --depth 1 --branch main "$REPO" "$TMP/src"
[[ "$(git -C "$TMP/src" rev-parse HEAD)" == "$SHA" ]] || die "main moved during clone; re-run"

echo "== build $IMG (low priority)"
sudo nice -n 15 ionice -c 3 docker build --platform linux/arm64 -t "$IMG" "$TMP/src"
echo "== import into MSAI Host"
sudo docker save "$IMG" | ssh -o BatchMode=yes "$VM" 'sudo -n k3s ctr -n k8s.io images import -'

echo "$CUR" > "$STATE/previous-image"
echo "== roll out"
if ! { k set image "deploy/$APP" "$CTR=$IMG" && k rollout status "deploy/$APP" --timeout=300s && verify 1; }; then
  echo "!! verification failed; restoring $CUR" >&2
  k set image "deploy/$APP" "$CTR=$CUR" || true
  k rollout status "deploy/$APP" --timeout=300s || true
  die "deploy of ${SHA:0:12} failed; previous image restored"
fi
echo "$IMG" > "$STATE/current-image"
echo "== live: $APP ${SHA:0:12} (Modular section and /health verified)"
