#!/usr/bin/env bash
# cf-tunnel-route.sh — point modular.mediastreamai.com at the verified origin, or back to 503.
# Edits ONLY the modular.mediastreamai.com ingress rule of the remote-managed tunnel;
# every other rule is preserved byte-for-byte and the change is verified after PUT.
#
#   CF_API_TOKEN=... CF_ACCOUNT_ID=... bash cf-tunnel-route.sh http://127.0.0.1:18187
#   CF_API_TOKEN=... CF_ACCOUNT_ID=... bash cf-tunnel-route.sh http_status:503      # take offline
# Token scope: Account › Cloudflare Tunnel › Edit (nothing else).
set -euo pipefail
: "${CF_API_TOKEN:?}"; : "${CF_ACCOUNT_ID:?}"
TUNNEL_ID="${TUNNEL_ID:-20867037-5122-41a4-9c20-3d9a94176bba}"
HOST="modular.mediastreamai.com"
SERVICE="${1:?service, e.g. http://127.0.0.1:PORT or http_status:503}"
[[ "$SERVICE" =~ ^(http://127\.0\.0\.1:[0-9]{4,5}|http_status:503)$ ]] || { echo "refusing service '$SERVICE'" >&2; exit 2; }
command -v jq >/dev/null || { echo "jq required" >&2; exit 2; }
API="https://api.cloudflare.com/client/v4/accounts/$CF_ACCOUNT_ID/cfd_tunnel/$TUNNEL_ID/configurations"
H=(-H "Authorization: Bearer $CF_API_TOKEN" -H "Content-Type: application/json")

if [[ "$SERVICE" == http://* ]]; then
  curl -fsS -m 5 "${SERVICE}/api/health" >/dev/null || { echo "origin $SERVICE is not healthy — not routing" >&2; exit 3; }
fi

CUR=$(curl -fsS "${H[@]}" "$API")
echo "$CUR" | jq -e '.success' >/dev/null
VERSION=$(echo "$CUR" | jq '.result.version')
CFG=$(echo "$CUR" | jq '.result.config')
echo "$CFG" | jq -e --arg h "$HOST" '.ingress | map(select(.hostname == $h)) | length == 1' >/dev/null || { echo "expected exactly one $HOST rule" >&2; exit 4; }
BEFORE=$(echo "$CFG" | jq -c --arg h "$HOST" '[.ingress[] | select(.hostname != $h)]')
NEW=$(echo "$CFG" | jq --arg h "$HOST" --arg s "$SERVICE" '.ingress |= map(if .hostname == $h then .service = $s else . end)')
echo "$CUR" | jq '.result.config' > "/tmp/tunnel-config-v${VERSION}.backup.json"
echo "backup: /tmp/tunnel-config-v${VERSION}.backup.json"
curl -fsS -X PUT "${H[@]}" "$API" --data "$(jq -n --argjson c "$NEW" '{config: $c}')" | jq -e '.success' >/dev/null
AFTER=$(curl -fsS "${H[@]}" "$API")
echo "$AFTER" | jq -e --arg h "$HOST" --arg s "$SERVICE" '.result.config.ingress[] | select(.hostname == $h) | .service == $s' >/dev/null
[[ "$(echo "$AFTER" | jq -c --arg h "$HOST" '[.result.config.ingress[] | select(.hostname != $h)]')" == "$BEFORE" ]] || { echo "WARNING: other rules changed — restore from backup" >&2; exit 5; }
echo "tunnel v$VERSION -> v$(echo "$AFTER" | jq '.result.version'): $HOST -> $SERVICE"
sleep 5
curl -s -o /dev/null -w "https://$HOST/api/health -> %{http_code}\n" "https://$HOST/api/health"
