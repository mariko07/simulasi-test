#!/usr/bin/env bash
# Pulls the latest code and redeploys. Run on the VPS as the simulasi user:
#   bash /var/www/simulasi-test/deploy/update.sh
# The simulasi user needs sudo rights for `systemctl restart simulasi-test-api` (see docs/deploy.md).
set -euo pipefail

APP_DIR=/var/www/simulasi-test
BRANCH=${BRANCH:-main}

cd "$APP_DIR"
git fetch origin "$BRANCH"
git checkout "$BRANCH"
git pull --ff-only origin "$BRANCH"

bun install --frozen-lockfile
bun run --cwd frontend build
bun run db:migrate

sudo systemctl restart simulasi-test-api

# Wait for the API to report MySQL and Redis ready.
for _ in $(seq 1 15); do
  if curl -fsS http://127.0.0.1:4000/api/v1/ready >/dev/null; then
    echo "Deploy OK: API ready"
    exit 0
  fi
  sleep 1
done
echo "API did not become ready. Check: journalctl -u simulasi-test-api -n 100" >&2
exit 1
