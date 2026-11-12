-- Cho phép công ty do admin tạo từ luồng nhập tin tồn tại mà chưa có tài khoản
-- nhà tuyển dụng sở hữu (companies.user_id = null).
--
-- Chạy một lần trên database thật (Supabase / VPS) trước khi dùng nút
-- "Tạo công ty mới" ở trang /admin/jobs/import.
--
-- An toàn khi chạy lại nhiều lần: nếu cột đã cho phép null thì lệnh không đổi gì.

ALTER TABLE public.companies
    ALTER COLUMN user_id DROP NOT NULL;
