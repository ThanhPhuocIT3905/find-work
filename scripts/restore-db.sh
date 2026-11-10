#!/usr/bin/env bash
# ============================================================
# FindWork - Restore PostgreSQL từ file .dump (pg_restore qua Docker)
#
# Cách dùng:
#   bash scripts/restore-db.sh backups/findwork_20260101_020000.dump
#   bash scripts/restore-db.sh backups/findwork_20260101_020000.dump --yes
#
# CẢNH BÁO: --clean sẽ xóa các object hiện có trong database đích.
# ============================================================
set -euo pipefail

cd "$(dirname "$0")/.."

if [[ $# -lt 1 ]]; then
  echo "Cách dùng: bash scripts/restore-db.sh <file.dump> [--yes]" >&2
  exit 1
fi

FILE="$1"
CONFIRM="${2:-}"

if [[ ! -f "${FILE}" ]]; then
  echo "Không tìm thấy file: ${FILE}" >&2
  exit 1
fi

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
# Image chứa pg_restore; nên dùng cùng major version với PostgreSQL server
PG_IMAGE="${PG_IMAGE:-postgres:17-alpine}"

if [[ -z "${PGHOST:-}" ]]; then
  if [[ "${SPRING_DATASOURCE_URL}" =~ ^jdbc:postgresql://([^:/]+):([0-9]+)/([^?]+) ]]; then
    PGHOST="${BASH_REMATCH[1]}"
    PGPORT="${PGPORT:-${BASH_REMATCH[2]}}"
    PGDATABASE="${PGDATABASE:-${BASH_REMATCH[3]}}"
  else
    echo "Không xác định được PGHOST." >&2
    exit 1
  fi
fi

PGPORT="${PGPORT:-5432}"
PGDATABASE="${PGDATABASE:-postgres}"

if [[ "${CONFIRM}" != "--yes" ]]; then
  echo "Bạn sắp restore ${FILE} vào ${PGDATABASE}@${PGHOST}:${PGPORT}."
  echo "Toàn bộ object hiện có sẽ bị xóa (--clean --if-exists)."
  read -r -p "Nhập 'YES' để tiếp tục: " answer
  if [[ "${answer}" != "YES" ]]; then
    echo "Đã hủy."
    exit 0
  fi
fi

HOST_FILE="$(cd "$(dirname "${FILE}")" && pwd)/$(basename "${FILE}")"
HOST_DIR="$(dirname "${HOST_FILE}")"
BASE_FILE="$(basename "${HOST_FILE}")"

echo "==> Restore ${BASE_FILE} vào ${PGDATABASE}@${PGHOST}:${PGPORT}"

docker run --rm \
  -e PGPASSWORD="${PGPASSWORD}" \
  -e PGSSLMODE="${PGSSLMODE}" \
  -v "${HOST_DIR}:/backups:ro" \
  "${PG_IMAGE}" \
  pg_restore -h "${PGHOST}" -p "${PGPORT}" -U "${PGUSER}" -d "${PGDATABASE}" \
  --clean --if-exists --no-owner --no-privileges "/backups/${BASE_FILE}"

echo "==> Restore hoàn tất."
