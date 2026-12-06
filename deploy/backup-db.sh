#!/usr/bin/env bash
# Creates a consistent SQLite backup + uploads archive on the Droplet.
# Run manually or schedule via cron:
#   0 3 * * * /opt/lyda-wedding/deploy/backup-db.sh

set -euo pipefail

APP_DIR="/opt/lyda-wedding"
BACKUP_DIR="${APP_DIR}/backups"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
TMP_DB="${BACKUP_DIR}/dev-${TIMESTAMP}.db"
ARCHIVE="${BACKUP_DIR}/wedding-backup-${TIMESTAMP}.tar.gz"

mkdir -p "${BACKUP_DIR}"

if [ -f "${APP_DIR}/data/prisma/dev.db" ]; then
  sqlite3 "${APP_DIR}/data/prisma/dev.db" ".backup '${TMP_DB}'"
else
  echo "Database not found at ${APP_DIR}/data/prisma/dev.db"
  exit 1
fi

tar -czf "${ARCHIVE}" \
  -C "${BACKUP_DIR}" "$(basename "${TMP_DB}")" \
  -C "${APP_DIR}/data" uploads

rm -f "${TMP_DB}"

# Keep the last 14 backups
ls -1t "${BACKUP_DIR}"/wedding-backup-*.tar.gz 2>/dev/null | tail -n +15 | xargs -r rm -f

echo "Backup saved to ${ARCHIVE}"
