-- Migration: bảng đăng ký nhận thông báo việc làm qua email
-- Chạy thủ công trên môi trường production (ddl-auto: validate).
-- Môi trường local dùng ddl-auto: update nên bảng tự được tạo.

CREATE TABLE IF NOT EXISTS job_alerts (
    id          UUID PRIMARY KEY,
    email       VARCHAR(150) NOT NULL,
    keyword     VARCHAR(200),
    location    VARCHAR(150),
    category    VARCHAR(100),
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Tránh đăng ký trùng cùng một tiêu chí cho cùng email.
CREATE UNIQUE INDEX IF NOT EXISTS ux_job_alerts_criteria
    ON job_alerts (
        lower(email),
        coalesce(keyword, ''),
        coalesce(location, ''),
        coalesce(category, '')
    );

CREATE INDEX IF NOT EXISTS ix_job_alerts_active ON job_alerts (is_active);

-- Kiểm tra kết quả:
-- SELECT email, keyword, location, category, created_at
-- FROM job_alerts ORDER BY created_at DESC;
