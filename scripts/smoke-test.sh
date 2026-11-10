#!/usr/bin/env bash
# ============================================================
# FindWork - Smoke test sau khi deploy
#
# Cách dùng:
#   bash scripts/smoke-test.sh
#   BASE_URL=https://findworkvn.viuphuthien.id.vn bash scripts/smoke-test.sh
# ============================================================
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost}"
FAILED=0

check() {
  local name="$1"
  local url="$2"
  local expected="${3:-200}"
  local code
  code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "${url}" || echo "000")"
  if [[ "${code}" == "${expected}" ]]; then
    echo "[PASS] ${name} (${code}) ${url}"
  else
    echo "[FAIL] ${name} (${code}, mong đợi ${expected}) ${url}"
    FAILED=1
  fi
}

echo "==> Smoke test ${BASE_URL}"
check "Frontend health" "${BASE_URL}/health" 200
check "Backend health" "${BASE_URL}/api/health" 200
check "Trang chủ" "${BASE_URL}/" 200
check "API việc làm công khai" "${BASE_URL}/api/public/jobs?page=0&size=1" 200

if [[ "${FAILED}" -ne 0 ]]; then
  echo "==> Có kiểm tra thất bại."
  exit 1
fi

echo "==> Tất cả kiểm tra đều đạt."
