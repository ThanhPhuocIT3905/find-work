# Triển khai FindWork lên VPS / AWS EC2

Tài liệu này hướng dẫn triển khai toàn bộ hệ thống FindWork bằng Docker Compose trên Ubuntu Server (AWS EC2 hoặc VPS), bao gồm Nginx, HTTPS, CI/CD, backup và monitoring.

---

## 1. Kiến trúc triển khai

```text
Internet
   │
   ▼
[Nginx :80/:443]  ← domain + Let's Encrypt
   ├── /        → [frontend :3000]  Next.js standalone
   └── /api/    → [backend  :8080]  Spring Boot
                       │
                       ├── PostgreSQL (Supabase hoặc container postgres)
                       ├── Supabase Storage
                       └── Gemini / AI fallback
```

- Chỉ Nginx mở port 80/443 ra ngoài.
- Backend/frontend chỉ `expose` trong mạng Docker `findwork`.
- Database khuyến nghị dùng Supabase (managed) để giảm rủi ro mất dữ liệu.
- Có thể dùng PostgreSQL tự host bằng profile `selfhosted-db`.

---

## 2. Chuẩn bị trên AWS EC2

### 2.1. Tạo EC2 instance

| Thuộc tính | Giá trị đề xuất |
|---|---|
| AMI | Ubuntu Server 22.04 LTS (hoặc 24.04 LTS) |
| Instance type | `t3.micro` (học tập) hoặc `t3.small` (ổn định hơn) |
| Region | `ap-southeast-1` (Singapore) |
| Storage | 20–30 GB gp3 |
| Key Pair | Tạo mới, tải file `.pem` và giữ an toàn |
| Elastic IP | Gán để IP không đổi khi restart |

> `t3.micro` có 1 vCPU / 1 GB RAM. Script `setup-ubuntu.sh` tự tạo swap 2GB để tránh OOM khi build.

### 2.2. Security Group

| Type | Port | Source | Mục đích |
|---|---|---|---|
| SSH | 22 | My IP | Quản trị |
| HTTP | 80 | 0.0.0.0/0 | Let's Encrypt + chuyển hướng HTTPS |
| HTTPS | 443 | 0.0.0.0/0 | Truy cập web |

Không mở 3000, 8080, 5432 ra Internet.

### 2.3. DNS

Tạo bản ghi:

| Type | Name | Value |
|---|---|---|
| A | `findworkvn.viuphuthien.id.vn` | Elastic IP của EC2 |
| A | `api.findworkvn.viuphuthien.id.vn` (nếu tách API) | Elastic IP |

Nếu dùng cùng một domain cho cả frontend và API qua Nginx, chỉ cần bản ghi A cho domain chính.

### 2.4. SSH từ Windows

```powershell
icacls "C:\path\findwork.pem" /inheritance:r
icacls "C:\path\findwork.pem" /grant:r "$($env:USERNAME):(R)"
ssh -i "C:\path\findwork.pem" ubuntu@<ELASTIC_IP>
```

---

## 3. Cài đặt server

```bash
sudo apt-get update
sudo apt-get install -y git
git clone https://github.com/ThanhPhuocIT3905/find-work.git /opt/findwork
cd /opt/findwork
sudo bash scripts/setup-ubuntu.sh
```

Script sẽ:
- Cài Docker Engine + Docker Compose plugin.
- Bật Docker.
- Thêm user vào group `docker`.
- Cấu hình UFW (22, 80, 443).
- Tạo `/opt/findwork/nginx/certbot`, `/opt/findwork/backups`.
- Tạo swap 2GB nếu RAM thấp.

Sau khi chạy, đăng xuất/đăng nhập lại (hoặc `newgrp docker`) để dùng Docker không cần sudo.

---

## 4. Cấu hình môi trường

```bash
cd /opt/findwork
cp .env.production.example .env
nano .env
```

Các biến bắt buộc:

