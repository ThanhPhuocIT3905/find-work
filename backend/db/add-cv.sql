-- Migration: các bảng cho công cụ Tạo CV AI
-- Chạy thủ công trên môi trường production (ddl-auto: validate).
-- Môi trường local dùng ddl-auto: update nên bảng tự được tạo.

-- ------------------------------------------------------------
-- Bảng CV gốc
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cvs (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          UUID         NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    name             VARCHAR(150) NOT NULL,
    template_code    VARCHAR(50)  NOT NULL DEFAULT 'modern',
    accent_color     VARCHAR(20)  NOT NULL DEFAULT '#0069DB',
    font_family      VARCHAR(50)  NOT NULL DEFAULT 'Nunito Sans',
    target_position  VARCHAR(150),
    target_category  VARCHAR(100),
    language         VARCHAR(20)  NOT NULL DEFAULT 'vi',
    status           VARCHAR(20)  NOT NULL DEFAULT 'DRAFT',
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_cvs_user ON cvs (user_id);
CREATE INDEX IF NOT EXISTS ix_cvs_updated ON cvs (updated_at);

-- ------------------------------------------------------------
-- Thông tin cá nhân (1-1 với CV)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cv_personal_info (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cv_id             UUID NOT NULL UNIQUE REFERENCES cvs (id) ON DELETE CASCADE,
    full_name         VARCHAR(150),
    email             VARCHAR(150),
    phone             VARCHAR(30),
    address           TEXT,
    avatar_url        TEXT,
    linkedin          VARCHAR(255),
    website           VARCHAR(255),
    desired_position  VARCHAR(150),
    summary           TEXT
);

-- ------------------------------------------------------------
-- Kinh nghiệm làm việc
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cv_experiences (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cv_id        UUID         NOT NULL REFERENCES cvs (id) ON DELETE CASCADE,
    company      VARCHAR(150),
    position     VARCHAR(150),
    start_date   VARCHAR(30),
    end_date     VARCHAR(30),
    is_current   BOOLEAN      NOT NULL DEFAULT FALSE,
    description  TEXT,
    order_index  INTEGER      NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS ix_cv_experiences_cv ON cv_experiences (cv_id);

-- ------------------------------------------------------------
-- Học vấn
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cv_educations (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cv_id        UUID         NOT NULL REFERENCES cvs (id) ON DELETE CASCADE,
    school       VARCHAR(200),
    degree       VARCHAR(150),
    major        VARCHAR(150),
    start_date   VARCHAR(30),
    end_date     VARCHAR(30),
    description  TEXT,
    order_index  INTEGER      NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS ix_cv_educations_cv ON cv_educations (cv_id);

-- ------------------------------------------------------------
-- Dự án
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cv_projects (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cv_id         UUID         NOT NULL REFERENCES cvs (id) ON DELETE CASCADE,
    name          VARCHAR(200),
    role          VARCHAR(150),
    start_date    VARCHAR(30),
    end_date      VARCHAR(30),
    description   TEXT,
    technologies  VARCHAR(500),
    link          VARCHAR(500),
    order_index   INTEGER      NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS ix_cv_projects_cv ON cv_projects (cv_id);

-- ------------------------------------------------------------
-- Kỹ năng
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cv_skills (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cv_id        UUID         NOT NULL REFERENCES cvs (id) ON DELETE CASCADE,
    name         VARCHAR(100) NOT NULL,
    level        VARCHAR(50),
    category     VARCHAR(20)  NOT NULL DEFAULT 'technical',
    order_index  INTEGER      NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS ix_cv_skills_cv ON cv_skills (cv_id);

-- ------------------------------------------------------------
-- Mẫu CV
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cv_templates (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code          VARCHAR(50)  NOT NULL UNIQUE,
    name          VARCHAR(150) NOT NULL,
    description   TEXT,
    category      VARCHAR(100),
    accent_color  VARCHAR(20)  NOT NULL DEFAULT '#0069DB',
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    order_index   INTEGER      NOT NULL DEFAULT 0
);

-- ------------------------------------------------------------
-- Phiên bản CV đã lưu
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cv_versions (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cv_id       UUID         NOT NULL REFERENCES cvs (id) ON DELETE CASCADE,
    name        VARCHAR(150) NOT NULL,
    snapshot    TEXT         NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_cv_versions_cv ON cv_versions (cv_id);

-- ------------------------------------------------------------
-- Dữ liệu mẫu CV mặc định
-- ------------------------------------------------------------
INSERT INTO cv_templates (code, name, description, category, accent_color, is_active, order_index)
VALUES
    ('modern', 'Hiện đại', 'Bố cục thoáng, điểm nhấn màu xanh, phù hợp đa số ngành nghề.', 'Hiện đại', '#0069DB', TRUE, 1),
    ('minimal', 'Tối giản', 'Tối giản, tập trung vào nội dung, dễ đọc với mọi nhà tuyển dụng.', 'Tối giản', '#111827', TRUE, 2),
    ('professional', 'Chuyên nghiệp', 'Trang trọng, rõ ràng, phù hợp vị trí quản lý và doanh nghiệp lớn.', 'Chuyên nghiệp', '#0F766E', TRUE, 3),
    ('student', 'Sinh viên mới ra trường', 'Đưa học vấn và dự án lên trước, phù hợp ứng viên ít kinh nghiệm.', 'Sinh viên', '#7C3AED', TRUE, 4),
    ('it', 'Công nghệ thông tin', 'Nhấn mạnh kỹ năng, dự án và công nghệ sử dụng cho ngành IT.', 'IT', '#1D4ED8', TRUE, 5),
    ('business', 'Kinh doanh & Marketing', 'Tôn vinh thành tích, số liệu và kỹ năng mềm cho khối kinh doanh.', 'Kinh doanh', '#B45309', TRUE, 6)
ON CONFLICT (code) DO NOTHING;
