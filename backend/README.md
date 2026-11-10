# FindWork Backend

REST API cho nền tảng tuyển dụng FindWork, xây dựng bằng Spring Boot 4 / Java 21.

## Chạy local

```bash
cd backend
cp .env.example .env
# Điền SPRING_DATASOURCE_*, JWT_SECRET, SUPABASE_SERVICE_KEY, GEMINI_API_KEY
./mvnw spring-boot:run
```

API: `http://localhost:8080`

Kiểm tra sức khỏe:

```bash
curl http://localhost:8080/api/health
```

## Build

```bash
./mvnw -B -ntp -DskipTests package
```

JAR nằm trong `target/`.

## Docker

```bash
docker build -t findwork-backend .
docker run --env-file .env -p 8080:8080 findwork-backend
```

## Cấu hình

Các biến môi trường chính:

| Biến | Mô tả |
|---|---|
| `SPRING_DATASOURCE_URL` | JDBC URL PostgreSQL |
| `SPRING_DATASOURCE_USERNAME` | User DB |
| `SPRING_DATASOURCE_PASSWORD` | Mật khẩu DB |
| `JWT_SECRET` | Secret ký JWT (bắt buộc) |
| `SUPABASE_SERVICE_KEY` | Key Supabase Storage |
| `APP_CORS_ALLOWED_ORIGINS` | Domain frontend |
| `GEMINI_API_KEY` | Key AI chính |
| `SPRING_PROFILES_ACTIVE` | `local` hoặc `prod` |

Xem đầy đủ trong `.env.example`.

## Cấu trúc

```text
src/main/java/com/jobportal/backend/
├── config/       # Security, CORS, AI, seeder
├── controller/   # REST endpoints
├── dto/          # request/response
├── entity/       # JPA entities
├── exception/    # xử lý lỗi
├── repository/   # Spring Data JPA
├── security/     # JWT filter, user details
├── service/      # nghiệp vụ
└── util/
```

## Health check

- `GET /api/health` — ứng dụng + database.
- `GET /api/health/live` — liveness.
- `GET /api/health/ready` — readiness.

Các endpoint này công khai để Docker/Nginx/Prometheus gọi.
