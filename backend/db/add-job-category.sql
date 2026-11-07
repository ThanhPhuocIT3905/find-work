-- Migration: thêm cột ngành nghề cho bảng jobs
-- Chạy thủ công trên môi trường production (ddl-auto: validate).
-- Môi trường local dùng ddl-auto: update nên cột tự được tạo.

ALTER TABLE jobs
    ADD COLUMN IF NOT EXISTS category VARCHAR(100);

-- Sau khi thêm cột, khởi động lại backend để CategoryBackfillRunner
-- tự gán ngành nghề cho các tin cũ dựa trên tiêu đề/kỹ năng/mô tả.

-- Kiểm tra kết quả:
-- SELECT category, COUNT(*) FROM jobs GROUP BY category ORDER BY COUNT(*) DESC;
