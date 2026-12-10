#!/usr/bin/env bash
# Fast zero-build deploy to the DigitalOcean Droplet using the pre-built GHCR image.
# Usage:
#   bash deploy/fast-deploy.sh root@64.176.83.0

set -euo pipefail

REMOTE="${1:-root@64.176.83.0}"
APP_DIR="/opt/lyda-wedding"
PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> Syncing docker-compose.yml and Caddyfile to ${REMOTE}:${APP_DIR}..."
rsync -avz \
  "${PROJECT_ROOT}/docker-compose.yml" \
  "${PROJECT_ROOT}/Caddyfile" \
  "${REMOTE}:${APP_DIR}/"

echo "==> Pulling pre-built GHCR image and restarting container..."
ssh -o ServerAliveInterval=30 "${REMOTE}" bash -s -- "${APP_DIR}" <<'EOF'
set -euo pipefail
APP_DIR="$1"
cd "${APP_DIR}"

set -a
source .env.production
set +a

docker compose pull app
docker compose up -d --no-build --remove-orphans

if [ "${RUN_PRISMA_PUSH:-0}" = "1" ]; then
  echo "==> Syncing Prisma schema..."
  docker compose exec -T app node /app/node_modules/prisma/build/index.js db push --skip-generate
fi

echo "==> Pruning old unused Docker images..."
docker image prune -f >/dev/null 2>&1 || true

echo "==> Waiting for health check..."
for i in $(seq 1 15); do
  if curl -fsS http://127.0.0.1:3000/api/health >/dev/null 2>&1 || docker compose exec -T app curl -fsS http://127.0.0.1:3000/api/health >/dev/null 2>&1; then
    break
  fi
  sleep 2
done
docker compose exec -T app curl -fsS http://127.0.0.1:3000/api/health && echo ""
echo "==> Fast deploy complete! Visit: ${NEXT_PUBLIC_APP_URL}"
EOF
