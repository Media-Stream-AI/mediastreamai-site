#!/usr/bin/env bash
# find-tunnel-port.sh — run ON the MSAI Host (GB10) node. Read-only: changes nothing.
#
# Finds a free loopback port for the msai-modular origin behind the
# msai-gb10-pilot Cloudflare Tunnel (20867037-5122-41a4-9c20-3d9a94176bba).
#
# Usage:  sudo bash find-tunnel-port.sh [range_start] [range_end]
#         default range 18180-18299 (beside www 18186, robotics 18183, sentinel 18184)
set -euo pipefail
START="${1:-18180}"; END="${2:-18299}"
TUNNEL_ID="20867037-5122-41a4-9c20-3d9a94176bba"

# Ports already referenced by the tunnel's remote ingress (version 19, read 2026-12-18).
TUNNEL_PORTS="18080 8092 18090 9000 13000 3002 8080 18081 3000 5050 18183 18184 18186"

hr(){ printf '\n== %s ==\n' "$1"; }

hr "cloudflared"
if command -v systemctl >/dev/null; then
  systemctl list-units --type=service --all 2>/dev/null | grep -i cloudflared || echo "no cloudflared systemd unit"
fi
pgrep -a cloudflared 2>/dev/null | sed -E 's/(--token[= ])[A-Za-z0-9._-]+/\1<redacted>/g' || echo "no cloudflared process"
if command -v kubectl >/dev/null; then
  kubectl get pods -A 2>/dev/null | grep -i cloudflared || true
fi
command -v cloudflared >/dev/null && cloudflared tunnel info "$TUNNEL_ID" 2>/dev/null | head -20 || true

hr "listening TCP sockets (all)"
LISTEN=$(ss -Htlnp 2>/dev/null || netstat -tlnp 2>/dev/null)
echo "$LISTEN" | awk '{print $4, $6, $7}' | sort -u | head -80
USED_LISTEN=$(echo "$LISTEN" | awk '{print $4}' | sed -E 's/.*:([0-9]+)$/\1/' | sort -un)

USED_K8S=""
if command -v kubectl >/dev/null; then
  hr "k3s NodePorts / hostPorts"
  USED_K8S=$(kubectl get svc -A -o jsonpath='{range .items[*]}{range .spec.ports[*]}{.nodePort}{"\n"}{end}{end}' 2>/dev/null | grep -E '^[0-9]+$' || true)
  HP=$(kubectl get pods -A -o jsonpath='{range .items[*]}{range .spec.containers[*]}{range .ports[*]}{.hostPort}{"\n"}{end}{end}{end}' 2>/dev/null | grep -E '^[0-9]+$' || true)
  USED_K8S="$USED_K8S $HP"
  echo "nodePorts/hostPorts in use: $(echo $USED_K8S | tr '\n' ' ')"
  kubectl get ns 2>/dev/null | grep -E 'tenant|modular' || true
fi

hr "free ports in ${START}-${END}"
FREE=()
for p in $(seq "$START" "$END"); do
  if echo "$USED_LISTEN" | grep -qx "$p"; then continue; fi
  if echo " $TUNNEL_PORTS " | grep -q " $p "; then continue; fi
  if echo " $(echo $USED_K8S | tr '\n' ' ') " | grep -q " $p "; then continue; fi
  FREE+=("$p")
done
echo "${FREE[@]:0:20}"

hr "recommendation"
if [ "${#FREE[@]}" -gt 0 ]; then
  P="${FREE[0]}"
  echo "MODULAR_ORIGIN_PORT=$P"
  echo "Bind the msai-modular Service to 127.0.0.1:$P only (never 0.0.0.0), confirm with:"
  echo "  curl -fsS http://127.0.0.1:$P/api/health"
  echo "then switch the tunnel rule modular.mediastreamai.com: http_status:503 -> http://127.0.0.1:$P"
else
  echo "No free port in range; re-run with a different range."
fi
