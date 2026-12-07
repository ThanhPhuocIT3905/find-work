# ============================================================
# Frontend FindWork - Next.js 16 (standalone output)
# Multi-stage build: deps -> builder -> runner (non-root)
# ============================================================

# ---------- Stage 1: Base ----------
FROM node:25-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

# ---------- Stage 2: Dependencies ----------
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# ---------- Stage 3: Build ----------
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

# NEXT_PUBLIC_* được nhúng vào bundle tại BUILD TIME.
# Mặc định trỏ đến backend domain trên VPS, có thể ghi đè qua build arg.
ARG NEXT_PUBLIC_API_URL=https://api.findworkvn.viuphuthien.id.vn/api
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN npm run build

# ---------- Stage 4: Runtime ----------
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# Tạo thư mục .next và cấp quyền trước để Next.js ghi image/page cache mà không bị lỗi EACCES
RUN mkdir .next \
  && chown nextjs:nodejs .next

# Copy assets và standalone build với quyền sở hữu của user nextjs
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
