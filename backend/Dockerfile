# ============================================================
# Backend FindWork - Spring Boot 4 / Java 21
# Multi-stage build: Maven builder -> JRE Alpine runtime
# ============================================================

# ---------- Stage 1: Build JAR bằng Maven ----------
FROM maven:3.10.2-eclipse-temurin-27-alpine AS builder
WORKDIR /app

# Cache dependency trước, chỉ tải lại khi pom.xml thay đổi
COPY pom.xml .
RUN mvn -B -ntp dependency:go-offline

# Copy source và đóng gói (bỏ test trong image build, test chạy ở CI)
COPY src ./src
RUN mvn -B -ntp package -DskipTests

# ---------- Stage 2: Runtime tối giản ----------
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Chạy bằng user không phải root để giảm thiểu rủi ro bảo mật
RUN addgroup -S findwork && adduser -S findwork -G findwork

COPY --from=builder /app/target/*.jar app.jar
RUN chown -R findwork:findwork /app

USER findwork
EXPOSE 8080

# Health check dùng endpoint công khai /api/health
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/api/health >/dev/null || exit 1

# JAVA_TOOL_OPTIONS có thể được truyền từ docker-compose để giới hạn RAM
ENTRYPOINT ["java", "-jar", "app.jar"]
