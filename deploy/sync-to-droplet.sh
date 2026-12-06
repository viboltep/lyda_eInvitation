#!/usr/bin/env bash
# Syncs this project from your local machine to your DigitalOcean Droplet and deploys it.
# Usage:
#   bash deploy/sync-to-droplet.sh root@<YOUR_DROPLET_IP>

set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: bash deploy/sync-to-droplet.sh root@<YOUR_DROPLET_IP>"
  exit 1
fi

REMOTE="$1"
DROPLET_IP="${REMOTE#*@}"
APP_DIR="/opt/lyda-wedding"
PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

RSYNC_MEDIA_EXCLUDES=()
if [ "${SKIP_LOCAL_MEDIA:-0}" = "1" ]; then
  echo "==> SKIP_LOCAL_MEDIA=1 enabled: skipping public/{images,video,music,uploads} (served from Cloudflare R2)"
  RSYNC_MEDIA_EXCLUDES+=(
    --exclude 'public/images'
    --exclude 'public/video'
    --exclude 'public/music'
  )
fi

echo "==> Syncing application code and static assets to ${REMOTE}:${APP_DIR}..."
rsync -avz --delete \
  --exclude 'node_modules' \
  --exclude '.next' \
  --exclude '.git' \
  --exclude '.DS_Store' \
  --include '.env.example' \
  --exclude '.env' \
  --exclude '.env.*' \
  --exclude 'prisma/*.db*' \
  --exclude 'public/uploads' \
  --exclude 'Resouce' \
  --exclude 'Lyda eInvitation' \
  --exclude 'data' \
  --exclude 'backups' \
  --exclude 'deploy/bin' \
  --exclude 'logs' \
  --exclude 'tsconfig.tsbuildinfo' \
  ${RSYNC_MEDIA_EXCLUDES[@]+"${RSYNC_MEDIA_EXCLUDES[@]}"} \
  "${PROJECT_ROOT}/" "${REMOTE}:${APP_DIR}/"

if [ "${SKIP_LOCAL_MEDIA:-0}" != "1" ] && [ -d "${PROJECT_ROOT}/public/uploads" ]; then
  echo "==> Syncing initial uploads (without overwriting files already on server)..."
  rsync -avz --ignore-existing \
    "${PROJECT_ROOT}/public/uploads/" "${REMOTE}:${APP_DIR}/data/uploads/"
fi

echo "==> Checking remote database & environment..."
# Copy local prisma/dev.db ONLY if no production database exists yet on the Droplet
if [ -f "${PROJECT_ROOT}/prisma/dev.db" ]; then
  if ssh "${REMOTE}" "[ ! -f ${APP_DIR}/data/prisma/dev.db ]"; then
    echo "    No remote DB found — uploading initial prisma/dev.db..."
    scp "${PROJECT_ROOT}/prisma/dev.db" "${REMOTE}:${APP_DIR}/data/prisma/dev.db"
  else
    echo "    Remote production DB already exists — preserving it."
  fi
fi

ssh -o ServerAliveInterval=30 "${REMOTE}" bash -s -- "${APP_DIR}" "${DROPLET_IP}" <<'EOF'
set -euo pipefail
APP_DIR="$1"
DROPLET_IP="$2"

cd "${APP_DIR}"
mkdir -p data/prisma data/uploads backups
chown -R 1001:1001 data/prisma data/uploads

if [ ! -f .env.production ]; then
  JWT_SECRET="$(openssl rand -hex 32)"
  cat > .env.production <<ENVEOF
DATABASE_URL="file:/app/data/dev.db"
JWT_SECRET="${JWT_SECRET}"
NEXT_PUBLIC_APP_URL="http://${DROPLET_IP}"
SITE_ADDRESS=":80"
ENVEOF
  chmod 600 .env.production
  echo "    Created .env.production with a fresh JWT_SECRET."
fi

# Export SITE_ADDRESS for docker compose interpolation
set -a
source .env.production
set +a

echo "==> Building and starting Docker containers..."
docker compose up -d --build

echo "==> Syncing Prisma schema..."
docker compose exec -T app node /app/node_modules/prisma/build/index.js db push --skip-generate

echo "==> Waiting for health check..."
sleep 3
curl -fsS http://127.0.0.1/api/health && echo ""
echo "==> Deployment complete! Visit: ${NEXT_PUBLIC_APP_URL}"
EOF
