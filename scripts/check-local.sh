#!/usr/bin/env bash
# check-local.sh: pre-merge gate, replacing the removed GitHub Actions workflows.
#
#   bash scripts/check-local.sh            # required checks + optional scanners if installed
#   STRICT=1 bash scripts/check-local.sh   # also fail when an optional scanner is missing
#
# Required: MSAI Modular type-check, lint, tests, production build; lib/modular drift check.
# Optional (run when installed): gitleaks (uses .gitleaks.toml), semgrep, npm audit (advisory).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
fail=0
step() { printf '\n== %s\n' "$*"; }
optional() { # name cmd...
  local name=$1; shift
  if command -v "$name" >/dev/null 2>&1; then "$@" || fail=1
  else
    echo "skipped: $name not installed"
    if [[ "${STRICT:-0}" == 1 ]]; then fail=1; fi
  fi
}

step "lib/modular drift check"
node scripts/sync-modular-lib.mjs --check

step "MSAI Modular: install, type-check, lint, test, build"
(
  cd modular
  [[ -d node_modules ]] || npm ci --no-audit --no-fund
  npm run type-check
  npx eslint . --max-warnings 0
  npx vitest run
  npm run build
)
# next build may rewrite these; never commit those edits.
git checkout -q -- modular/next-env.d.ts modular/tsconfig.json 2>/dev/null || true

step "gitleaks (uncommitted + branch changes)"
optional gitleaks gitleaks detect --source . --config .gitleaks.toml --no-banner --redact --log-opts="origin/main..HEAD"

step "semgrep (security-audit, secrets, owasp-top-ten)"
optional semgrep semgrep scan --error --quiet --config p/security-audit --config p/secrets --config p/owasp-top-ten modular/app modular/lib modular/components app lib components

step "npm audit (advisory)"
(cd modular && npm audit --omit=dev --audit-level=critical) || echo "advisory: npm audit reported issues"

if [[ $fail -ne 0 ]]; then echo; echo "check-local: FAILED"; exit 1; fi
echo; echo "check-local: PASSED"