| Biến | Ghi chú |
|---|---|
| `SPRING_DATASOURCE_URL` | JDBC URL PostgreSQL |
| `SPRING_DATASOURCE_USERNAME` | User DB |
| `SPRING_DATASOURCE_PASSWORD` | Mật khẩu DB |
| `JWT_SECRET` | Tạo bằng `openssl rand -hex 32` |
| `APP_CORS_ALLOWED_ORIGINS` | Domain frontend |
| `APP_PUBLIC_BASE_URL` | Địa chỉ công khai của backend, ví dụ `https://api.findworkvn.viuphuthien.id.vn` (dùng để tạo URL file media) |
| `BACKEND_IMAGE` | Image GHCR backend |
| `FRONTEND_IMAGE` | Image GHCR frontend |
| `DOMAIN` | Domain chính |
| `LETSENCRYPT_EMAIL` | Email cấp chứng chỉ |

Tạo JWT secret:

```bash
openssl rand -hex 32
```

> Không commit `.env`. File này đã nằm trong `.gitignore`.

### 4.1. Dùng Supabase (khuyến nghị)

Lấy connection string trong Supabase Dashboard → Connect → Direct hoặc Session pooler. Với `pg_dump`, nên dùng cổng `5432` (direct), không dùng transaction pooler `6543`.

### 4.2. Dùng PostgreSQL tự host

```bash
docker compose --profile selfhosted-db up -d postgres
```

Trong `.env`:

```env
SPRING_DATASOURCE_URL=jdbc:postgresql://postgres:5432/findwork_db
SPRING_DATASOURCE_USERNAME=findwork
SPRING_DATASOURCE_PASSWORD=change-me
SPRING_JPA_HIBERNATE_DDL_AUTO=update
```

Lần chạy đầu dùng `update` để Hibernate tạo schema; sau khi ổn định đổi lại `validate`.

### 4.3. URL file media (avatar, logo, banner, CV)

Backend tạo URL file theo thứ tự ưu tiên:

1. `R2_PUBLIC_URL` nếu dùng Cloudflare R2 có domain công khai.
2. `APP_PUBLIC_BASE_URL` nếu dùng endpoint `/api/public/files/...` của backend.
3. Request context (khi chạy local, không cấu hình gì).

Ở production **bắt buộc** đặt:

```env
APP_PUBLIC_BASE_URL=https://api.findworkvn.viuphuthien.id.vn
```

Nếu thiếu biến này (hoặc dữ liệu cũ được tạo khi chạy local), database có thể
chứa URL `http://localhost:8080/...`. Chạy migration một lần để sửa dữ liệu cũ:

```bash
psql "$DATABASE_URL" -f docs/migrations/2026-11-13_fix_localhost_media_urls.sql
```

Sau khi cập nhật code và biến môi trường, khởi động lại backend:

```bash
docker compose -f docker-compose.prod.yml up -d --build backend
```

---

## 5. Deploy lần đầu

```bash
cd /opt/findwork
bash scripts/render-nginx.sh
bash scripts/deploy.sh
```

`deploy.sh` sẽ:
1. Lưu image hiện tại để rollback.
2. Pull image mới từ GHCR.
3. Khởi động stack.
4. Chờ health check backend/frontend/nginx.
5. Gọi `/health` và `/api/health`.
6. Rollback nếu thất bại.

Kiểm tra:

```bash
docker compose -f docker-compose.prod.yml ps
curl -i http://localhost/health
curl -i http://localhost/api/health
```

Nếu dùng CI/CD, bước này sẽ do GitHub Actions thực hiện.

---

## 6. Bật HTTPS với Let's Encrypt

Điều kiện:
- Domain đã trỏ về IP server.
- Port 80 mở.
- Stack đang chạy.

```bash
cd /opt/findwork
sudo DOMAIN=findworkvn.viuphuthien.id.vn \
     EMAIL=you@example.com \
     bash scripts/init-letsencrypt.sh
```

Script sẽ:
1. Render cấu hình HTTP để làm ACME challenge.
2. Khởi động Nginx.
3. Gọi Certbot (webroot).
4. Render cấu hình HTTPS.
5. `nginx -t` và reload.

Kiểm tra:

```bash
curl -I https://findworkvn.viuphuthien.id.vn/health
BASE_URL=https://findworkvn.viuphuthien.id.vn bash scripts/smoke-test.sh
```

