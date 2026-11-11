# FindWork Frontend

Giao diện Next.js 16 (App Router) cho ứng viên, nhà tuyển dụng và quản trị.

## Chạy local

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Mở `http://localhost:3000` (hoặc 3001 nếu 3000 bận).

## Build

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Docker

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=/api \
  -t findwork-frontend .
docker run -p 3000:3000 findwork-frontend
```

> `NEXT_PUBLIC_API_URL` được nhúng vào bundle tại **build time**. Khi đổi URL API phải build lại image.

## Cấu trúc

```text
src/
├── app/            # route App Router
├── components/     # UI theo domain
├── context/        # AuthContext
├── lib/            # axios, API client, templates
└── providers/      # React Query
```

## Health check

`GET /health` trả JSON `{ status: "UP", service: "find-work-frontend" }`.

## Tài liệu

- [Kiến trúc](../docs/ARCHITECTURE.md)
- [Triển khai](../docs/DEPLOYMENT.md)
- [CI/CD](../docs/CI-CD.md)
