#!/usr/bin/env bash
# ============================================================
# FindWork - Deploy production với Docker Compose + rollback
#
# Chạy trên server (VPS/EC2) tại thư mục chứa docker-compose.prod.yml:
#   bash scripts/deploy.sh
#
# Biến môi trường (có thể export trước khi chạy):
#   BACKEND_IMAGE, FRONTEND_IMAGE : image cụ thể (thường do CI/CD truyền)
#   COMPOSE_FILE                  : mặc định docker-compose.prod.yml
#   HEALTH_TIMEOUT                : số giây chờ health check (mặc định 180)
#
# Cơ chế rollback:
#   - Lưu image đang chạy trước khi cập nhật
#   - Nếu health check thất bại, tự động chạy lại image cũ
# ============================================================
set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
HEALTH_TIMEOUT="${HEALTH_TIMEOUT:-180}"
STATE_DIR="${STATE_DIR:-.deploy}"
PREVIOUS_BACKEND_FILE="${STATE_DIR}/previous_backend_image"
PREVIOUS_FRONTEND_FILE="${STATE_DIR}/previous_frontend_image"

cd "$(dirname "$0")/.."

if [[ ! -f "${COMPOSE_FILE}" ]]; then
  echo "Không tìm thấy ${COMPOSE_FILE}. Hãy chạy script trong thư mục dự án." >&2
  exit 1
fi

if [[ ! -f .env ]]; then
  echo "Không tìm thấy .env. Sao chép từ .env.production.example và điền giá trị." >&2
  exit 1
fi

mkdir -p "${STATE_DIR}"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*"; }

current_image() {
  local container="$1"
  docker inspect --format '{{.Config.Image}}' "${container}" 2>/dev/null || true
}

wait_for_health() {
  local container="$1"
  local deadline=$((SECONDS + HEALTH_TIMEOUT))
  while (( SECONDS < deadline )); do
    local status
    status="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "${container}" 2>/dev/null || echo "missing")"
    if [[ "${status}" == "healthy" || "${status}" == "running" ]]; then
      log "${container}: ${status}"
      return 0
    fi
    sleep 5
  done
  log "Hết thời gian chờ health check của ${container}"
  return 1
}

rollback() {
  log "Bắt đầu rollback..."
  if [[ -f "${PREVIOUS_BACKEND_FILE}" ]]; then
    BACKEND_IMAGE="$(cat "${PREVIOUS_BACKEND_FILE}")"
    export BACKEND_IMAGE
  fi
  if [[ -f "${PREVIOUS_FRONTEND_FILE}" ]]; then
    FRONTEND_IMAGE="$(cat "${PREVIOUS_FRONTEND_FILE}")"
    export FRONTEND_IMAGE
  fi
  docker compose -f "${COMPOSE_FILE}" up -d --remove-orphans backend || true
  log "Đã rollback về image trước đó (nếu có). Kiểm tra: docker compose -f ${COMPOSE_FILE} ps"
}

# Lưu image hiện tại để rollback
PREV_BACKEND="$(current_image findwork_backend)"
PREV_FRONTEND="$(current_image findwork_frontend)"
if [[ -n "${PREV_BACKEND}" ]]; then echo "${PREV_BACKEND}" > "${PREVIOUS_BACKEND_FILE}"; fi
if [[ -n "${PREV_FRONTEND}" ]]; then echo "${PREV_FRONTEND}" > "${PREVIOUS_FRONTEND_FILE}"; fi

log "Image backend hiện tại : ${PREV_BACKEND:-<none>}"
log "Image frontend hiện tại: ${PREV_FRONTEND:-<none>}"

log "Dừng container standalone cũ nếu có để giải phóng cổng 8080..."
if docker ps -a --format '{{.Names}}' | grep -q '^findwork-backend$'; then
  docker rm -f findwork-backend 2>/dev/null || true
fi

log "Render cấu hình Nginx..."
bash scripts/render-nginx.sh || true

# Nếu CI/CD truyền image qua biến môi trường, ưu tiên dùng biến đó.
if [[ -n "${BACKEND_IMAGE:-}" ]]; then
  log "Sử dụng BACKEND_IMAGE=${BACKEND_IMAGE}"
  export BACKEND_IMAGE
fi
if [[ -n "${FRONTEND_IMAGE:-}" ]]; then
  log "Sử dụng FRONTEND_IMAGE=${FRONTEND_IMAGE}"
  export FRONTEND_IMAGE
fi

log "Pull image mới..."
if ! docker compose -f "${COMPOSE_FILE}" pull backend; then
  log "Pull image backend thất bại."
  exit 1
fi

log "Khởi động lại backend..."
if ! docker compose -f "${COMPOSE_FILE}" up -d --remove-orphans backend; then
  log "Khởi động thất bại."
  rollback
  exit 1
fi

log "Chờ health check backend..."
if ! wait_for_health findwork_backend; then
  log "Health check thất bại. In log backend để debug:"
  docker compose -f "${COMPOSE_FILE}" ps
  docker compose -f "${COMPOSE_FILE}" logs --tail=150 backend || true
  log "Trạng thái container backend:"
  docker inspect --format='{{json .State}}' findwork_backend 2>/dev/null | python3 -m json.tool 2>/dev/null || true
  log "Kiểm tra kết nối DB từ container:"
  docker exec findwork_backend sh -c 'echo "DB URL: ${SPRING_DATASOURCE_URL:-NOT_SET}"' 2>/dev/null || true
  rollback
  exit 1
fi

log "Kiểm tra endpoint /api/health..."
if command -v curl >/dev/null 2>&1; then
  # Thử tối đa 6 lần (30s) chờ Tomcat sẵn sàng hoàn toàn
  for i in {1..6}; do
    if curl -fsS --max-time 5 http://127.0.0.1:8080/api/health >/dev/null 2>&1; then
      log "Health check endpoint thành công (HTTP 200)!"
      break
    fi
    log "Chờ endpoint /api/health (lần ${i}/6)..."
    sleep 5
  done
fi

# Ghi lại image đã deploy thành công
docker inspect --format '{{.Config.Image}}' findwork_backend > "${STATE_DIR}/deployed_backend_image" 2>/dev/null || true
docker inspect --format '{{.Config.Image}}' findwork_frontend > "${STATE_DIR}/deployed_frontend_image" 2>/dev/null || true

log "Dọn image dangling (không xóa image đang dùng)..."
docker image prune -f >/dev/null || true

log "Deploy thành công."
docker compose -f "${COMPOSE_FILE}" ps