Gia hạn:
- Service `certbot` trong `docker-compose.prod.yml` chạy `certbot renew` mỗi 12 giờ.
- Thêm cron reload Nginx:

```bash
crontab -e
```

```cron
0 3 * * * cd /opt/findwork && docker compose -f docker-compose.prod.yml exec -T nginx nginx -s reload >> /var/log/findwork-nginx-reload.log 2>&1
```

---

## 7. CI/CD với GitHub Actions

### 7.1. Secrets

Vào GitHub → Settings → Secrets and variables → Actions:

| Secret | Giá trị |
|---|---|
| `VPS_HOST` | Elastic IP / domain server |
| `VPS_USER` | `ubuntu` |
| `VPS_PORT` | `22` |
| `VPS_SSH_KEY` | Nội dung private key `.pem` |
| `DEPLOY_PATH` | `/opt/findwork` |

### 7.2. Variables

| Variable | Giá trị |
|---|---|
| `NEXT_PUBLIC_API_URL` | `/api` (nếu cùng domain) hoặc URL API đầy đủ |

### 7.3. Luồng deploy

1. Push/merge vào `main`.
2. `ci.yml` build/test.
3. `deploy.yml` build image, push GHCR với tag `SHA` + `latest`.
4. SSH vào server:
   - `git fetch/reset` để cập nhật compose/nginx/scripts.
   - Login GHCR.
   - Export `BACKEND_IMAGE`, `FRONTEND_IMAGE` theo tag SHA.
   - Chạy `scripts/deploy.sh`.
5. Health check + rollback tự động nếu lỗi.

### 7.4. Rollback

Chạy workflow `Rollback`, nhập tag SHA cần quay lại. Hoặc thủ công:

```bash
cd /opt/findwork
export BACKEND_IMAGE=ghcr.io/thanhphuocit3905/find-work-backend:<sha>
export FRONTEND_IMAGE=ghcr.io/thanhphuocit3905/find-work-frontend:<sha>
bash scripts/deploy.sh
```

---

## 8. Backup và restore

### 8.1. Backup

```bash
cd /opt/findwork
bash scripts/backup-db.sh
```

File lưu tại `backups/findwork_YYYYMMDD_HHMMSS.dump`.

Cron hằng ngày:

```cron
0 2 * * * cd /opt/findwork && BACKUP_DIR=/opt/findwork/backups bash scripts/backup-db.sh >> /opt/findwork/backups/backup.log 2>&1
```

### 8.2. Restore

```bash
bash scripts/restore-db.sh backups/findwork_20260101_020000.dump
```

Nhập `YES` để xác nhận. Script dùng `pg_restore --clean --if-exists`.

### 8.3. Restore từ file `.sql` (bản dump của Supabase)

Repo có sẵn `findwork_supabase_backup.sql`. File này chứa hai cột kiểu `text[]`
(`jobs.skills`, `seeker_profiles.skills`) và phải dùng cú pháp mảng của PostgreSQL
`{"Java","Spring Boot"}`, không phải cú pháp JSON `["Java","Spring Boot"]`.
Bản dump cũ ghi theo JSON nên `psql` báo lỗi
`malformed array literal` và **toàn bộ bảng jobs bị mất** (giao diện hiện 0 tin).

File hiện tại đã được sửa sẵn, restore trực tiếp được:

```bash
docker exec -i findwork_test_db psql -U postgres -d findwork_db -q -f /tmp/backup.sql
```

Nếu gặp lại lỗi này với một bản dump khác, cần chuyển các giá trị dạng
`'["Java","Spring Boot"]'` thành `'{"Java","Spring Boot"}'` **trước khi** restore
(chỉ áp dụng cho cột kiểu `text[]`), rồi kiểm tra lại số dòng:

```bash
docker exec -i <container> psql -U <user> -d <db> -c \
  "SELECT count(*) AS jobs FROM jobs; SELECT count(*) AS profiles FROM seeker_profiles;"
```

### 8.4. Migration: công ty chưa có chủ sở hữu

