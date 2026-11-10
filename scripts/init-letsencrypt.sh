#!/usr/bin/env bash
# ============================================================
# FindWork - Cấp chứng chỉ Let's Encrypt và bật HTTPS cho Nginx
#
# Yêu cầu:
#   - Domain đã trỏ A record về IP server
#   - Port 80 đã mở (Security Group / UFW)
#   - Docker + Docker Compose đã cài
#   - Đã có file .env (dùng docker-compose.prod.yml)
#
# Cách dùng:
#   sudo DOMAIN=findworkvn.viuphuthien.id.vn EMAIL=you@example.com \
#        bash scripts/init-letsencrypt.sh
#
# Chạy thử với staging (không tốn quota Let's Encrypt):
#   sudo DOMAIN=... EMAIL=... STAGING=1 bash scripts/init-letsencrypt.sh
# ============================================================
set -euo pipefail

cd "$(dirname "$0")/.."

env_value() {
  local key="$1"
  if [[ -f .env ]]; then
    grep -E "^${key}=" .env | tail -n 1 | cut -d= -f2- || true
  fi
}

# Ưu tiên biến môi trường, sau đó đọc DOMAIN / LETSENCRYPT_EMAIL từ .env
DOMAIN="${DOMAIN:-$(env_value DOMAIN)}"
EMAIL="${EMAIL:-$(env_value LETSENCRYPT_EMAIL)}"

DOMAIN="${DOMAIN:?Thiếu DOMAIN. Ví dụ: DOMAIN=findworkvn.viuphuthien.id.vn}"
EMAIL="${EMAIL:?Thiếu EMAIL. Ví dụ: EMAIL=you@example.com}"
STAGING="${STAGING:-0}"
COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
CERTBOT_CONF="./nginx/certbot/conf"
CERTBOT_WWW="./nginx/certbot/www"
CERT_PATH="${CERTBOT_CONF}/live/${DOMAIN}/fullchain.pem"

command -v docker >/dev/null 2>&1 || { echo "Chưa cài Docker." >&2; exit 1; }
[[ -f "${COMPOSE_FILE}" ]] || { echo "Không tìm thấy ${COMPOSE_FILE}" >&2; exit 1; }
[[ -f .env ]] || { echo "Không tìm thấy .env. Sao chép từ .env.production.example." >&2; exit 1; }

mkdir -p "${CERTBOT_CONF}" "${CERTBOT_WWW}" ./nginx/conf.d ./nginx/snippets

wait_for_nginx() {
  local deadline=$((SECONDS + 120))
  while (( SECONDS < deadline )); do
    local status
    status="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' findwork_nginx 2>/dev/null || echo "missing")"
    if [[ "${status}" == "healthy" || "${status}" == "running" ]]; then
      echo "Nginx: ${status}"
      return 0
    fi
    sleep 5
  done
  echo "Nginx không khởi động kịp." >&2
  return 1
}

echo "==> Đảm bảo Nginx đang chạy với cấu hình HTTP để làm ACME challenge"
bash scripts/render-nginx.sh
docker compose -f "${COMPOSE_FILE}" up -d nginx
wait_for_nginx

if [[ -f "${CERT_PATH}" ]]; then
  echo "==> Chứng chỉ cho ${DOMAIN} đã tồn tại, chỉ render lại HTTPS"
  DOMAIN="${DOMAIN}" bash scripts/render-nginx.sh
  docker compose -f "${COMPOSE_FILE}" exec nginx nginx -t
  docker compose -f "${COMPOSE_FILE}" exec nginx nginx -s reload
  echo "HTTPS đã sẵn sàng cho https://${DOMAIN}"
  exit 0
fi

echo "==> Yêu cầu chứng chỉ từ Let's Encrypt cho ${DOMAIN}"
CERTBOT_ARGS=(
  certonly
  --webroot -w /var/www/certbot
  --email "${EMAIL}"
  -d "${DOMAIN}"
  --rsa-key-size 4096
  --agree-tos
  --non-interactive
  --keep-until-expiring
)
if [[ "${STAGING}" == "1" ]]; then
  CERTBOT_ARGS+=(--staging)
fi

docker compose -f "${COMPOSE_FILE}" run --rm --entrypoint certbot certbot "${CERTBOT_ARGS[@]}"

echo "==> Render cấu hình HTTPS và reload Nginx"
DOMAIN="${DOMAIN}" bash scripts/render-nginx.sh
docker compose -f "${COMPOSE_FILE}" exec nginx nginx -t
docker compose -f "${COMPOSE_FILE}" exec nginx nginx -s reload

echo
echo "============================================================"
echo "HTTPS đã được bật cho https://${DOMAIN}"
echo
echo "Kiểm tra:"
echo "  curl -I https://${DOMAIN}/health"
echo "  BASE_URL=https://${DOMAIN} bash scripts/smoke-test.sh"
echo
echo "Service certbot trong docker-compose.prod.yml tự gia hạn mỗi 12 giờ."
echo "Thêm cron reload Nginx sau khi gia hạn:"
echo "  0 3 * * * cd $(pwd) && docker compose -f ${COMPOSE_FILE} exec -T nginx nginx -s reload"
echo "============================================================"
