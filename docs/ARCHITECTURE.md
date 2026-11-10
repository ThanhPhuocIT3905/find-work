# Kiến trúc hệ thống FindWork

## 1. Tổng quan

FindWork là ứng dụng web fullstack gồm ba phần:

1. **Frontend** Next.js 16 (App Router) phục vụ giao diện ứng viên, nhà tuyển dụng và quản trị.
2. **Backend** Spring Boot 4 cung cấp REST API, xác thực JWT, xử lý nghiệp vụ và xuất file.
3. **PostgreSQL** lưu trữ dữ liệu; **Supabase Storage** lưu file upload; **Gemini API** xử lý AI.

```mermaid
flowchart TB
    subgraph Client
        Browser[Trình duyệt]
    end

    subgraph Edge
        Nginx[Nginx Reverse Proxy\n:80 / :443]
    end

    subgraph App
        FE[Next.js Frontend\n:3000]
        BE[Spring Boot Backend\n:8080]
    end

    subgraph Data
        DB[(PostgreSQL)]
        Storage[Supabase Storage]
    end

    subgraph External
        AI[Gemini / Fallback AI]
    end

    Browser --> Nginx
    Nginx -->|/| FE
    Nginx -->|/api/| BE
    FE -->|REST| Nginx
    BE -->|JPA| DB
    BE -->|Upload| Storage
    BE -->|HTTP| AI
```

## 2. Luồng request

### 2.1. Trang web
1. Người dùng mở domain.
2. Nginx nhận request, chuyển tới `frontend:3000`.
3. Next.js render server-side hoặc client-side, gọi API qua `/api/`.
4. Nginx chuyển `/api/` tới `backend:8080`.
5. Backend xác thực JWT, xử lý nghiệp vụ, trả JSON.

### 2.2. Upload file
1. Frontend gửi `multipart/form-data` tới backend.
2. Backend kiểm tra quyền, kích thước (tối đa 10MB), loại file.
3. Backend upload lên Supabase Storage bucket `findwork-uploads`.
4. Backend lưu URL vào database.

### 2.3. AI
1. Người dùng gọi endpoint AI.
2. Backend kiểm tra hạn mức/quyền, tạo prompt từ dữ liệu thật.
3. Gọi Gemini; nếu lỗi/timeout, chuyển sang nhà cung cấp dự phòng.
4. Trả kết quả, lưu lịch sử nếu cần.

## 3. Backend

### 3.1. Phân lớp
```text
controller  -> nhận request, validate, trả response
service     -> nghiệp vụ, transaction
repository  -> Spring Data JPA
entity      -> ánh xạ bảng
dto         -> request/response
security    -> JWT filter, user details, entry point
config      -> SecurityConfig, CORS, AI properties, seeder
exception   -> xử lý lỗi tập trung
```

### 3.2. Nhóm API chính

| Nhóm | Tiền tố | Quyền |
|---|---|---|
| Auth | `/api/auth/**` | Công khai (login/register), còn lại cần JWT |
| Public | `/api/public/**` | Công khai |
| Candidate | `/api/candidate/**` | `ROLE_CANDIDATE` |
| Tools | `/api/tools/**` | `ROLE_CANDIDATE` |
| CV | `/api/cv/**` | Đã đăng nhập |
| Cover letter | `/api/candidate/cover-letters/**` | `ROLE_CANDIDATE` |
| Recruiter | `/api/recruiter/**` | `ROLE_RECRUITER` |
| Admin | `/api/admin/**` | `ROLE_ADMIN` |
| Storage | `/api/storage/**` | Đã đăng nhập |
| Health | `/api/health/**` | Công khai |

### 3.3. Entity chính

- `User`, `Role`, `SeekerProfile`, `Company`
- `Job`, `JobAlert`
- `Application`, `Interview`
- `Cv`, `CvPersonalInfo`, `CvEducation`, `CvExperience`, `CvProject`, `CvSkill`, `CvTemplate`, `CvVersion`
- `CoverLetter`
- `AiConversation`, `AiMessage`, `AiToolResult`

### 3.4. Bảo mật
- JWT stateless, filter `AuthTokenFilter`.
- Phân quyền theo role ở `SecurityConfig` và `@PreAuthorize`.
- Mật khẩu BCrypt.
- CORS whitelist domain.
- Health endpoint công khai để container/orchestrator kiểm tra.
- Secret lấy từ biến môi trường, không commit.

## 4. Frontend

### 4.1. Cấu trúc
```text
src/app/            # route (App Router)
src/components/     # UI theo domain (jobs, cv, recruiter, admin...)
src/context/        # AuthContext
src/lib/            # axios, API client, templates, utils
src/providers/      # QueryProvider
```

### 4.2. Nhóm route

| Nhóm | Route |
|---|---|
| Công khai | `/`, `/jobs`, `/companies`, `/career-guide`, `/faq`, `/contact` |
| Ứng viên | `/candidate/*`, `/cv/*`, `/saved-jobs`, `/tools/*` |
| Nhà tuyển dụng | `/recruiter/*` |
| Quản trị | `/admin/*` |
| Auth | `/login`, `/register` |
| Health | `/health` |

### 4.3. Gọi API
- `src/lib/config.ts` đọc `NEXT_PUBLIC_API_URL`.
- Khi chạy sau Nginx cùng domain: `/api`.
- Khi frontend tách domain: URL đầy đủ.
- Axios interceptor gắn JWT và xử lý 401.

## 5. Triển khai

### 5.1. Mô hình container
```text
nginx (80/443)
  ├── frontend (3000)
  └── backend  (8080)
        └── PostgreSQL (Supabase hoặc postgres:5432)
```

### 5.2. Mạng
- Network `findwork` (bridge) cho các container.
- Chỉ Nginx publish port 80/443.
- Backend/frontend dùng `expose`, không publish trực tiếp.

### 5.3. Dữ liệu
- Volume `postgres_data` nếu tự host PostgreSQL.
- Backup bằng `scripts/backup-db.sh`.
- Supabase Storage tách khỏi container, phù hợp production.

## 6. Khả năng mở rộng

- Tách frontend/backend ra nhiều replica sau load balancer.
- Chuyển PostgreSQL sang dịch vụ quản lý (RDS/Supabase) và bật read replica.
- Thêm Redis cache/queue.
- Chuyển Docker Compose sang Kubernetes (EKS) khi cần autoscaling.
- Bổ sung centralized logging (Loki/ELK) và tracing (OpenTelemetry).
