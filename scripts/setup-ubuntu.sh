#!/usr/bin/env bash
# ============================================================
# FindWork - Chuẩn bị Ubuntu Server 22.04/24.04 cho Docker
# Chạy trên VPS/AWS EC2 với quyền sudo:
#   sudo bash scripts/setup-ubuntu.sh
#
# Script sẽ:
#   1. Cài Docker Engine + Docker Compose plugin từ repo chính thức
#   2. Bật Docker khởi động cùng hệ thống
#   3. Thêm user hiện tại vào group docker
#   4. Cấu hình UFW (22, 80, 443)
#   5. Tạo thư mục /opt/findwork và các thư mục Nginx/Certbot
#   6. Tạo swap 2GB nếu máy có RAM <= 2GB (phù hợp t3.micro)
# ============================================================
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  echo "Vui lòng chạy bằng sudo: sudo bash scripts/setup-ubuntu.sh" >&2
  exit 1
fi

TARGET_USER="${SUDO_USER:-ubuntu}"
DEPLOY_DIR="${DEPLOY_DIR:-/opt/findwork}"

echo "==> Cập nhật hệ thống"
apt-get update -y
apt-get install -y --no-install-recommends \
  ca-certificates curl gnupg lsb-release ufw openssl git

echo "==> Thêm GPG key và repository Docker"
install -m 0755 -d /etc/apt/keyrings
if [[ ! -f /etc/apt/keyrings/docker.asc ]]; then
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
fi

ARCH="$(dpkg --print-architecture)"
CODENAME="$(. /etc/os-release && echo "${VERSION_CODENAME}")"
cat > /etc/apt/sources.list.d/docker.list <<EOF
deb [arch=${ARCH} signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${CODENAME} stable
EOF

echo "==> Cài Docker Engine + Compose plugin"
apt-get update -y
apt-get install -y --no-install-recommends \
  docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

systemctl enable --now docker

echo "==> Thêm ${TARGET_USER} vào group docker"
usermod -aG docker "${TARGET_USER}" || true

echo "==> Cấu hình firewall UFW"
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "==> Chuẩn bị thư mục triển khai ${DEPLOY_DIR}"
mkdir -p "${DEPLOY_DIR}"
# Nếu source đã được clone, không tạo lại các thư mục con (tránh xung đột).
# Nếu chưa clone, tạo sẵn cấu trúc để Nginx/Certbot có chỗ ghi.
if [[ ! -d "${DEPLOY_DIR}/.git" ]]; then
  mkdir -p "${DEPLOY_DIR}"/{nginx/conf.d,nginx/snippets}
fi
mkdir -p "${DEPLOY_DIR}"/{nginx/certbot/conf,nginx/certbot/www,backups}
chown -R "${TARGET_USER}:${TARGET_USER}" "${DEPLOY_DIR}"

echo "==> Kiểm tra swap"
if [[ "$(free -m | awk '/Swap:/ {print $2}')" -lt 512 ]]; then
  echo "Tạo swap 2GB..."
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo
echo "============================================================"
echo "Hoàn tất cài đặt server."
echo "Bước tiếp theo:"
echo "  1. Đăng xuất/đăng nhập lại để nhận quyền group docker"
echo "     (hoặc chạy: newgrp docker)"
echo "  2. Clone source code vào ${DEPLOY_DIR} (bỏ qua nếu đã clone):"
echo "     git clone https://github.com/ThanhPhuocIT3905/find-work.git ${DEPLOY_DIR}"
echo "     sudo chown -R \$USER:\$USER ${DEPLOY_DIR}"
echo "  3. Tạo file môi trường:"
echo "     cd ${DEPLOY_DIR} && cp .env.production.example .env && nano .env"
echo "  4. Chạy: bash scripts/render-nginx.sh && bash scripts/deploy.sh"
echo "  5. Cấu hình HTTPS: sudo DOMAIN=your-domain.com EMAIL=you@example.com bash scripts/init-letsencrypt.sh"
echo "============================================================"
