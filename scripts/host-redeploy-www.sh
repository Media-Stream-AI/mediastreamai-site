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
LOCK="$STATE/deploy.lock"
PIDFILE="$STATE/deploy.pid"

k() { ssh -o BatchMode=yes "$VM" "sudo -n k3s kubectl -n $NS $*"; }
die() { echo "!! $*" >&2; exit 1; }

# --cancel: stop an in-progress deploy (e.g. a backlog of per-commit triggers).
if [[ "${1:-}" == "--cancel" ]]; then
  if [[ -f "$PIDFILE" ]] && kill -0 "$(cat "$PIDFILE" 2>/dev/null)" 2>/dev/null; then
    P=$(cat "$PIDFILE"); G=$(ps -o pgid= -p "$P" 2>/dev/null | tr -d ' ')
    echo "== cancelling in-progress deploy (pid $P)"
    [[ -n "$G" ]] && kill -TERM "-$G" 2>/dev/null || kill -TERM "$P" 2>/dev/null || true
    exit 0
  fi
  echo "no deploy in progress"; exit 0
fi

# Single-flight: only one deploy runs at a time, and it always builds the CURRENT
# main HEAD below (the latest commit), so a backlog of per-commit triggers
# collapses to one deploy of the latest rather than one build per commit.
exec 9>"$LOCK"
if ! flock -n 9; then
  echo "== a deploy is already running; it builds the latest main, so this trigger is redundant. Skipping."
  exit 0
fi
echo $$ > "$PIDFILE"
trap 'rm -f "$PIDFILE"' EXIT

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
  echo "!! verification failed; capturing diagnostics before rollback" >&2
  # Why did the new pods not go ready? (progress-deadline / CrashLoop / OOM / probe / pull)
  k describe "deploy/$APP" 2>&1 | sed -n '/Conditions:/,/Events:/p' | tail -20 || true
  k get pods 2>&1 | grep "$APP" || true
  BADPOD=$(k get pods --sort-by=.metadata.creationTimestamp -o "jsonpath='{.items[-1:].metadata.name}'" | tr -d "'")
  if [[ -n "$BADPOD" ]]; then
    echo "-- describe pod $BADPOD (events + last state):" >&2
    k describe "pod/$BADPOD" 2>&1 | sed -n '/Containers:/,$p' | grep -iE "state:|reason:|exit code|restart|oomkilled|readiness|liveness|back-off|failed|memory|limits:|requests:" | head -30 || true
    echo "-- current logs:" >&2;  k logs "$BADPOD" --tail=60 2>&1 || true
    echo "-- previous logs (if it restarted):" >&2; k logs "$BADPOD" --previous --tail=60 2>&1 || true
  fi
  echo "!! restoring $CUR" >&2
  k set image "deploy/$APP" "$CTR=$CUR" || true
  k rollout status "deploy/$APP" --timeout=300s || true
  die "deploy of ${SHA:0:12} failed; previous image restored (see diagnostics above)"
fi
echo "$IMG" > "$STATE/current-image"
echo "== live: $APP ${SHA:0:12} (Modular section and /health verified)"
