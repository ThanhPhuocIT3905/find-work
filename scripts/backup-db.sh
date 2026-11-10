#!/usr/bin/env bash
# ============================================================
# FindWork - Backup PostgreSQL bằng pg_dump (chạy qua Docker)
#
# Cách dùng:
#   bash scripts/backup-db.sh
#   BACKUP_DIR=/mnt/backups bash scripts/backup-db.sh
#
# Biến môi trường (ưu tiên biến shell, sau đó đọc từ .env):
#   PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD, PGSSLMODE
#   hoặc SPRING_DATASOURCE_URL/USERNAME/PASSWORD
#
# Lưu ý: với Supabase, nên dùng cổng direct 5432 (không dùng pooler 6543)
#        để pg_dump hoạt động ổn định.
# ============================================================
set -euo pipefail

cd "$(dirname "$0")/.."

BACKUP_DIR="${BACKUP_DIR:-backups}"
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-7}"
# Image chứa pg_dump; nên dùng cùng major version với PostgreSQL server
PG_IMAGE="${PG_IMAGE:-postgres:17-alpine}"

env_value() {
  local key="$1"
  if [[ -f .env ]]; then
    grep -E "^${key}=" .env | tail -n 1 | cut -d= -f2- || true
  fi
}

SPRING_DATASOURCE_URL="${SPRING_DATASOURCE_URL:-$(env_value SPRING_DATASOURCE_URL)}"
SPRING_DATASOURCE_USERNAME="${SPRING_DATASOURCE_USERNAME:-$(env_value SPRING_DATASOURCE_USERNAME)}"
SPRING_DATASOURCE_PASSWORD="${SPRING_DATASOURCE_PASSWORD:-$(env_value SPRING_DATASOURCE_PASSWORD)}"

PGUSER="${PGUSER:-${SPRING_DATASOURCE_USERNAME:-postgres}}"
PGPASSWORD="${PGPASSWORD:-${SPRING_DATASOURCE_PASSWORD:-}}"
PGSSLMODE="${PGSSLMODE:-require}"

if [[ -z "${PGHOST:-}" ]]; then
  if [[ "${SPRING_DATASOURCE_URL}" =~ ^jdbc:postgresql://([^:/]+):([0-9]+)/([^?]+) ]]; then
    PGHOST="${BASH_REMATCH[1]}"
    PGPORT="${PGPORT:-${BASH_REMATCH[2]}}"
    PGDATABASE="${PGDATABASE:-${BASH_REMATCH[3]}}"
  else
    echo "Không xác định được PGHOST. Hãy export PGHOST/PGPORT/PGDATABASE/PGUSER." >&2
    exit 1
  fi
fi

PGPORT="${PGPORT:-5432}"
PGDATABASE="${PGDATABASE:-postgres}"

if [[ -z "${PGPASSWORD}" ]]; then
  echo "Thiếu PGPASSWORD/SPRING_DATASOURCE_PASSWORD." >&2
  exit 1
fi

mkdir -p "${BACKUP_DIR}"
STAMP="$(date '+%Y%m%d_%H%M%S')"
FILE="findwork_${STAMP}.dump"
HOST_BACKUP_DIR="$(cd "${BACKUP_DIR}" && pwd)"

echo "==> Backup ${PGDATABASE}@${PGHOST}:${PGPORT} -> ${BACKUP_DIR}/${FILE}"

docker run --rm \
  -e PGPASSWORD="${PGPASSWORD}" \
  -e PGSSLMODE="${PGSSLMODE}" \
  -v "${HOST_BACKUP_DIR}:/backups" \
  "${PG_IMAGE}" \
  pg_dump -h "${PGHOST}" -p "${PGPORT}" -U "${PGUSER}" -d "${PGDATABASE}" \
  -Fc --no-owner --no-privileges -f "/backups/${FILE}"

echo "==> Dọn backup cũ hơn ${RETENTION_DAYS} ngày"
find "${BACKUP_DIR}" -name 'findwork_*.dump' -type f -mtime "+${RETENTION_DAYS}" -delete

echo "==> Hoàn tất. Danh sách backup:"
ls -lh "${BACKUP_DIR}"/findwork_*.dump 2>/dev/null | tail -n 10 || true

cat <<EOF

Gợi ý cron backup hằng ngày lúc 02:00:
  0 2 * * * cd $(pwd) && BACKUP_DIR=${HOST_BACKUP_DIR} bash scripts/backup-db.sh >> backups/backup.log 2>&1
EOF
