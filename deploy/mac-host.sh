#!/usr/bin/env bash
# Manage Mac production hosting (Next.js standalone + Cloudflare HTTPS Tunnel).
# Uses background daemons with PID files in ./logs/ (avoids macOS Desktop TCC restrictions on launchd).
#
# Usage:
#   bash deploy/mac-host.sh start
#   bash deploy/mac-host.sh stop
#   bash deploy/mac-host.sh restart
#   bash deploy/mac-host.sh status
#   bash deploy/mac-host.sh url
#   bash deploy/mac-host.sh logs

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG_DIR="${PROJECT_ROOT}/logs"
APP_PID_FILE="${LOG_DIR}/app.pid"
TUNNEL_PID_FILE="${LOG_DIR}/tunnel.pid"
PORT="${PORT:-3000}"

mkdir -p "${LOG_DIR}"

get_lan_ip() {
  ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo "127.0.0.1"
}

get_tunnel_url() {
  if [ -f "${LOG_DIR}/tunnel.error.log" ]; then
    grep -Eo 'https://[a-zA-Z0-9-]+\.trycloudflare\.com' "${LOG_DIR}/tunnel.error.log" | tail -n 1 || true
  fi
}

is_pid_running() {
  local pid_file="$1"
  if [ -f "${pid_file}" ]; then
    local pid
    pid="$(cat "${pid_file}" 2>/dev/null || true)"
    if [ -n "${pid}" ] && kill -0 "${pid}" 2>/dev/null; then
      return 0
    fi
  fi
  return 1
}

stop_pid_file() {
  local pid_file="$1"
  local name="$2"
  if [ -f "${pid_file}" ]; then
    local pid
    pid="$(cat "${pid_file}" 2>/dev/null || true)"
    if [ -n "${pid}" ] && kill -0 "${pid}" 2>/dev/null; then
      echo "==> Stopping ${name} (PID ${pid})..."
      kill "${pid}" 2>/dev/null || true
      sleep 1
      if kill -0 "${pid}" 2>/dev/null; then
        kill -9 "${pid}" 2>/dev/null || true
      fi
    fi
    rm -f "${pid_file}"
  fi
}

print_urls() {
  local lan_ip public_url
  lan_ip="$(get_lan_ip)"
  public_url="$(get_tunnel_url)"

  echo ""
  echo "=========================================="
  echo "  Lyda Wedding E-Invitation — Live URLs"
  echo "=========================================="
  echo "Local Mac : http://localhost:${PORT}/km/w/dara-lyda-2026"
  echo "Local WiFi: http://${lan_ip}:${PORT}/km/w/dara-lyda-2026"
  if [ -n "${public_url}" ]; then
    echo ""
    echo "Public HTTPS (Share with Guests):"
    echo "  Khmer  : ${public_url}/km/w/dara-lyda-2026"
    echo "  English: ${public_url}/en/w/dara-lyda-2026"
    echo "  Admin  : ${public_url}/admin/login"
  else
    echo ""
    echo "Public HTTPS: (not running or starting... run 'bash deploy/mac-host.sh url')"
  fi
  echo "=========================================="
}

start_detached() {
  local script_path="$1"
  local out_log="$2"
  local err_log="$3"
  local pid_file="$4"

  node - "${script_path}" "${out_log}" "${err_log}" "${pid_file}" <<'JSEOF'
const fs = require('fs');
const { spawn } = require('child_process');
const [scriptPath, outLog, errLog, pidFile] = process.argv.slice(2);
const outFd = fs.openSync(outLog, 'a');
const errFd = fs.openSync(errLog, 'a');
const child = spawn('/bin/bash', [scriptPath], {
  detached: true,
  stdio: ['ignore', outFd, errFd],
});
fs.writeFileSync(pidFile, `${child.pid}\n`);
child.unref();
JSEOF
}

