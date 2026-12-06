#!/usr/bin/env bash
# Starts the Next.js standalone production server on macOS.
# Invoked by LaunchAgent (com.lydawedding.app) or deploy/mac-host.sh.

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "${PROJECT_ROOT}"

# Ensure Homebrew and /usr/local/bin are in PATH (launchd has a minimal PATH)
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:${PATH:-}"

# Load .env
if [ -f "${PROJECT_ROOT}/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "${PROJECT_ROOT}/.env"
  set +a
fi

# Resolve relative SQLite DATABASE_URL to absolute path so standalone server always finds prisma/dev.db
if [ "${DATABASE_URL:-file:./dev.db}" = "file:./dev.db" ]; then
  export DATABASE_URL="file:${PROJECT_ROOT}/prisma/dev.db"
fi

export NODE_ENV="production"
export HOSTNAME="0.0.0.0"
export PORT="${PORT:-3000}"

STANDALONE_DIR="${PROJECT_ROOT}/.next/standalone"

if [ ! -f "${STANDALONE_DIR}/server.js" ]; then
  echo "Standalone build missing — running npm run build..."
  npm run build
fi

# Link static assets and public directory into standalone output (preserves live public/uploads/)
mkdir -p "${STANDALONE_DIR}/.next"
rm -rf "${STANDALONE_DIR}/.next/static"
ln -s "${PROJECT_ROOT}/.next/static" "${STANDALONE_DIR}/.next/static"

rm -rf "${STANDALONE_DIR}/public"
ln -s "${PROJECT_ROOT}/public" "${STANDALONE_DIR}/public"

NODE_BIN="$(command -v node)"
echo "Starting Lyda Wedding production server on http://${HOSTNAME}:${PORT} (DB: ${DATABASE_URL})"
exec "${NODE_BIN}" "${STANDALONE_DIR}/server.js"