Tính năng nhập tin từ URL cho phép admin tạo nhanh công ty khi công ty đó chưa
có trong hệ thống. Công ty này chưa gắn tài khoản nhà tuyển dụng nên cột
`companies.user_id` phải cho phép `NULL`.

Chạy một lần trên database thật (Supabase hoặc PostgreSQL trên VPS):

```bash
psql "$DATABASE_URL" -f docs/migrations/2026-11-12_companies_user_nullable.sql
```

Câu lệnh an toàn khi chạy lặp lại:

```sql
ALTER TABLE public.companies ALTER COLUMN user_id DROP NOT NULL;
```

Sau đó kiểm tra:

```sql
SELECT count(*) FROM companies WHERE user_id IS NULL;
```

Tính năng gán chủ sở hữu và nhận công ty (claim) **không cần migration mới**:

- Admin gán chủ sở hữu → cập nhật `companies.user_id`, `is_verified = true`.
- Recruiter nhận công ty chưa có chủ → nếu email khớp tên miền website thì gán
  ngay; nếu không, yêu cầu được lưu tạm trong cột `companies.verification_note`
  (đã có sẵn, kiểu `TEXT`) với tiền tố `[CLAIM_REQUEST]`.
- Admin duyệt claim → gán `user_id`, `is_verified = true`, xoá ghi chú claim.
- Admin từ chối claim → xoá ghi chú claim, giữ nguyên `user_id = NULL`.

Kiểm tra nhanh các yêu cầu đang chờ:

```sql
SELECT id, name, verification_note
FROM companies
WHERE verification_note LIKE '[CLAIM_REQUEST]%';
```

---

## 9. Monitoring

```bash
cd /opt/findwork
docker compose -f monitoring/docker-compose.monitoring.yml up -d
```

Truy cập qua SSH tunnel:

```bash
ssh -L 3002:127.0.0.1:3002 -L 9090:127.0.0.1:9090 ubuntu@<IP>
```

- Grafana: `http://localhost:3002`
- Prometheus: `http://localhost:9090`

Chi tiết: [MONITORING.md](MONITORING.md).

---

## 10. Vận hành

### 10.1. Xem log

```bash
docker compose -f docker-compose.prod.yml logs -f backend
docker compose -f docker-compose.prod.yml logs -f frontend
docker compose -f docker-compose.prod.yml logs -f nginx
```

### 10.2. Restart

```bash
docker compose -f docker-compose.prod.yml restart backend
```

### 10.3. Kiểm tra tài nguyên

```bash
docker stats
df -h
free -m
```

### 10.4. Dọn dẹp

```bash
docker system prune -f
docker image prune -f
```

---

## 11. Troubleshooting

| Triệu chứng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| Nginx 502 | Backend chưa healthy | `docker compose logs backend`, kiểm tra DB |
| Nginx 404 toàn bộ | Chưa render `nginx/conf.d/default.conf` | Chạy `bash scripts/render-nginx.sh` |
| Backend không start | Thiếu `JWT_SECRET` / DB sai | Kiểm tra `.env`, `docker compose logs backend` |
| Frontend gọi API sai | `NEXT_PUBLIC_API_URL` nhúng lúc build | Sửa build arg, build lại image |
| SSL lỗi | Domain chưa trỏ đúng IP / port 80 chưa mở | Kiểm tra DNS, Security Group, UFW |
| Hết RAM khi build | t3.micro 1GB | Tăng swap hoặc build trên CI rồi pull image |
| `pg_dump` lỗi | Dùng pooler 6543 | Dùng direct port 5432 |

---

## 12. Checklist sau triển khai

- [ ] `docker compose ps` tất cả service `healthy`.
- [ ] `curl /health` trả 200.
- [ ] `curl /api/health` trả 200 và `database: UP`.
- [ ] Trang chủ, đăng nhập, tìm việc hoạt động.
- [ ] Upload CV thành công.
- [ ] HTTPS có chứng chỉ hợp lệ.
- [ ] CI/CD chạy thành công khi push `main`.
- [ ] Backup chạy được.
- [ ] Grafana hiển thị dữ liệu.
- [ ] Rollback đã được thử ít nhất một lần.
