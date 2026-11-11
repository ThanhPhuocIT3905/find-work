# CI/CD với GitHub Actions

## 1. Mục tiêu

- Mỗi pull request: kiểm tra code, build, build Docker image.
- Mỗi push/merge vào `main`: build image, push GHCR, deploy production, health check, rollback nếu lỗi.
- Có thể rollback thủ công về image tag cũ.

## 2. Sơ đồ pipeline

```text
PR / push
   │
   ├── CI (ci.yml)
   │     ├── Backend: mvn package (Java 21)
   │     ├── Frontend: npm ci → lint → tsc → next build
   │     ├── Docker: build backend/frontend image
   │     └── Trivy: quét lỗ hổng (báo cáo)
   │
   └── Push main
         └── CD (deploy.yml)
               ├── Build & push image lên GHCR (tag SHA + latest)
               └── SSH deploy
                     ├── git fetch/reset
                     ├── docker login GHCR
                     ├── export image tag
                     ├── scripts/deploy.sh
                     │     ├── pull image
                     │     ├── render nginx
                     │     ├── compose up
                     │     ├── health check
                     │     └── rollback nếu lỗi
                     └── smoke test
```

## 3. Workflows

### 3.1. `ci.yml`

Kích hoạt:
- `pull_request` vào `main`, `viu-branch`.
- `push` vào `main`, `viu-branch`.
- Chạy tay.

Jobs:
| Job | Nội dung |
|---|---|
| `backend` | Setup Java 21, cache Maven, `mvn -B -ntp -DskipTests package`, upload JAR |
| `frontend` | Setup Node 22, `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm run build` |
| `docker` | Build backend/frontend image với Buildx cache |
| `security` | Trivy quét filesystem, `exit-code: 0` (không chặn) |

> Test backend yêu cầu PostgreSQL thật nên CI hiện compile test và bỏ qua chạy runtime test. Có thể bổ sung Testcontainers sau.

### 3.2. `deploy.yml`

Kích hoạt:
- Push vào `main`.
- Chạy tay.

Bước:
1. Checkout.
2. Tạo tag từ 12 ký tự đầu commit SHA.
3. Login GHCR bằng `GITHUB_TOKEN`.
4. Build & push:
   - `ghcr.io/<owner>/<repo>-backend:<sha>`
   - `ghcr.io/<owner>/<repo>-backend:latest`
   - Tương tự frontend.
5. SSH deploy:
   - `git fetch origin main && git reset --hard origin/main`.
   - `docker login ghcr.io`.
   - Export `BACKEND_IMAGE`, `FRONTEND_IMAGE`.
   - `bash scripts/deploy.sh`.

### 3.3. `rollback.yml`

Chạy tay, nhập `tag` (12 ký tự SHA). Workflow deploy lại đúng image tag đó.

## 4. Secrets & Variables

### Secrets

| Tên | Mô tả |
|---|---|
| `VPS_HOST` | IP/domain server |
| `VPS_USER` | User SSH |
| `VPS_PORT` | Port SSH (mặc định 22) |
| `VPS_SSH_KEY` | Private key SSH |
| `DEPLOY_PATH` | Thư mục source trên server |

### Variables

| Tên | Mô tả |
|---|---|
| `NEXT_PUBLIC_API_URL` | API URL nhúng lúc build (mặc định `/api`) |

### Lưu ý GHCR

- `GITHUB_TOKEN` có quyền `packages: write` nhờ `permissions` trong workflow.
- Image mặc định private. Nếu muốn public, vào Packages → Package settings → Change visibility.
- Server cần login GHCR mỗi lần deploy (workflow đã làm).

## 5. Branch strategy

| Branch | Mục đích |
|---|---|
| `main` | Production, tự động deploy |
| `viu-branch` | Phát triển, chạy CI |
| `feature/*` | Tính năng, tạo PR vào `main`/`viu-branch` |

Khuyến nghị bật branch protection cho `main`:
- Require pull request.
- Require status checks: `Backend`, `Frontend`, `Docker`.
- Require branches up to date.

## 6. Rollback

### Tự động
`scripts/deploy.sh` lưu image hiện tại trước khi deploy. Nếu health check thất bại, tự động chạy lại image cũ.

### Thủ công
```bash
cd /opt/findwork
export BACKEND_IMAGE=ghcr.io/thanhphuocit3905/find-work-backend:<sha>
export FRONTEND_IMAGE=ghcr.io/thanhphuocit3905/find-work-frontend:<sha>
bash scripts/deploy.sh
```

Hoặc chạy workflow `Rollback`.

## 7. Kiểm tra pipeline

- GitHub → Actions → chọn workflow → xem log từng job.
- Nếu deploy fail:
  - Kiểm tra secret `VPS_*`.
  - SSH thủ công vào server, chạy `docker compose -f docker-compose.prod.yml ps`.
  - Xem log: `docker compose -f docker-compose.prod.yml logs --tail=100`.
- Nếu image pull lỗi: kiểm tra quyền package và `docker login`.

## 8. Chi phí & tối ưu

- GitHub Actions miễn phí 2.000 phút/tháng cho repo private.
- Dùng cache Maven/npm/Buildx (`type=gha`) để giảm thời gian.
- Chỉ build/push khi push `main`; PR chỉ build kiểm tra.
- Có thể thêm `paths-ignore` cho `docs/**`, `*.md` để bỏ qua CI không cần thiết.
