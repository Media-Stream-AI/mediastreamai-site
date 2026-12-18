#!/usr/bin/env bash
# rollback.sh — restore the previous (or a named) revision of msai-modular. Runs on the GB10 node.
#   bash rollback.sh            # previous revision
#   bash rollback.sh 3          # specific revision (see: kubectl -n msai-modular rollout history deploy/msai-modular)
set -euo pipefail
NS="${NAMESPACE:-msai-modular}"; K="${KUBECTL:-kubectl}"
$K -n "$NS" rollout history deploy/msai-modular
if [[ -n "${1:-}" ]]; then $K -n "$NS" rollout undo deploy/msai-modular --to-revision="$1"; else $K -n "$NS" rollout undo deploy/msai-modular; fi
$K -n "$NS" rollout status deploy/msai-modular --timeout=180s
PORT=$($K -n "$NS" get cm msai-modular-config -o jsonpath='{.data.PORT}')
curl -fsS -m 5 "http://127.0.0.1:$PORT/api/health"; echo
