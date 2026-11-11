# FindWork - Nền tảng tuyển dụng tích hợp AI

[![CI](https://github.com/ThanhPhuocIT3905/find-work/actions/workflows/ci.yml/badge.svg)](https://github.com/ThanhPhuocIT3905/find-work/actions/workflows/ci.yml)
[![CD](https://github.com/ThanhPhuocIT3905/find-work/actions/workflows/deploy.yml/badge.svg)](https://github.com/ThanhPhuocIT3905/find-work/actions/workflows/deploy.yml)

FindWork là hệ thống web fullstack gồm cổng ứng viên, cổng nhà tuyển dụng (ATS) và trang quản trị, tích hợp các công cụ AI hỗ trợ viết CV, viết thư xin việc, phân tích JD, luyện phỏng vấn và tư vấn nghề nghiệp.

Dự án được triển khai theo quy trình DevOps: Docker hóa toàn bộ dịch vụ, Nginx làm reverse proxy, GitHub Actions cho CI/CD, health check, backup và monitoring.

---

## 1. Tính năng chính

### Ứng viên
- Tìm kiếm, lọc việc làm theo từ khóa, địa điểm, ngành nghề, kỹ năng, mức lương.
- Tạo và quản lý nhiều CV, 45+ mẫu CV, xuất PDF/DOCX.
- Công cụ AI: tạo CV, tối ưu CV theo JD, viết thư xin việc, kiểm tra ATS, luyện phỏng vấn, tính lương, lộ trình học tập.
- Ứng tuyển, theo dõi trạng thái đơn, lưu việc làm, tạo thông báo việc làm.
- Trợ lý AI hội thoại.

### Nhà tuyển dụng (Employer Portal / ATS)
- Dashboard thống kê, biểu đồ, ứng viên mới, tin sắp hết hạn, lịch phỏng vấn.
- Quản lý tin tuyển dụng, ứng viên (bảng + kanban), CV/thư xin việc, ghi chú nội bộ, yêu thích.
- Tìm kiếm ứng viên theo tên/kỹ năng/vị trí (tôn trọng quyền riêng tư).
- Quản lý lịch phỏng vấn: tạo/sửa/hủy, hình thức, địa điểm/link, kết quả.
- Báo cáo theo khoảng thời gian, xuất CSV.
- Hồ sơ công ty mở rộng, xác minh, đội ngũ, cài đặt tài khoản.
- Bộ công cụ AI tuyển dụng: tạo JD, sàng lọc ứng viên, tạo câu hỏi phỏng vấn, tìm kiếm nhân tài.

### Quản trị
- Quản lý người dùng, công ty, tin tuyển dụng, kiểm duyệt nội dung, thống kê AI.

---

## 2. Công nghệ sử dụng

| Thành phần | Công nghệ | Phiên bản |
|---|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS | Next 16.4.2, React 19.3 |
| State/Data | TanStack Query, Axios, React Hook Form, Zod | — |
| Backend | Spring Boot, Spring Security, Spring Data JPA | Spring Boot 4.1.1, Java 21 |
| Database | PostgreSQL (Supabase hoặc self-hosted) | PostgreSQL 17 |
| Auth | JWT (JJWT), BCrypt | — |
| Storage | Supabase Storage | — |
| AI | Gemini API + fallback OpenAI-compatible | — |
| Container | Docker, Docker Compose | Docker 28+, Compose v2 |
| Reverse proxy | Nginx | 1.27 Alpine |
| CI/CD | GitHub Actions, GHCR | — |
| Monitoring | Prometheus, Grafana, Node Exporter, cAdvisor, Blackbox Exporter | — |

---

## 3. Kiến trúc hệ thống

```mermaid
flowchart LR
    U[Người dùng] -->|HTTP/HTTPS| N[Nginx Reverse Proxy]
    N -->|/| F[Next.js Frontend :3000]
    N -->|/api/| B[Spring Boot Backend :8080]
    B -->|JPA/JDBC| DB[(PostgreSQL)]
    B -->|Upload file| S[Supabase Storage]
    B -->|AI API| AI[Gemini / Fallback]
    F -->|REST API| N
    P[Prometheus] -->|scrape| N
    P -->|scrape| B
    P -->|scrape| NE[Node Exporter / cAdvisor]
    G[Grafana] --> P
```

- **Nginx** là điểm vào duy nhất, phục vụ frontend, chuyển tiếp `/api/` sang backend, nén gzip, cache static, giới hạn request và thêm security headers.
- **Frontend** build dạng `standalone` để image production gọn nhẹ.
- **Backend** chạy JRE 21 Alpine, user không phải root, có health check `/api/health`.
- **Database** có thể dùng Supabase (khuyến nghị) hoặc PostgreSQL tự host trong Docker Compose.
- **CI/CD** build image, push lên GHCR và deploy lên VPS/EC2 qua SSH.

---

## 4. Cấu trúc thư mục

```text
find-work/
├── backend/                    # Spring Boot API
│   ├── src/main/java/...       # controller, service, entity, security
│   ├── src/main/resources/     # application.yml, application-*.yml
│   ├── Dockerfile              # multi-stage Maven -> JRE Alpine
│   └── .dockerignore
├── frontend/                   # Next.js App Router
│   ├── src/app/                # pages, layouts, route handlers
│   ├── src/components/         # UI components
│   ├── src/lib/                # API client, templates, utils
│   ├── Dockerfile              # multi-stage Node -> standalone
│   └── .dockerignore
├── nginx/
│   ├── conf.d/                 # cấu hình Nginx dùng chung
│   ├── snippets/               # location dùng chung HTTP/HTTPS
│   └── templates/              # template HTTP/SSL
├── monitoring/                 # Prometheus + Grafana stack
├── scripts/                    # setup, deploy, backup, SSL, smoke test
├── docs/                       # tài liệu triển khai, CI/CD, kiến trúc
├── .github/workflows/          # CI, CD, rollback
├── docker-compose.yml          # full stack local/self-hosted
├── docker-compose.prod.yml     # production dùng image GHCR
├── .env.example                # mẫu biến môi trường local
└── .env.production.example     # mẫu biến môi trường production
```

---

## 5. Chạy local

### 5.1. Yêu cầu
- Java 21+
- Node.js 22+
- PostgreSQL 15+ (hoặc dùng Supabase)
- Docker Desktop (nếu chạy bằng container)

### 5.2. Backend

```bash
cd backend
cp .env.example .env
# Điền SPRING_DATASOURCE_*, JWT_SECRET, SUPABASE_SERVICE_KEY, GEMINI_API_KEY...
./mvnw spring-boot:run
```

Backend chạy tại `http://localhost:8080`. Kiểm tra:

```bash
curl http://localhost:8080/api/health
```

### 5.3. Frontend

```bash
cd frontend
cp .env.example .env.local   # nếu có
# NEXT_PUBLIC_API_URL=http://localhost:8080/api
npm install
npm run dev
```

Frontend chạy tại `http://localhost:3000` (hoặc 3001 nếu 3000 bận).

### 5.4. Chạy toàn bộ bằng Docker Compose

```bash
cp .env.example .env
# Điền các biến bắt buộc
bash scripts/render-nginx.sh
docker compose up -d --build
```

Mở `http://localhost`.

---

## 6. CI/CD với GitHub Actions

| Workflow | Kích hoạt | Nội dung |
|---|---|---|
| `ci.yml` | Pull request, push lên `main`/`viu-branch` | Build backend, lint/typecheck/build frontend, build Docker image, quét Trivy |
| `deploy.yml` | Push lên `main`, chạy tay | Build & push image lên GHCR, SSH deploy lên VPS/EC2, health check + rollback |
| `rollback.yml` | Chạy tay | Deploy lại image tag cũ |

### Secrets cần cấu hình

| Secret | Mô tả |
|---|---|
| `VPS_HOST` | IP hoặc domain server |
| `VPS_USER` | User SSH (ví dụ `ubuntu`) |
| `VPS_PORT` | Cổng SSH (mặc định 22) |
| `VPS_SSH_KEY` | Private key SSH |
| `DEPLOY_PATH` | Thư mục source trên server (ví dụ `/opt/findwork`) |

### Variables (không bắt buộc)

| Variable | Mô tả |
|---|---|
| `NEXT_PUBLIC_API_URL` | API URL nhúng vào frontend khi build (mặc định `/api`) |

Chi tiết: [docs/CI-CD.md](docs/CI-CD.md).

---

## 7. Triển khai production

Quy trình tóm tắt:

```bash
# Trên server Ubuntu 22.04/24.04
git clone https://github.com/ThanhPhuocIT3905/find-work.git /opt/findwork
cd /opt/findwork
sudo bash scripts/setup-ubuntu.sh
sudo chown -R "$USER":"$USER" /opt/findwork
cp .env.production.example .env
nano .env

# Deploy lần đầu
bash scripts/render-nginx.sh
bash scripts/deploy.sh

# Bật HTTPS
sudo DOMAIN=findworkvn.viuphuthien.id.vn EMAIL=you@example.com \
     bash scripts/init-letsencrypt.sh

# Kiểm tra
BASE_URL=https://findworkvn.viuphuthien.id.vn bash scripts/smoke-test.sh
```

Chi tiết từng bước (AWS EC2, Security Group, Key Pair, DNS, SSL, rollback, backup): [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

---

## 8. Monitoring

```bash
docker compose -f monitoring/docker-compose.monitoring.yml up -d
```

- Prometheus: `http://127.0.0.1:9090`
- Grafana: `http://127.0.0.1:3002` (admin / mật khẩu trong `GRAFANA_ADMIN_PASSWORD`)

Dashboard `FindWork - Tổng quan hệ thống` được provision tự động.

Chi tiết: [docs/MONITORING.md](docs/MONITORING.md).

---

## 9. Scripts

| Script | Chức năng |
|---|---|
| `scripts/setup-ubuntu.sh` | Cài Docker, Compose, UFW, swap, tạo thư mục deploy |
| `scripts/render-nginx.sh` | Render Nginx HTTP/HTTPS từ template |
| `scripts/deploy.sh` | Pull image, deploy, health check, rollback |
| `scripts/init-letsencrypt.sh` | Cấp chứng chỉ Let's Encrypt, bật HTTPS |
| `scripts/backup-db.sh` | Backup PostgreSQL bằng `pg_dump` |
| `scripts/restore-db.sh` | Restore PostgreSQL bằng `pg_restore` |
| `scripts/smoke-test.sh` | Kiểm tra nhanh các endpoint sau deploy |

---

## 10. Bảo mật

- Không hard-code secret trong source; dùng biến môi trường (`.env`, GitHub Secrets).
- Backend chạy user không phải root trong container.
- Nginx thêm security headers, giới hạn request, chặn truy cập `/nginx_status` từ ngoài.
- JWT secret bắt buộc truyền qua `JWT_SECRET`.
- CORS chỉ cho phép domain cụ thể.
- HTTPS bật HSTS sau khi cấp chứng chỉ.
- CI quét lỗ hổng bằng Trivy (báo cáo, không chặn).

---

## 11. Tài liệu

- [Kiến trúc hệ thống](docs/ARCHITECTURE.md)
- [Triển khai production](docs/DEPLOYMENT.md)
- [CI/CD](docs/CI-CD.md)
- [Monitoring](docs/MONITORING.md)
- [Đối chiếu yêu cầu báo cáo DevOps](docs/DEVOPS-CHECKLIST.md)

---

## 12. Ghi chú về môi trường triển khai thực tế

Dự án đang có hai phương án:

1. **Phương án đang dùng**: frontend có thể deploy trên Vercel, backend + PostgreSQL trên VPS có domain riêng (`api.findworkvn.viuphuthien.id.vn`).
2. **Phương án môn học DevOps**: triển khai toàn bộ stack bằng Docker Compose trên **AWS EC2 Ubuntu** theo tài liệu `docs/DEPLOYMENT.md`. Toàn bộ script, Dockerfile, Nginx, CI/CD đã sẵn sàng cho phương án này.

Các phần cần làm thủ công trên AWS (tạo tài khoản, EC2 instance, Security Group, Key Pair, DNS) được hướng dẫn chi tiết trong tài liệu triển khai.
