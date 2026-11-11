#!/usr/bin/env bash
# ============================================================
# FindWork - Render cấu hình Nginx từ template
#
# - Nếu đã có chứng chỉ Let's Encrypt cho DOMAIN -> render HTTPS
# - Nếu chưa có -> render HTTP (dùng cho lần deploy đầu)
#
# Cách dùng:
#   bash scripts/render-nginx.sh
#   DOMAIN=findworkvn.viuphuthien.id.vn bash scripts/render-nginx.sh
# ============================================================
set -euo pipefail

cd "$(dirname "$0")/.."

env_value() {
  local key="$1"
  if [[ -f .env ]]; then
    grep -E "^${key}=" .env | tail -n 1 | cut -d= -f2- || true
  fi
}

DOMAIN="${DOMAIN:-$(env_value DOMAIN)}"
OUT_DIR="./nginx/conf.d"
OUT_FILE="${OUT_DIR}/default.conf"
HTTP_TEMPLATE="./nginx/templates/http.conf"
SSL_TEMPLATE="./nginx/templates/ssl.conf"

mkdir -p "${OUT_DIR}"

if [[ ! -f "${HTTP_TEMPLATE}" || ! -f "${SSL_TEMPLATE}" ]]; then
  echo "Thiếu template Nginx trong ./nginx/templates" >&2
  exit 1
fi

if [[ -n "${DOMAIN}" && -f "./nginx/certbot/conf/live/${DOMAIN}/fullchain.pem" ]]; then
  echo "==> Render HTTPS cho ${DOMAIN}"
  sed "s/__DOMAIN__/${DOMAIN}/g" "${SSL_TEMPLATE}" > "${OUT_FILE}"
else
  echo "==> Render HTTP (chưa có chứng chỉ cho ${DOMAIN:-<chưa cấu hình DOMAIN>})"
  cp "${HTTP_TEMPLATE}" "${OUT_FILE}"
fi

echo "==> Đã ghi ${OUT_FILE}"
