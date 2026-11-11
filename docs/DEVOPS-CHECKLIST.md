# Đối chiếu yêu cầu báo cáo DevOps với hệ thống FindWork

Tài liệu này đối chiếu từng mục trong file báo cáo mẫu (DevOps - Đại học Đông Á) với những gì dự án FindWork đã có, phần đã bổ sung và phần cần làm thủ công.

## 1. Bảng tổng hợp

| Mục trong báo cáo mẫu | Yêu cầu | Trạng thái FindWork | Minh chứng |
|---|---|---|---|
| Cơ sở lý thuyết DevOps | Trình bày khái niệm, mục tiêu, Dev vs Ops | Đã có nội dung, không cần code | `docs/ARCHITECTURE.md` |
| Linux/Ubuntu Server | Cài đặt, lệnh cơ bản | Đã có script tự động | `scripts/setup-ubuntu.sh` |
| Docker/Containerization | Dockerfile cho frontend/backend | Đã có, multi-stage, non-root | `backend/Dockerfile`, `frontend/Dockerfile` |
| Docker Compose | Điều phối nhiều service | Đã có bản local + production | `docker-compose.yml`, `docker-compose.prod.yml` |
| Nginx Reverse Proxy | Phục vụ frontend, proxy `/api`, SPA fallback | Đã có cấu hình đầy đủ | `nginx/templates/*.conf`, `nginx/snippets/*` |
| AWS EC2 | AMI, instance, key pair, security group | Có hướng dẫn + script; **cần tạo tài nguyên AWS thủ công** | `docs/DEPLOYMENT.md` mục 2 |
| CI/CD GitHub Actions | Build, test, deploy tự động | Đã có CI, CD, rollback | `.github/workflows/*.yml` |
| HTTPS/SSL | Let's Encrypt | Đã có script tự động | `scripts/init-letsencrypt.sh` |
| Health check | Kiểm tra sống/chết | Đã có endpoint + Docker healthcheck | `HealthController.java`, compose |
| Backup/Restore | Sao lưu DB | Đã có script | `scripts/backup-db.sh`, `restore-db.sh` |
| Rollback | Quay lại phiên bản cũ | Đã có tự động + workflow | `scripts/deploy.sh`, `rollback.yml` |
| Monitoring | Prometheus/Grafana | Đã có stack + dashboard | `monitoring/` |
| Bảo mật secret | Không hard-code | Đã tách ra biến môi trường | `application.yml`, `.env.example` |
| Logging | Log container | Có log rotation + hướng dẫn | compose, docs |
| Tài liệu vận hành | Hướng dẫn deploy | Đã có | `docs/DEPLOYMENT.md` |

## 2. Những phần đã bổ sung vào hệ thống

### 2.1. CI/CD
- `ci.yml`: build backend, lint/typecheck/build frontend, build Docker image, quét Trivy.
- `deploy.yml`: build & push GHCR, SSH deploy, health check, rollback.
- `rollback.yml`: rollback theo tag.
- `dependabot.yml`: cập nhật dependency hàng tuần.

### 2.2. Nginx
- Cấu hình HTTP/HTTPS, proxy `/api/`, cache static, gzip, security headers.
- Giới hạn request login/register, giới hạn kết nối.
- `stub_status` cho Prometheus.
- Template HTTP/SSL + script render.

### 2.3. Docker
- Backend multi-stage Maven → JRE Alpine, non-root, healthcheck.
- Frontend multi-stage Node → standalone, non-root, healthcheck.
- `.dockerignore` cho cả hai.
- Compose có network, healthcheck, log rotation, resource limits, profile PostgreSQL self-hosted.
- Compose production dùng image GHCR, không build trên server.

### 2.4. Vận hành
- `setup-ubuntu.sh`: cài Docker, UFW, swap.
- `deploy.sh`: pull, deploy, health check, rollback.
- `init-letsencrypt.sh`: cấp SSL tự động.
- `backup-db.sh`, `restore-db.sh`.
- `smoke-test.sh`.
- Monitoring stack + dashboard.

### 2.5. Bảo mật
- Bỏ hard-code JWT secret, Supabase key, DB password khỏi source.
- `JWT_SECRET` bắt buộc từ môi trường.
- CORS whitelist.
- Backend chạy non-root.
- Nginx security headers, HSTS khi HTTPS.
- Health endpoint công khai nhưng không lộ thông tin nhạy cảm.

## 3. Những phần cần làm thủ công (không thể tự động hoàn toàn)

| Phần | Lý do | Hướng dẫn |
|---|---|---|
| Tạo tài khoản AWS | Cần thông tin thanh toán/định danh | `docs/DEPLOYMENT.md` mục 2 |
| Tạo EC2 instance, Key Pair, Security Group | Thao tác trên AWS Console | `docs/DEPLOYMENT.md` mục 2 |
| Trỏ DNS domain | Cần quyền quản trị domain | `docs/DEPLOYMENT.md` mục 2.3 |
| Cấu hình GitHub Secrets | Cần quyền admin repo | `docs/CI-CD.md` mục 4 |
| Chạy Certbot lần đầu | Cần domain đã trỏ đúng IP | `docs/DEPLOYMENT.md` mục 6 |
| Đổi mật khẩu Grafana | Cần quyết định vận hành | `docs/MONITORING.md` |
| Bật branch protection | Cần quyền admin repo | `docs/CI-CD.md` mục 5 |

## 4. Khác biệt so với báo cáo mẫu (cần giải thích trong báo cáo)

| Báo cáo mẫu | FindWork | Lý do |
|---|---|---|
| React CRA | Next.js 16 | SSR/SEO, App Router, standalone output |
| Node.js/Express | Spring Boot 4 / Java 21 | Nghiệp vụ lớn, JPA, bảo mật, xuất PDF/DOCX |
| MySQL | PostgreSQL 17 (Supabase) | Managed DB, JSON, full-text, phù hợp cloud |
| Một EC2 + MySQL container | VPS/EC2 + Supabase hoặc PostgreSQL self-hosted | Giảm rủi ro mất dữ liệu, dễ backup |
| Nginx phục vụ build CRA | Nginx proxy Next.js standalone | Next.js cần Node runtime, không chỉ static |
| Frontend/backend 2 repo | Monorepo | Đơn giản CI/CD, version đồng bộ |

## 5. Kết luận

Hệ thống FindWork hiện đã có đầy đủ thành phần DevOps cốt lõi để viết báo cáo:
- Docker hóa toàn bộ.
- Docker Compose orchestration.
- Nginx reverse proxy + HTTPS.
- CI/CD GitHub Actions + GHCR.
- Health check, rollback, backup.
- Monitoring Prometheus/Grafana.
- Tài liệu triển khai AWS EC2/VPS.

Phần còn lại là thao tác tài khoản AWS/DNS/GitHub Secrets, đã có hướng dẫn từng bước.