start_app_daemon() {
  # Stop any existing server listening on port 3000
  local existing_pids
  existing_pids="$(lsof -tiTCP:${PORT} -sTCP:LISTEN 2>/dev/null || true)"
  if [ -n "${existing_pids}" ]; then
    echo "==> Stopping existing server on port ${PORT} (PID: ${existing_pids})..."
    kill ${existing_pids} 2>/dev/null || true
    sleep 1
  fi

  if [ ! -f "${PROJECT_ROOT}/.next/standalone/server.js" ]; then
    echo "==> Building production bundle..."
    (cd "${PROJECT_ROOT}" && npm run build)
  fi

  : > "${LOG_DIR}/app.log"
  : > "${LOG_DIR}/app.error.log"

  echo "==> Starting Next.js production server on port ${PORT}..."
  start_detached "${PROJECT_ROOT}/deploy/mac-start-app.sh" "${LOG_DIR}/app.log" "${LOG_DIR}/app.error.log" "${APP_PID_FILE}"

  for _ in $(seq 1 25); do
    if curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
      echo "==> App is healthy on port ${PORT}! (PID $(cat "${APP_PID_FILE}"))"
      return 0
    fi
    sleep 1
  done

  echo "ERROR: App did not become healthy within 25s. Recent logs:"
  tail -n 30 "${LOG_DIR}/app.log" "${LOG_DIR}/app.error.log" || true
  return 1
}

start_tunnel_daemon() {
  stop_pid_file "${TUNNEL_PID_FILE}" "Cloudflare tunnel"
  : > "${LOG_DIR}/tunnel.log"
  : > "${LOG_DIR}/tunnel.error.log"

  echo "==> Starting Cloudflare HTTPS tunnel..."
  start_detached "${PROJECT_ROOT}/deploy/mac-start-tunnel.sh" "${LOG_DIR}/tunnel.log" "${LOG_DIR}/tunnel.error.log" "${TUNNEL_PID_FILE}"

  for _ in $(seq 1 25); do
    if [ -n "$(get_tunnel_url)" ]; then
      echo "==> Cloudflare HTTPS tunnel is live! (PID $(cat "${TUNNEL_PID_FILE}"))"
      return 0
    fi
    sleep 1
  done

  echo "WARNING: Tunnel URL not detected yet. Check 'bash deploy/mac-host.sh logs'."
}

cmd_start() {
  chmod +x "${PROJECT_ROOT}/deploy/mac-start-app.sh" "${PROJECT_ROOT}/deploy/mac-start-tunnel.sh"
  stop_pid_file "${APP_PID_FILE}" "Next.js server"
  start_app_daemon
  start_tunnel_daemon
  print_urls
}

cmd_stop() {
  stop_pid_file "${TUNNEL_PID_FILE}" "Cloudflare tunnel"
  stop_pid_file "${APP_PID_FILE}" "Next.js server"
  echo "Stopped."
}

cmd_restart() {
  echo "==> Rebuilding production app..."
  (cd "${PROJECT_ROOT}" && npm run build)
  stop_pid_file "${APP_PID_FILE}" "Next.js server"
  start_app_daemon
  if ! is_pid_running "${TUNNEL_PID_FILE}"; then
    start_tunnel_daemon
  fi
  print_urls
}

cmd_status() {
  echo "=== Services ==="
  if is_pid_running "${APP_PID_FILE}"; then
    echo "App Server : RUNNING (PID $(cat "${APP_PID_FILE}"))"
  else
    echo "App Server : STOPPED"
  fi
  if is_pid_running "${TUNNEL_PID_FILE}"; then
    echo "HTTPS Tunnel: RUNNING (PID $(cat "${TUNNEL_PID_FILE}"))"
  else
    echo "HTTPS Tunnel: STOPPED"
  fi
  echo ""
  echo "=== Health Check ==="
  curl -fsS "http://127.0.0.1:${PORT}/api/health" && echo "" || echo "UNREACHABLE"
  print_urls
}

cmd_logs() {
  echo "=== Recent App Logs ==="
  tail -n 30 "${LOG_DIR}/app.log" "${LOG_DIR}/app.error.log" 2>/dev/null || true
  echo ""
  echo "=== Recent Tunnel Logs ==="
  tail -n 30 "${LOG_DIR}/tunnel.error.log" 2>/dev/null || true
}

case "${1:-status}" in
  start)   cmd_start ;;
  stop)    cmd_stop ;;
  restart) cmd_restart ;;
  status)  cmd_status ;;
  url)     print_urls ;;
  logs)    cmd_logs ;;
  *)
    echo "Usage: bash deploy/mac-host.sh {start|stop|restart|status|url|logs}"
    exit 1
    ;;
esac
