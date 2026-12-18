#!/usr/bin/env bash
# docker-redeploy.sh — build and roll out MSAI Modular on the GB10 node with Docker (no Kubernetes).
# Run ON the node from a checkout of Media-Stream-AI/mediastreamai-site:
#
#   sudo bash modular/deploy/scripts/docker-redeploy.sh            # build + deploy origin/main
#   sudo bash modular/deploy/scripts/docker-redeploy.sh <commit>   # build + deploy a specific commit
#   sudo bash modular/deploy/scripts/docker-redeploy.sh --rollback # restart the previous image
#
# Sequence: fetch → build (type-check, tests, asset verification run inside the build) → start a
# candidate on a spare loopback port → health/readiness/commit/route checks → swap onto ORIGIN_PORT →
# verify again → on any failure, restore the previous container. The data volume and env file are reused.
# Touches only containers named msai-modular*; never firewall, SSH, tunnels or other containers.
set -euo pipefail
ORIGIN_PORT="${ORIGIN_PORT:-18181}"
CANDIDATE_PORT="${CANDIDATE_PORT:-18199}"
NAME="${NAME:-msai-modular}"
VOLUME="${VOLUME:-msai-modular-data}"
ENV_FILE="${ENV_FILE:-/etc/msai-modular/env}"
REPO="$(cd "$(dirname "$0")/../../.." && pwd)"
STATE_DIR="${STATE_DIR:-/var/lib/msai-modular}"

die() { echo "!! $*" >&2; exit 1; }
[[ $EUID -eq 0 ]] || die "run with sudo"
command -v docker >/dev/null || die "docker required"
command -v curl >/dev/null || die "curl required"
[[ -f "$ENV_FILE" ]] || die "env file $ENV_FILE missing"
mkdir -p "$STATE_DIR"

run_container() { # name port image
  docker run -d --name "$1" --restart unless-stopped \
    --read-only --tmpfs /tmp --tmpfs /app/.next/cache \
    --cap-drop ALL --security-opt no-new-privileges \
    -v "$VOLUME:/data" --env-file "$ENV_FILE" \
    -p "127.0.0.1:$2:3100" "$3" >/dev/null
}

check() { # port expected_commit
  local port=$1 sha=$2 body
  for _ in $(seq 1 30); do body=$(curl -fsS -m 5 "http://127.0.0.1:$port/api/health" 2>/dev/null) && break; sleep 2; done
  [[ -n "${body:-}" ]] || { echo "health not responding on $port"; return 1; }
  [[ -z "$sha" || "$body" == *"\"commit\":\"$sha\""* ]] || { echo "unexpected commit: $body"; return 1; }
  curl -fsS -m 5 "http://127.0.0.1:$port/api/ready" >/dev/null || { echo "readiness failed"; return 1; }
  for path in / /explorer /configurator /products/gpu-pod /health /api/datasheets/system-4mw; do
    code=$(curl -s -o /dev/null -w '%{http_code}' -m 20 "http://127.0.0.1:$port$path")
    [[ "$code" == 200 ]] || { echo "$path returned $code"; return 1; }
  done
  # Release checks (skipped for --rollback, whose older image may predate them): HTML must revalidate
  # on every visit and be served compressed; the 3D models must be compressed too.
  [[ -z "$sha" ]] && return 0
  cc=$(curl -sI -m 10 "http://127.0.0.1:$port/" | tr -d '\r' | grep -i '^cache-control:' || true)
  [[ "$cc" == *must-revalidate* ]] || { echo "HTML Cache-Control should revalidate: $cc"; return 1; }
  for path in / /models/gpu.glb; do
    enc=$(curl -s -D - -o /dev/null -m 20 -H 'Accept-Encoding: gzip' "http://127.0.0.1:$port$path" | tr -d '\r' | grep -i '^content-encoding:' || true)
    [[ "$enc" == *gzip* ]] || { echo "$path not compressed"; return 1; }
  done
}

current_image() { docker inspect -f '{{.Config.Image}}' "$NAME" 2>/dev/null || true; }

if [[ "${1:-}" == "--rollback" ]]; then
  PREV=$(cat "$STATE_DIR/previous-image" 2>/dev/null || true)
  [[ -n "$PREV" ]] || die "no previous image recorded"
  CUR=$(current_image)
  echo "== rolling back $CUR -> $PREV"
  docker rm -f "$NAME" >/dev/null 2>&1 || true
  run_container "$NAME" "$ORIGIN_PORT" "$PREV"
  check "$ORIGIN_PORT" "" || die "rollback image unhealthy — investigate: docker logs $NAME"
  [[ -n "$CUR" ]] && echo "$CUR" > "$STATE_DIR/previous-image"
  echo "== rolled back to $PREV"; exit 0
fi

# Refuse a candidate port someone else holds.
if (exec 3<>"/dev/tcp/127.0.0.1/$CANDIDATE_PORT") 2>/dev/null; then die "candidate port $CANDIDATE_PORT is in use"; fi

echo "== source"
git -C "$REPO" fetch --depth 1 origin "${1:-main}"
git -C "$REPO" checkout -q --detach FETCH_HEAD
SHA=$(git -C "$REPO" rev-parse HEAD); SHORT=${SHA:0:7}
IMAGE="msai-modular:$SHORT"
echo "deploying $SHA"

echo "== build $IMAGE"
docker build --build-arg GIT_SHA="$SHA" -t "$IMAGE" "$REPO/modular"

echo "== candidate on 127.0.0.1:$CANDIDATE_PORT"
docker rm -f "$NAME-candidate" >/dev/null 2>&1 || true
run_container "$NAME-candidate" "$CANDIDATE_PORT" "$IMAGE"
if ! check "$CANDIDATE_PORT" "$SHA"; then
  docker logs --tail 50 "$NAME-candidate" >&2 || true
  docker rm -f "$NAME-candidate" >/dev/null
  die "candidate failed checks — live site unchanged"
fi
docker rm -f "$NAME-candidate" >/dev/null

echo "== swap onto 127.0.0.1:$ORIGIN_PORT"
PREV=$(current_image)
docker rm -f "$NAME" >/dev/null 2>&1 || true
run_container "$NAME" "$ORIGIN_PORT" "$IMAGE"
if ! check "$ORIGIN_PORT" "$SHA"; then
  echo "!! live checks failed — restoring $PREV" >&2
  docker logs --tail 50 "$NAME" >&2 || true
  docker rm -f "$NAME" >/dev/null
  [[ -n "$PREV" ]] && run_container "$NAME" "$ORIGIN_PORT" "$PREV"
  die "deployment of $SHA failed; previous image restored"
fi
[[ -n "$PREV" && "$PREV" != "$IMAGE" ]] && echo "$PREV" > "$STATE_DIR/previous-image"
echo "$IMAGE" > "$STATE_DIR/current-image"
echo "== live: $IMAGE ($SHA) on 127.0.0.1:$ORIGIN_PORT"
