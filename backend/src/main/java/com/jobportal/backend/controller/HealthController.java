package com.jobportal.backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Endpoint kiểm tra sức khỏe (health check) dùng cho Docker, Nginx, CI/CD và monitoring.
 *
 * - GET /api/health       : kiểm tra tổng thể (ứng dụng + kết nối cơ sở dữ liệu)
 * - GET /api/health/live  : liveness probe, chỉ kiểm tra tiến trình còn sống
 * - GET /api/health/ready : readiness probe, kiểm tra ứng dụng sẵn sàng nhận traffic
 *
 * Các endpoint này được permitAll trong SecurityConfig để load balancer / Prometheus
 * có thể gọi mà không cần JWT.
 */
@RestController
@RequestMapping("/api/health")
@RequiredArgsConstructor
public class HealthController {

    private final DataSource dataSource;

    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {
        return checkDatabase();
    }

    @GetMapping("/live")
    public ResponseEntity<Map<String, Object>> liveness() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", "UP");
        body.put("service", "find-work-backend");
        body.put("timestamp", Instant.now().toString());
        return ResponseEntity.ok(body);
    }

    @GetMapping("/ready")
    public ResponseEntity<Map<String, Object>> readiness() {
        return checkDatabase();
    }

    private ResponseEntity<Map<String, Object>> checkDatabase() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("service", "find-work-backend");
        body.put("timestamp", Instant.now().toString());

        try (Connection connection = dataSource.getConnection()) {
            boolean valid = connection.isValid(2);
            body.put("database", valid ? "UP" : "DOWN");
            body.put("status", valid ? "UP" : "DEGRADED");
            return valid
                    ? ResponseEntity.ok(body)
                    : ResponseEntity.status(503).body(body);
        } catch (Exception exception) {
            body.put("database", "DOWN");
            body.put("status", "DOWN");
            body.put("error", exception.getClass().getSimpleName());
            return ResponseEntity.status(503).body(body);
        }
    }
}
