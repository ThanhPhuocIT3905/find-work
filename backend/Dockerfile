# Bước 1: Build ứng dụng bằng Maven
FROM maven:3.9-eclipse-temurin-21-alpine AS builder
WORKDIR /app

# Cache dependencies
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source code và package JAR
COPY src ./src
RUN mvn package -DskipTests

# Bước 2: Run ứng dụng với JDK Runtime nhỏ gọn
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Copy file jar đã build từ stage trước
COPY --from=builder /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
