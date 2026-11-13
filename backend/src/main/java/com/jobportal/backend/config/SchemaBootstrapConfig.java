package com.jobportal.backend.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeansException;
import org.springframework.beans.factory.config.BeanDefinition;
import org.springframework.beans.factory.config.BeanFactoryPostProcessor;
import org.springframework.beans.factory.config.ConfigurableListableBeanFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.Statement;

/**
 * Đảm bảo bảng `public.notifications` và các cột mở rộng được khởi tạo
 * TRƯỚC KHI Hibernate EntityManagerFactory chạy kiểm tra schema (ddl-auto=validate).
 */
@Configuration
@Slf4j
public class SchemaBootstrapConfig {

    @Bean(name = "schemaBootstrap")
    public Object schemaBootstrap(DataSource dataSource) {
        int maxAttempts = 3;
        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try (Connection conn = dataSource.getConnection();
                 Statement stmt = conn.createStatement()) {
                stmt.execute("""
                        CREATE TABLE IF NOT EXISTS public.notifications (
                            id UUID PRIMARY KEY,
                            user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
                            type VARCHAR(50) NOT NULL DEFAULT 'SYSTEM',
                            title VARCHAR(255) NOT NULL,
                            message TEXT NOT NULL,
                            target_url VARCHAR(500),
                            is_read BOOLEAN NOT NULL DEFAULT FALSE,
                            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                        )
                        """);
                stmt.execute("""
                        CREATE INDEX IF NOT EXISTS idx_notifications_user_created
                        ON public.notifications (user_id, created_at DESC)
                        """);

                // Đảm bảo cột source_url trong bảng jobs cho tính năng import tin tuyển dụng
                stmt.execute("ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS source_url VARCHAR(1000)");

                // Nới rộng độ dài và ràng buộc các cột mở rộng (idempotent)
                try {
                    stmt.execute("ALTER TABLE public.companies ALTER COLUMN user_id DROP NOT NULL");
                } catch (Exception ignored) {}
                try {
                    stmt.execute("ALTER TABLE public.companies ALTER COLUMN phone TYPE VARCHAR(100)");
                } catch (Exception ignored) {}
                try {
                    stmt.execute("ALTER TABLE public.companies ALTER COLUMN email TYPE VARCHAR(255)");
                } catch (Exception ignored) {}
                try {
                    stmt.execute("ALTER TABLE public.cv_skills ALTER COLUMN name TYPE VARCHAR(255)");
                } catch (Exception ignored) {}
                try {
                    stmt.execute("ALTER TABLE public.cv_skills ALTER COLUMN level TYPE VARCHAR(255)");
                } catch (Exception ignored) {}

                log.info("Schema bootstrap thành công.");
                break;
            } catch (Exception ex) {
                if (attempt < maxAttempts) {
                    log.warn("Lần thử {} thất bại khi khởi tạo schema ({}), thử lại sau 2s...", attempt, ex.getMessage());
                    try {
                        Thread.sleep(2000);
                    } catch (InterruptedException ignored) {
                        Thread.currentThread().interrupt();
                    }
                } else {
                    log.warn("Không thể khởi tạo trước bảng notifications sau {} lần: {}", maxAttempts, ex.getMessage());
                }
            }
        }
        return new Object();
    }

    @Bean
    public static BeanFactoryPostProcessor entityManagerFactoryDependsOnSchemaBootstrap() {
        return (ConfigurableListableBeanFactory beanFactory) -> {
            if (beanFactory.containsBeanDefinition("entityManagerFactory")) {
                BeanDefinition bd = beanFactory.getBeanDefinition("entityManagerFactory");
                String[] existing = bd.getDependsOn();
                if (existing == null || existing.length == 0) {
                    bd.setDependsOn("schemaBootstrap");
                } else {
                    String[] updated = new String[existing.length + 1];
                    System.arraycopy(existing, 0, updated, 0, existing.length);
                    updated[existing.length] = "schemaBootstrap";
                    bd.setDependsOn(updated);
                }
            }
        };
    }
}
