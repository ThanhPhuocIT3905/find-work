-- Sửa các URL file media bị lưu sai địa chỉ localhost khi chạy ở môi trường dev
-- rồi dùng chung database với production.
--
-- Chạy trên database production:
--   psql "$DATABASE_URL" -f docs/migrations/2026-11-13_fix_localhost_media_urls.sql
--
-- Sau khi chạy, kiểm tra lại:
--   SELECT count(*) FROM users WHERE avatar_url LIKE '%localhost:8080%';

BEGIN;

UPDATE users
SET avatar_url = replace(
        replace(avatar_url, 'http://localhost:8080', 'https://api.findworkvn.viuphuthien.id.vn'),
        'http://127.0.0.1:8080', 'https://api.findworkvn.viuphuthien.id.vn')
WHERE avatar_url LIKE '%localhost:8080%'
   OR avatar_url LIKE '%127.0.0.1:8080%';

UPDATE companies
SET logo_url = replace(
        replace(logo_url, 'http://localhost:8080', 'https://api.findworkvn.viuphuthien.id.vn'),
        'http://127.0.0.1:8080', 'https://api.findworkvn.viuphuthien.id.vn')
WHERE logo_url LIKE '%localhost:8080%'
   OR logo_url LIKE '%127.0.0.1:8080%';

UPDATE companies
SET banner_url = replace(
        replace(banner_url, 'http://localhost:8080', 'https://api.findworkvn.viuphuthien.id.vn'),
        'http://127.0.0.1:8080', 'https://api.findworkvn.viuphuthien.id.vn')
WHERE banner_url LIKE '%localhost:8080%'
   OR banner_url LIKE '%127.0.0.1:8080%';

UPDATE cv_personal_info
SET avatar_url = replace(
        replace(avatar_url, 'http://localhost:8080', 'https://api.findworkvn.viuphuthien.id.vn'),
        'http://127.0.0.1:8080', 'https://api.findworkvn.viuphuthien.id.vn')
WHERE avatar_url LIKE '%localhost:8080%'
   OR avatar_url LIKE '%127.0.0.1:8080%';

UPDATE seeker_profiles
SET resume_url = replace(
        replace(resume_url, 'http://localhost:8080', 'https://api.findworkvn.viuphuthien.id.vn'),
        'http://127.0.0.1:8080', 'https://api.findworkvn.viuphuthien.id.vn')
WHERE resume_url LIKE '%localhost:8080%'
   OR resume_url LIKE '%127.0.0.1:8080%';

UPDATE applications
SET resume_url = replace(
        replace(resume_url, 'http://localhost:8080', 'https://api.findworkvn.viuphuthien.id.vn'),
        'http://127.0.0.1:8080', 'https://api.findworkvn.viuphuthien.id.vn')
WHERE resume_url LIKE '%localhost:8080%'
   OR resume_url LIKE '%127.0.0.1:8080%';

COMMIT;
