#!/usr/bin/env bash
# Exposes the local Mac server (http://127.0.0.1:3000) to the internet over HTTPS
# using Cloudflare Tunnel (Quick Tunnel by default, or Named Tunnel if CLOUDFLARE_TUNNEL_TOKEN is set).

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "${PROJECT_ROOT}"

export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:${PATH:-}"

if [ -f "${PROJECT_ROOT}/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "${PROJECT_ROOT}/.env"
  set +a
fi

PORT="${PORT:-3000}"
CLOUDFLARED_BIN="${PROJECT_ROOT}/deploy/bin/cloudflared"
if [ ! -x "${CLOUDFLARED_BIN}" ]; then
  CLOUDFLARED_BIN="$(command -v cloudflared || true)"
fi

if [ -z "${CLOUDFLARED_BIN}" ] || [ ! -x "${CLOUDFLARED_BIN}" ]; then
  echo "ERROR: cloudflared binary not found at ${PROJECT_ROOT}/deploy/bin/cloudflared"
  exit 1
fi

if [ -n "${CLOUDFLARE_TUNNEL_TOKEN:-}" ]; then
  echo "Starting permanent Cloudflare Named Tunnel..."
  exec "${CLOUDFLARED_BIN}" tunnel --no-autoupdate run --token "${CLOUDFLARE_TUNNEL_TOKEN}"
else
  echo "Starting Cloudflare Quick Tunnel -> http://127.0.0.1:${PORT}..."
  exec "${CLOUDFLARED_BIN}" tunnel --no-autoupdate --url "http://127.0.0.1:${PORT}"
fi
