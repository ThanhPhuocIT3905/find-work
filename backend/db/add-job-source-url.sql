-- Migration: lưu trang gốc của tin tuyển dụng được nhập từ URL bên ngoài.
-- Chạy thủ công trên môi trường production (ddl-auto: validate).
-- Môi trường local có thể chạy với SPRING_JPA_HIBERNATE_DDL_AUTO=update.

ALTER TABLE jobs ADD COLUMN IF NOT EXISTS source_url VARCHAR(1000);
