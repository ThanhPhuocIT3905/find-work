-- ========================================================
-- FindWork Supabase Database Backup
-- Exported at: 2026-11-09T07:52:11.884Z
-- Source: aws-0-ap-southeast-1.pooler.supabase.com (postgres)
-- ========================================================

SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

-- Custom ENUM Types
DO $$ BEGIN
  CREATE TYPE public.application_status AS ENUM ('APPLIED', 'REVIEWING', 'INTERVIEW', 'ACCEPTED', 'REJECTED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.job_status AS ENUM ('DRAFT', 'PENDING', 'ACTIVE', 'CLOSED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.job_type AS ENUM ('FULL_TIME', 'PART_TIME', 'REMOTE', 'INTERNSHIP');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('SEEKER', 'EMPLOYER', 'ADMIN');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Table Schemas

CREATE TABLE IF NOT EXISTS public.ai_conversations (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "user_id" UUID NOT NULL
);

CREATE TABLE IF NOT EXISTS public.ai_messages (
    "id" UUID NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "role" VARCHAR(20) NOT NULL,
    "conversation_id" UUID NOT NULL
);

CREATE TABLE IF NOT EXISTS public.ai_tool_results (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "input_data" TEXT,
    "result_data" TEXT,
    "score" INTEGER,
    "title" VARCHAR(255) NOT NULL,
    "tool" VARCHAR(60) NOT NULL,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "user_id" UUID NOT NULL
);

CREATE TABLE IF NOT EXISTS public.applications (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "job_id" UUID,
    "user_id" UUID,
    "resume_url" TEXT NOT NULL,
    "cover_letter" TEXT,
    "status" VARCHAR(30) DEFAULT 'APPLIED'::application_status,
    "applied_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "is_favorite" BOOLEAN DEFAULT false,
    "recruiter_note" TEXT
);

CREATE TABLE IF NOT EXISTS public.companies (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID,
    "name" VARCHAR(150) NOT NULL,
    "logo_url" TEXT,
    "website" VARCHAR(255),
    "description" TEXT,
    "location" VARCHAR(150),
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "industry" VARCHAR(150),
    "tax_code" VARCHAR(50),
    "banner_url" TEXT,
    "benefits" TEXT,
    "company_size" VARCHAR(50),
    "culture" TEXT,
    "email" VARCHAR(150),
    "founded_year" INTEGER,
    "phone" VARCHAR(20),
    "verification_note" TEXT,
    "is_verified" BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.cover_letters (
    "id" UUID NOT NULL,
    "company_name" VARCHAR(200) NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "language" VARCHAR(10) NOT NULL,
    "length" VARCHAR(20) NOT NULL,
    "position" VARCHAR(200) NOT NULL,
    "status" VARCHAR(20) NOT NULL,
    "style" VARCHAR(30) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "user_id" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "job_id" UUID
);

CREATE TABLE IF NOT EXISTS public.cv_educations (
    "id" UUID NOT NULL,
    "degree" VARCHAR(150),
    "description" TEXT,
    "end_date" VARCHAR(30),
    "major" VARCHAR(150),
    "order_index" INTEGER NOT NULL,
    "school" VARCHAR(200),
    "start_date" VARCHAR(30),
    "cv_id" UUID NOT NULL
);

CREATE TABLE IF NOT EXISTS public.cv_experiences (
    "id" UUID NOT NULL,
    "company" VARCHAR(150),
    "is_current" BOOLEAN NOT NULL,
    "description" TEXT,
    "end_date" VARCHAR(30),
    "order_index" INTEGER NOT NULL,
    "position" VARCHAR(150),
    "start_date" VARCHAR(30),
    "cv_id" UUID NOT NULL
);

CREATE TABLE IF NOT EXISTS public.cv_personal_info (
    "id" UUID NOT NULL,
    "address" TEXT,
    "avatar_url" TEXT,
    "desired_position" VARCHAR(150),
    "email" VARCHAR(150),
    "full_name" VARCHAR(150),
    "linkedin" VARCHAR(255),
    "phone" VARCHAR(30),
    "summary" TEXT,
    "website" VARCHAR(255),
    "cv_id" UUID NOT NULL
);

CREATE TABLE IF NOT EXISTS public.cv_projects (
    "id" UUID NOT NULL,
    "description" TEXT,
    "end_date" VARCHAR(30),
    "link" VARCHAR(500),
    "name" VARCHAR(200),
    "order_index" INTEGER NOT NULL,
    "role" VARCHAR(150),
    "start_date" VARCHAR(30),
    "technologies" VARCHAR(500),
    "cv_id" UUID NOT NULL
);

CREATE TABLE IF NOT EXISTS public.cv_skills (
    "id" UUID NOT NULL,
    "category" VARCHAR(20) NOT NULL,
    "level" VARCHAR(50),
    "name" VARCHAR(100) NOT NULL,
    "order_index" INTEGER NOT NULL,
    "cv_id" UUID NOT NULL
);

CREATE TABLE IF NOT EXISTS public.cv_templates (
    "id" UUID NOT NULL,
    "accent_color" VARCHAR(20) NOT NULL,
    "category" VARCHAR(100),
    "code" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "order_index" INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS public.cv_versions (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "snapshot" TEXT NOT NULL,
    "cv_id" UUID NOT NULL
);

CREATE TABLE IF NOT EXISTS public.cvs (
    "id" UUID NOT NULL,
    "accent_color" VARCHAR(20) NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "font_family" VARCHAR(50) NOT NULL,
    "language" VARCHAR(20) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "status" VARCHAR(20) NOT NULL,
    "target_category" VARCHAR(100),
    "target_position" VARCHAR(150),
    "template_code" VARCHAR(50) NOT NULL,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "user_id" UUID NOT NULL
);

CREATE TABLE IF NOT EXISTS public.interviews (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "duration_minutes" INTEGER,
    "interviewer_name" VARCHAR(150),
    "location" VARCHAR(255),
    "meeting_link" TEXT,
    "mode" VARCHAR(30) NOT NULL,
    "notes" TEXT,
    "result" VARCHAR(30) NOT NULL,
    "scheduled_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "status" VARCHAR(30) NOT NULL,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "application_id" UUID NOT NULL,
    "recruiter_id" UUID NOT NULL
);

CREATE TABLE IF NOT EXISTS public.job_alerts (
    "id" UUID NOT NULL,
    "category" VARCHAR(100),
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "email" VARCHAR(150) NOT NULL,
    "is_active" BOOLEAN NOT NULL,
    "keyword" VARCHAR(200),
    "location" VARCHAR(150)
);

CREATE TABLE IF NOT EXISTS public.jobs (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "company_id" UUID,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT NOT NULL,
    "requirements" TEXT,
    "location" VARCHAR(150),
    "salary_min" INTEGER,
    "salary_max" INTEGER,
    "job_type" VARCHAR(30) DEFAULT 'FULL_TIME'::job_type,
    "status" VARCHAR(30) DEFAULT 'ACTIVE'::job_status,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "skills" text[] DEFAULT '{}'::text[],
    "deadline" TIMESTAMP WITH TIME ZONE,
    "is_negotiable" BOOLEAN DEFAULT false,
    "currency" VARCHAR(10) DEFAULT 'VND'::character varying,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "category" VARCHAR(100),
    "benefits" TEXT,
    "education" VARCHAR(100),
    "experience" VARCHAR(50),
    "level" VARCHAR(50),
    "quantity" INTEGER,
    "work_mode" VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS public.seeker_profiles (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID,
    "full_name" VARCHAR(150) NOT NULL,
    "phone" VARCHAR(20),
    "title" VARCHAR(150),
    "bio" TEXT,
    "resume_url" TEXT,
    "skills" text[],
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE IF NOT EXISTS public.users (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" VARCHAR(150) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "role" VARCHAR(30) NOT NULL DEFAULT 'SEEKER'::user_role,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "avatar_url" TEXT,
    "full_name" VARCHAR(100) NOT NULL,
    "phone" VARCHAR(20),
    "status" VARCHAR(30) NOT NULL,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Data Dumps
-- Temporarily disable foreign key constraints for safe import
SET session_replication_role = 'replica';

-- Table: public.ai_conversations (18 rows)
INSERT INTO public.ai_conversations ("id", "created_at", "title", "updated_at", "user_id") VALUES
('5211f7a6-6025-451e-a3d7-a4ad9ac5f39a', '2026-11-09T04:07:41.880Z', 'Tim viec Frontend tai Da Nang luong tu 10 trieu', '2026-11-09T04:08:39.442Z', 'e6e57d8c-5aa8-4af3-b4d4-62b97a320923'),
('d02414bd-bc8e-43c7-8408-1f12c25240f8', '2026-11-09T04:08:59.587Z', 'Tôi đang có bao nhiêu tin tuyển dụng và ứng viên? Nên cải thiện gì?', '2026-11-09T04:09:06.723Z', '3982af72-e137-4d0a-b3c5-c59ba81a88be'),
('70c81843-a41b-47f3-8505-cb6d91900002', '2026-11-09T04:12:33.041Z', 'Tìm việc Frontend tại Đà Nẵng, lương từ 12 triệu', '2026-11-09T04:12:41.658Z', 'e6e57d8c-5aa8-4af3-b4d4-62b97a320923'),
('28a0e8d0-f7df-4bec-b4a8-4e08a5e3434a', '2026-11-09T04:25:17.018Z', 'Tìm giúp tôi việc Frontend tại Đà Nẵng, lương từ 12 triệu', '2026-11-09T04:25:26.143Z', 'e6e57d8c-5aa8-4af3-b4d4-62b97a320923'),
('08a03c0f-b5cc-4cde-b2dd-4f55547dd5b4', '2026-11-09T04:27:24.718Z', 'Tìm việc kế toán tại Hồ Chí Minh, lương từ 25 triệu', '2026-11-09T04:27:33.534Z', 'e6e57d8c-5aa8-4af3-b4d4-62b97a320923'),
('d39c8a89-3be4-4798-b5ef-df2d22aabd0f', '2026-11-09T04:33:21.535Z', 'Tìm việc kế toán tại Hồ Chí Minh, lương từ 25 triệu', '2026-11-09T04:33:31.434Z', 'e6e57d8c-5aa8-4af3-b4d4-62b97a320923'),
('e902ac44-c7ca-48d1-af26-b32acfaec94b', '2026-11-09T04:33:13.257Z', 'Bạn có thể làm được những gì?', '2026-11-09T04:43:31.473Z', '7f818179-768b-419c-8cd4-3e8fffca014d'),
('6c8a77d8-7b00-48f0-8bb6-50e67a1d6a69', '2026-11-09T05:01:21.178Z', 'Bạn có thể làm gì cho tôi?', '2026-11-09T05:01:21.408Z', 'e6e57d8c-5aa8-4af3-b4d4-62b97a320923'),
('6db663d1-fb56-40d5-b4b1-eea13350cbed', '2026-11-09T05:01:30.941Z', 'Tìm việc kế toán tại Hồ Chí Minh, lương từ 25 triệu', '2026-11-09T05:01:46.191Z', 'e6e57d8c-5aa8-4af3-b4d4-62b97a320923'),
('36ca6b77-5963-4ec8-a9e9-22f35e079ccb', '2026-11-09T05:01:56.581Z', 'Đơn ứng tuyển gần đây của tôi thế nào?', '2026-11-09T05:02:05.284Z', 'e6e57d8c-5aa8-4af3-b4d4-62b97a320923'),
('bfa0e6a1-b214-4309-992a-57ec863e4249', '2026-11-09T05:04:21.940Z', 'CV của tôi cần cải thiện gì?', '2026-11-09T05:04:29.650Z', 'e6e57d8c-5aa8-4af3-b4d4-62b97a320923'),
('87b4fa55-f447-4822-bac7-d38ac66a26e8', '2026-11-09T05:11:10.456Z', 'Bạn có thể giúp gì cho nhà tuyển dụng?', '2026-11-09T05:11:27.164Z', '3982af72-e137-4d0a-b3c5-c59ba81a88be'),
('c6abe3b0-6184-4680-be99-16bf14c42315', '2026-11-09T05:13:23.201Z', 'Bạn có thể giúp gì cho nhà tuyển dụng?', '2026-11-09T05:13:23.781Z', '3982af72-e137-4d0a-b3c5-c59ba81a88be'),
('6d13aa87-9e55-479c-9ff2-31e1a67aaa36', '2026-11-09T05:13:24.583Z', 'Tôi đang có bao nhiêu tin tuyển dụng và ứng viên? Nên cải thiện gì?', '2026-11-09T05:13:33.899Z', '3982af72-e137-4d0a-b3c5-c59ba81a88be'),
('f402f58f-f58f-4cdf-8927-8ab61e2fc221', '2026-11-09T05:13:55.522Z', 'Bạn có thể làm gì cho tôi?', '2026-11-09T05:13:56.270Z', 'e6e57d8c-5aa8-4af3-b4d4-62b97a320923'),
('89523626-2835-4386-b7e4-9cacfecc15d1', '2026-11-09T05:15:25.533Z', 'Bạn có thể làm gì?', '2026-11-09T05:15:26.243Z', 'e6e57d8c-5aa8-4af3-b4d4-62b97a320923'),
('c1bce06b-ac6e-4c1d-acff-a9cc4f9e9348', '2026-11-09T05:13:44.308Z', 'Tìm việc kế toán tại Hồ Chí Minh, lương từ 25 triệu', '2026-11-09T05:23:51.787Z', 'e6e57d8c-5aa8-4af3-b4d4-62b97a320923'),
('e87c3c4f-5ec6-46fa-88bd-02a2ad42141e', '2026-11-09T07:25:23.883Z', 'TÔI HỌC CNTT THÌ NÊN CHỌN MẪU CV NÀO?', '2026-11-09T07:27:51.522Z', '7f818179-768b-419c-8cd4-3e8fffca014d')
ON CONFLICT DO NOTHING;

-- Table: public.ai_messages (44 rows)
INSERT INTO public.ai_messages ("id", "content", "created_at", "role", "conversation_id") VALUES
('974c2965-c420-4208-baa7-aa29a743470c', 'Tim viec Frontend tai Da Nang luong tu 10 trieu', '2026-11-09T04:07:41.963Z', 'USER', '5211f7a6-6025-451e-a3d7-a4ad9ac5f39a'),
('e797dac4-f8bd-41f0-a53c-c42898883eef', 'Chào bạn, hiện tại trên hệ thống FindWork chưa có tin tuyển dụng vị trí **Frontend Developer** tại **Đà Nẵng** đáp ứng mức lương từ 10 triệu VNĐ.

Dưới đây là thông tin chi tiết và các vị trí liên quan hiện có tại Đà Nẵng:

* **Trạng thái tìm kiếm**: Chưa có vị trí **Frontend Developer** phù hợp với yêu cầu của bạn tại khu vực Đà Nẵng.
* **Công việc IT khác tại Đà Nẵng trên hệ thống**:
  * **Senior Java Backend Engineer (Spring Boot)** - FPT Software Đà Nẵng | Mức lương: **25.000.000 – 45.000.000 VNĐ** | Yêu cầu kỹ năng: Java, Spring Boot, PostgreSQL, Docker.
  * **IT Suport** - Công ty TNHH Xuân Huy | Mức lương: **300.000 – 100.000.000 VNĐ** | Yêu cầu kỹ năng: Không yêu cầu.
* **Gợi ý chuẩn bị hồ sơ**: Tài khoản của bạn hiện chưa tạo CV nào trên hệ thống. Bạn nên cập nhật hồ sơ và tạo CV sẵn để nhanh chóng ứng tuyển ngay khi có công việc Frontend phù hợp được đăng tải.

**Bước tiếp theo:** Bạn có thể truy cập `/jobs` để theo dõi thêm các công việc mới hoặc vào trang `/cv` để tạo CV cho mình nhé!', '2026-11-09T04:07:49.415Z', 'ASSISTANT', '5211f7a6-6025-451e-a3d7-a4ad9ac5f39a'),
('89e5418a-f4e2-4008-967d-e92f73cf9650', 'Đơn ứng tuyển gần đây của tôi đang ở trạng thái nào? Tôi nên làm gì tiếp theo?', '2026-11-09T04:08:32.720Z', 'USER', '5211f7a6-6025-451e-a3d7-a4ad9ac5f39a'),
('ba88891c-4392-421f-85bf-ff70898b221d', 'Hiện tại, bạn **chưa gửi bất kỳ đơn ứng tuyển nào** trên hệ thống FindWork.

Dưới đây là chi tiết trạng thái và gợi ý các bước tiếp theo dành cho bạn:

* **Trạng thái ứng tuyển**: Bạn hiện có **0** đơn ứng tuyển trong lịch sử.
* **Tình trạng hồ sơ**: Bạn **chưa tạo CV nào** và chưa cập nhật thông tin kỹ năng cá nhân trên hệ thống.
* **Tạo và hoàn thiện CV**: Đây là bước quan trọng nhất để thu hút nhà tuyển dụng. Bạn cần tạo một bản CV đầy đủ kinh nghiệm và kỹ năng chuyên môn.
* **Khám phá cơ hội việc làm**: Sau khi hoàn thiện CV, bạn có thể tìm kiếm các công việc phù hợp với mong muốn để nộp đơn ứng tuyển.

Để bắt đầu, bạn hãy truy cập mục **/cv** để tạo CV đầu tiên hoặc tìm kiếm các cơ hội việc làm mới nhất tại **/jobs**.', '2026-11-09T04:08:39.379Z', 'ASSISTANT', '5211f7a6-6025-451e-a3d7-a4ad9ac5f39a'),
('2a9659b8-0c4a-4630-8f7a-4256c3ebfc1f', 'Tôi đang có bao nhiêu tin tuyển dụng và ứng viên? Nên cải thiện gì?', '2026-11-09T04:08:59.693Z', 'USER', 'd02414bd-bc8e-43c7-8408-1f12c25240f8'),
('79177fea-2ba2-43f4-9042-846d427b638a', 'Chào bạn, hiện tại hệ thống ghi nhận bạn **chưa có tin tuyển dụng và ứng viên nào**. 

Dưới đây là thông số hiện tại và các gợi ý giúp bạn cải thiện hiệu quả tuyển dụng:

* **Số lượng tin tuyển dụng:** Hiện tại bạn có **0 tin tuyển dụng**.
* **Số lượng ứng viên:** Bạn chưa có **đơn ứng tuyển nào** từ người tìm việc.
* **Tạo hồ sơ doanh nghiệp:** Tài khoản của bạn **chưa tạo hồ sơ công ty**. Đây là bước quan trọng nhất để thu hút ứng viên và tăng độ uy tín.
* **Đăng tin tuyển dụng mới:** Sau khi hoàn thiện thông tin công ty, hãy đăng tin tuyển dụng với mô tả công việc chi tiết, yêu cầu rõ ràng và mức lương minh bạch.
* **Tối ưu hóa từ khóa:** Sử dụng các tiêu đề công việc phổ biến và yêu cầu kỹ năng cụ thể để ứng viên dễ dàng tìm thấy tin của bạn.

Bước tiếp theo, bạn nên hoàn thiện hồ sơ doanh nghiệp tại trang quản lý tài khoản nhà tuyển dụng trước khi tiến hành đăng tin tuyển dụng đầu tiên.', '2026-11-09T04:09:06.618Z', 'ASSISTANT', 'd02414bd-bc8e-43c7-8408-1f12c25240f8'),
('8c8c6ba0-5065-467d-9e2b-a06c8a30af6e', 'Tìm việc Frontend tại Đà Nẵng, lương từ 12 triệu', '2026-11-09T04:12:33.115Z', 'USER', '70c81843-a41b-47f3-8505-cb6d91900002'),
('4dfeaf36-5428-4030-849e-999f0d59c03e', 'Chào bạn, hiện tại hệ thống FindWork **chưa có tin tuyển dụng vị trí Frontend Developer tại Đà Nẵng với mức lương từ 12 triệu VNĐ**.

Dưới đây là thông tin chi tiết và gợi ý dành cho bạn:

* **Không có vị trí Frontend phù hợp:** Hệ thống hiện chưa ghi nhận tin tuyển dụng Frontend nào thỏa mãn đúng tiêu chí tìm kiếm của bạn tại Đà Nẵng.
* **Cơ hội IT khác đang tuyển tại Đà Nẵng:** 
  * **Senior Java Backend Engineer (Spring Boot)** tại FPT Software Đà Nẵng (Mức lương: 25.000.000 – 45.000.000 VNĐ).
  * **IT Suport** tại Công ty TNHH Xuân Huy (Mức lương: 300.000 – 100.000.000 VNĐ).
* **Tối ưu hồ sơ ứng viên:** Bạn chưa tạo CV và chưa cập nhật kỹ năng trên hệ thống FindWork. Việc cập nhật kỹ năng Frontend sẽ giúp nhà tuyển dụng dễ dàng chủ động tìm thấy bạn hơn.

Bạn vui lòng truy cập đường dẫn **/jobs** để theo dõi các việc làm mới nhất được cập nhật liên tục, hoặc vào **/cv** để hoàn thiện hồ sơ cá nhân ngay nhé!', '2026-11-09T04:12:41.602Z', 'ASSISTANT', '70c81843-a41b-47f3-8505-cb6d91900002'),
('e7907b78-496b-4827-a6ae-720bca21fd37', 'Tìm giúp tôi việc Frontend tại Đà Nẵng, lương từ 12 triệu', '2026-11-09T04:25:17.151Z', 'USER', '28a0e8d0-f7df-4bec-b4a8-4e08a5e3434a'),
('26ada716-125d-4f67-bba3-43f1eeef83a6', 'Hiện tại hệ thống FindWork **chưa có tin tuyển dụng phù hợp chính xác** cho vị trí **Frontend Developer** tại Đà Nẵng với mức lương từ 12 triệu VNĐ.

Dưới đây là thông tin chi tiết và gợi ý dành cho bạn:

* **Kết quả tìm kiếm:** Hiện chưa ghi nhận công việc Frontend nào ở khu vực Đà Nẵng đáp ứng đúng tiêu chí của bạn.
* **Gợi ý việc làm IT khác tại Đà Nẵng:** Bạn có thể tham khảo các vị trí IT khác đang tuyển dụng tại Đà Nẵng hiện có trên hệ thống:
  * **Senior Java Backend Engineer (Spring Boot)** - FPT Software Đà Nẵng (Lương: 25.000.000 – 45.000.000 VNĐ).
  * **IT Support** - Công ty TNHH Xuân Huy (Lương: 300.000 – 100.000.000 VNĐ).
* **Hoàn thiện hồ sơ:** Bạn hiện chưa tạo CV nào trên FindWork. Việc bổ sung hồ sơ và liệt kê các kỹ năng Frontend (React, Vue, HTML/CSS...) sẽ giúp tăng cơ hội được nhà tuyển dụng chủ động liên hệ.
* **Theo dõi tin mới:** Các cơ hội việc làm mới được cập nhật thường xuyên, bạn nên quay lại kiểm tra định kỳ để không bỏ lỡ tin tuyển dụng phù hợp.

Bước tiếp theo, bạn có thể vào mục [tạo CV](/cv) để hoàn thiện hồ sơ hoặc truy cập [danh sách việc làm](/jobs) để tìm kiếm thêm các cơ hội khác.', '2026-11-09T04:25:26.062Z', 'ASSISTANT', '28a0e8d0-f7df-4bec-b4a8-4e08a5e3434a'),
('11636e2e-99cb-441a-8929-92c0aa396403', 'Tìm việc kế toán tại Hồ Chí Minh, lương từ 25 triệu', '2026-11-09T04:27:24.822Z', 'USER', '08a03c0f-b5cc-4cde-b2dd-4f55547dd5b4'),
('1926d4a8-f8c9-4a9c-822a-fbc2917f583c', 'Bạn có thể làm được những gì?', '2026-11-09T04:33:13.364Z', 'USER', 'e902ac44-c7ca-48d1-af26-b32acfaec94b'),
('6558a043-6110-402d-b91f-a6399f21c94a', 'Tìm việc kế toán tại Hồ Chí Minh, lương từ 25 triệu', '2026-11-09T04:33:21.602Z', 'USER', 'd39c8a89-3be4-4798-b5ef-df2d22aabd0f'),
('c3c1561f-8930-4859-92d7-8b053e67d13d', 'Xin chào QA Assistant, hiện tại hệ thống FindWork **chưa tìm thấy tin tuyển dụng Kế toán tại Hồ Chí Minh với mức lương từ 25 triệu VNĐ** phù hợp với yêu cầu của bạn.

Dưới đây là thông tin chi tiết và các gợi ý dành cho bạn:

* **Kết quả tìm kiếm**: Chưa có vị trí Kế toán mức lương từ 25 triệu VNĐ tại TP.HCM trong dữ liệu hiện tại.
* **Cơ hội việc làm hiện có tại TP.HCM**: Hệ thống hiện chỉ có vị trí *Nhân Viên Kinh Doanh - Tư Vấn - CSKH Mảng Căn Hộ* (mức lương/thu nhập lên đến 60 triệu VNĐ), tuy nhiên vị trí này thuộc lĩnh vực Bất động sản/Sales chứ không thuộc ngành Kế toán.
* **Tình trạng hồ sơ**: Bạn hiện **chưa có CV** và **chưa cập nhật kỹ năng** trên hệ thống FindWork.
* **Gợi ý mở rộng**: Bạn có thể cân nhắc tìm kiếm thêm các từ khóa liên quan như *Chuyên viên Tài chính*, *Kiểm toán*, hoặc điều chỉnh linh hoạt mức lương để xem thêm các cơ hội khác.

Bạn hãy truy cập trang [CV của tôi](/cv) để tạo hồ sơ ngay, hoặc theo dõi các vị trí mới được cập nhật tại mục [tìm việc làm](/jobs) nhé!', '2026-11-09T04:27:33.402Z', 'ASSISTANT', '08a03c0f-b5cc-4cde-b2dd-4f55547dd5b4'),
('b2f9edf7-1c26-4daf-b895-5361cd65bc86', 'Bạn có thể làm gì cho tôi?', '2026-11-09T05:01:21.261Z', 'USER', '6c8a77d8-7b00-48f0-8bb6-50e67a1d6a69'),
('c2cb9612-fcb1-4a4e-a118-13596038e399', 'Mình là trợ lý của FindWork, tập trung vào việc giúp bạn **hoàn thành việc làm hồ sơ và tìm việc**:

- **Tìm việc**: lọc theo vị trí, địa điểm, mức lương — kết quả lấy từ tin đang tuyển thật.
- **CV**: đọc CV hiện tại, gợi ý nội dung, đánh giá chuẩn ATS và so khớp với JD.
- **Ứng tuyển**: tra cứu trạng thái đơn và giải thích bước tiếp theo.
- **Phỏng vấn & nghề nghiệp**: luyện câu hỏi, gợi ý kỹ năng còn thiếu và lộ trình học.

Bạn muốn bắt đầu từ việc nào?
', '2026-11-09T05:01:21.313Z', 'ASSISTANT', '6c8a77d8-7b00-48f0-8bb6-50e67a1d6a69'),
('722aac10-f535-4bc7-aa59-f630689257f4', 'Tìm việc kế toán tại Hồ Chí Minh, lương từ 25 triệu', '2026-11-09T05:01:31.069Z', 'USER', '6db663d1-fb56-40d5-b4b1-eea13350cbed'),
('b4e9665a-43f4-4989-a326-fb7849d68506', 'Tôi tìm thấy 1 việc làm kế toán phù hợp với tiêu chí của bạn tại Hồ Chí Minh với mức lương từ 30 triệu đồng:

- **Kế Toán Tổng Hợp** tại **CÔNG TY TNHH MẮT VIỆT GROUP** (Hồ Chí Minh)
  - Mức lương: **30.000.000 – 40.000.000 VNĐ**
  - Yêu cầu kỹ năng: Kế toán tổng hợp, Thuế, Báo cáo tài chính, Excel
  - Lý do phù hợp: Khớp hoàn toàn vị trí kế toán tại TP.HCM và vượt mức lương kỳ vọng từ 25 triệu của bạn.

Bạn có thể [xem việc làm](/jobs) để xem chi tiết tin tuyển dụng. Hãy cập nhật thêm kỹ năng vào [CV của tôi](/cv) để chuẩn bị ứng tuyển nhé!', '2026-11-09T05:01:46.139Z', 'ASSISTANT', '6db663d1-fb56-40d5-b4b1-eea13350cbed'),
('bdb0799f-51a1-4fc6-8928-c9e99f5def7c', 'Đơn ứng tuyển gần đây của tôi thế nào?', '2026-11-09T05:01:56.747Z', 'USER', '36ca6b77-5963-4ec8-a9e9-22f35e079ccb'),
('12c97268-36ab-4c70-af4c-c11ee3663316', 'Hiện tại, bạn **chưa có đơn ứng tuyển nào** trên hệ thống FindWork.

Để chuẩn bị ứng tuyển cho các cơ hội nghề nghiệp sắp tới, bạn có thể thực hiện các bước sau:

- **Tải lên hoặc tạo CV**: Chuẩn bị sẵn hồ sơ tại mục [CV của tôi](/cv).
- **Cập nhật thông tin**: Bổ sung tiêu đề, giới thiệu bản thân và kỹ năng trong hồ sơ cá nhân.
- **Tìm kiếm việc làm**: Khám phá danh sách các vị trí đang tuyển dụng tại [xem việc làm](/jobs).

Bạn có muốn tôi hướng dẫn cách bổ sung thông tin hồ sơ để bắt đầu tìm việc không?', '2026-11-09T05:02:05.178Z', 'ASSISTANT', '36ca6b77-5963-4ec8-a9e9-22f35e079ccb'),
('5d48f6b1-3ce4-48fc-8e47-fad42a632310', 'CV của tôi cần cải thiện gì?', '2026-11-09T05:04:22.064Z', 'USER', 'bfa0e6a1-b214-4309-992a-57ec863e4249'),
('33d37958-aa09-40de-9227-e3ff261831de', 'Hiện tại trên hệ thống FindWork, bạn **chưa có bản CV nào** và thông tin hồ sơ cá nhân (tiêu đề, giới thiệu, kỹ năng) vẫn đang trống. 

Để bắt đầu xây dựng một CV ấn tượng với nhà tuyển dụng, bạn nên hoàn thiện các thông tin sau:

- **Tiêu đề hồ sơ:** Nêu rõ vị trí bạn mong muốn ứng tuyển (ví dụ: *QA Engineer*, *Manual Tester*).
- **Kỹ năng chuyên môn:** Bổ sung các công cụ và kỹ năng kiểm thử (ví dụ: Jira, Postman, Selenium, SQL,...).
- **Giới thiệu bản thân:** Tóm tắt ngắn gọn 2-3 câu về kinh nghiệm và mục tiêu nghề nghiệp.
- **Kinh nghiệm làm việc:** Mô tả các dự án kiểm thử thực tế và kết quả bạn đạt được.

Bước tiếp theo, bạn hãy truy cập mục [CV của tôi](/cv) để tải lên bản CV có sẵn hoặc tạo CV mới ngay nhé!', '2026-11-09T05:04:29.567Z', 'ASSISTANT', 'bfa0e6a1-b214-4309-992a-57ec863e4249'),
('506d6ec8-14c6-451e-becb-61d6e8acd055', 'Xin chào anh Nguyen Van A! Em là **FindWork AI Assistant** — trợ lý tuyển dụng và phát triển sự nghiệp của anh trên nền tảng FindWork. Em có thể hỗ trợ anh các công việc sau:

* **Gợi ý việc làm phù hợp**: Đề xuất các vị trí tuyển dụng tương thích với kỹ năng Java, Spring Boot hay Marketing trong hồ sơ và CV của anh.
* **Theo dõi đơn ứng tuyển**: Kiểm tra và cập nhật trạng thái các đơn anh đã nộp (như các đơn tại FPT Software hay Công ty Xuân Huy).
* **Quản lý và xem lại CV**: Tra cứu thông tin các CV anh đã tạo để sẵn sàng cho các cơ hội công việc mới.
* **Hướng dẫn sử dụng nền tảng**: Giải đáp và hướng dẫn anh các thao tác tìm việc, nộp hồ sơ trên FindWork.

Anh có thể bắt đầu bằng việc [xem việc làm phù hợp](/jobs) hoặc [kiểm tra đơn ứng tuyển](/candidate/applications) của mình nhé!', '2026-11-09T04:33:21.505Z', 'ASSISTANT', 'e902ac44-c7ca-48d1-af26-b32acfaec94b'),
('83f295eb-eea0-4b5a-a160-61c54b7ca4c2', 'Hiện tại, hệ thống FindWork **chưa có tin tuyển dụng Kế toán** tại Hồ Chí Minh với mức lương từ 25 triệu VNĐ phù hợp với tìm kiếm của bạn.

Dưới đây là thông tin chi tiết và gợi ý cho bạn:

* **Kết quả tìm kiếm:** Chưa ghi nhận vị trí **Kế toán** mức lương từ 25 triệu VNĐ tại khu vực Hồ Chí Minh trong dữ liệu hiện có.
* **Việc làm hiện có tại TP.HCM:** Hệ thống hiện chỉ có tin tuyển dụng thuộc mảng Kinh doanh/Bất động sản (Nhân Viên Kinh Doanh - CÔNG TY CỔ PHẦN BẤT ĐỘNG SẢN BCONS PS).
* **Tình trạng hồ sơ của bạn:** Tài khoản của bạn hiện chưa bổ sung **Kỹ năng** và chưa tạo **CV** trên FindWork.
* **Lời khuyên:** Việc hoàn thiện hồ sơ và chuẩn bị sẵn CV sẽ giúp nhà tuyển dụng dễ dàng chủ động liên hệ với bạn ngay khi có vị trí Kế toán cấp cao mở tuyển.

Bạn có thể chủ động theo dõi các cơ hội mới tại [Tìm việc làm](/jobs) hoặc cập nhật hồ sơ tại [Tạo CV](/cv).', '2026-11-09T04:33:30.783Z', 'ASSISTANT', 'd39c8a89-3be4-4798-b5ef-df2d22aabd0f'),
('5cf2ec27-5469-4127-959a-def6ae7f306d', 'kế toán tổng hợp là công ty gì?', '2026-11-09T04:43:23.148Z', 'USER', 'e902ac44-c7ca-48d1-af26-b32acfaec94b'),
('0d8a4dea-ed57-47f5-b29c-ce56d533ee5f', 'Chào anh Nguyen Van A, **Kế toán tổng hợp** không phải là tên một công ty, mà là **một vị trí công việc (chức danh chuyên môn)** thuộc bộ phận Tài chính - Kế toán của doanh nghiệp.

Dưới đây là một số thông tin chi tiết về vị trí này:

* **Bản chất vị trí**: Kế toán tổng hợp là người chịu trách nhiệm theo dõi, thu thập, xử lý và tổng hợp toàn bộ số liệu kế toán - tài chính của một doanh nghiệp.
* **Nhiệm vụ chính**: Lập báo cáo tài chính, kê khai và nộp thuế, kiểm tra tính hợp lệ của chứng từ, kiểm soát số liệu từ các kế toán chi tiết (như kế toán kho, kế toán thanh toán, kế toán tiền lương...).
* **Môi trường làm việc**: Vị trí này có ở hầu hết tất cả các loại hình doanh nghiệp (công ty thương mại, sản xuất, dịch vụ, xây dựng...).
* **Yêu cầu chuyên môn**: Cần có kiến thức vững chắc về Luật Kế toán, chuẩn mực kế toán, chính sách thuế và kỹ năng tổng hợp phân tích dữ liệu tài chính.

Nếu anh đang muốn tìm kiếm các cơ hội nghề nghiệp hoặc tham khảo bản mô tả công việc thực tế, anh có thể truy cập ngay vào mục [xem việc làm](/jobs) trên FindWork để tìm kiếm theo từ khóa vị trí mong muốn.', '2026-11-09T04:43:31.384Z', 'ASSISTANT', 'e902ac44-c7ca-48d1-af26-b32acfaec94b'),
('8843334d-4a48-4ebe-9eb5-8812c0308543', 'Bạn có thể giúp gì cho nhà tuyển dụng?', '2026-11-09T05:11:10.638Z', 'USER', '87b4fa55-f447-4822-bac7-d38ac66a26e8'),
('9de3035e-c764-4de0-9ce3-f85f5e0543bd', 'Chào bạn! Với vai trò là **FindWork AI Assistant**, tôi hỗ trợ bạn tối ưu hóa quy trình tuyển dụng và quản lý nhân sự trên hệ thống. 

Tôi có thể giúp bạn:
- **Quản lý tin tuyển dụng**: Theo dõi, đánh giá và đề xuất tối ưu hóa các tin đăng.
- **Sàng lọc hồ sơ**: Phân tích CV và đơn ứng tuyển của các ứng viên gửi về.
- **Tìm kiếm ứng viên**: Gợi ý hồ sơ phù hợp với tiêu chí tuyển dụng của bạn.

Hiện tại, công ty của bạn **chưa tạo hồ sơ** và chưa có tin tuyển dụng nào trên hệ thống. Bước tiếp theo, bạn hãy khởi tạo thông tin doanh nghiệp để bắt đầu đăng tin và thu hút ứng viên nhé!', '2026-11-09T05:11:26.973Z', 'ASSISTANT', '87b4fa55-f447-4822-bac7-d38ac66a26e8'),
('c238a3f5-bcea-4f80-8e9d-af9d6369e933', 'Bạn có thể giúp gì cho nhà tuyển dụng?', '2026-11-09T05:13:23.378Z', 'USER', 'c6abe3b0-6184-4680-be99-16bf14c42315'),
('aa8c8e0f-7f10-4672-9aea-008cb3bd36fb', 'Mình hỗ trợ nhà tuyển dụng **ra quyết định và xử lý công việc tuyển dụng**:

- **Tạo JD**: soạn mô tả, yêu cầu và quyền lợi cho vị trí mới.
- **Ứng viên**: xem số lượng, trạng thái và gợi ý sàng lọc hồ sơ phù hợp.
- **Thống kê**: tin nào nhiều ứng viên, tin nào chưa có hồ sơ, hồ sơ mới trong 7 ngày.
- **Phỏng vấn**: tạo bộ câu hỏi theo vị trí và cấp bậc.

Bạn cần hỗ trợ phần nào trước?
', '2026-11-09T05:13:23.581Z', 'ASSISTANT', 'c6abe3b0-6184-4680-be99-16bf14c42315'),
('bad4605a-3263-47ce-8737-82951041f155', 'Tôi đang có bao nhiêu tin tuyển dụng và ứng viên? Nên cải thiện gì?', '2026-11-09T05:13:24.784Z', 'USER', '6d13aa87-9e55-479c-9ff2-31e1a67aaa36'),
('593833d5-3324-41b1-97c4-34436382146a', 'Hiện tại, bạn đang có **0 tin tuyển dụng** và **0 hồ sơ ứng viên** trên hệ thống do tài khoản chưa khởi tạo thông tin doanh nghiệp.

Để bắt đầu tìm kiếm nhân sự hiệu quả, bạn nên thực hiện các cải thiện sau:

* **Tạo hồ sơ công ty**: Cập nhật logo, địa chỉ, mô tả doanh nghiệp để xây dựng thương hiệu tuyển dụng và gia tăng độ uy tín.
* **Đăng tin tuyển dụng**: Soạn thảo mô tả công việc (JD) rõ ràng về chức danh, yêu cầu kỹ năng, mức lương và đãi ngộ.
* **Tối ưu từ khóa tìm kiếm**: Chọn đúng ngành nghề và địa điểm làm việc để tiếp cận đúng ứng viên tiềm năng.

Bước tiếp theo, bạn có muốn bắt đầu bằng việc [tạo hồ sơ công ty](/company/profile) hoặc [đăng tin tuyển dụng mới](/recruiter/jobs/create) không?', '2026-11-09T05:13:33.727Z', 'ASSISTANT', '6d13aa87-9e55-479c-9ff2-31e1a67aaa36'),
('7ba64923-00cf-4e9a-85d4-023fcc04fbcc', 'Tìm việc kế toán tại Hồ Chí Minh, lương từ 25 triệu', '2026-11-09T05:13:44.544Z', 'USER', 'c1bce06b-ac6e-4c1d-acff-a9cc4f9e9348'),
('343dd9a9-a217-47c7-a588-845fefc211fb', 'FindWork đã tìm thấy **1 vị trí Kế toán tại TP. Hồ Chí Minh** đáp ứng đúng yêu cầu mức lương từ 25 triệu VNĐ trở lên:

* **Kế Toán Tổng Hợp** - **CÔNG TY TNHH MẮT VIỆT GROUP**
  * **Mức lương:** **30.000.000 – 40.000.000 VNĐ**
  * **Địa điểm:** Hồ Chí Minh
  * **Kỹ năng:** Kế toán tổng hợp, Thuế, Báo cáo tài chính, Excel.
  * **Lý do phù hợp:** Vị trí Kế toán tại TP.HCM với mức lương cao hơn yêu cầu 25 triệu VNĐ của bạn.

Do hồ sơ của bạn hiện chưa có CV trên hệ thống, bạn hãy tạo hoặc tải lên CV tại mục [CV của tôi](/cv) trước khi tiến hành ứng tuyển.

**Bước tiếp theo:** Bạn có muốn hoàn thiện hồ sơ ngay hoặc xem thêm danh sách tại trang [xem việc làm](/jobs) không?', '2026-11-09T05:13:54.539Z', 'ASSISTANT', 'c1bce06b-ac6e-4c1d-acff-a9cc4f9e9348'),
('7aeb1932-eda3-4075-92f6-4bcaab183141', 'Bạn có thể làm gì cho tôi?', '2026-11-09T05:13:55.722Z', 'USER', 'f402f58f-f58f-4cdf-8927-8ab61e2fc221'),
('4f3c19e6-d719-42cc-b96f-3f10a8f24b10', 'Mình là trợ lý của FindWork, tập trung vào việc giúp bạn **hoàn thành việc làm hồ sơ và tìm việc**:

- **Tìm việc**: lọc theo vị trí, địa điểm, mức lương — kết quả lấy từ tin đang tuyển thật.
- **CV**: đọc CV hiện tại, gợi ý nội dung, đánh giá chuẩn ATS và so khớp với JD.
- **Ứng tuyển**: tra cứu trạng thái đơn và giải thích bước tiếp theo.
- **Phỏng vấn & nghề nghiệp**: luyện câu hỏi, gợi ý kỹ năng còn thiếu và lộ trình học.

Bạn muốn bắt đầu từ việc nào?
', '2026-11-09T05:13:55.927Z', 'ASSISTANT', 'f402f58f-f58f-4cdf-8927-8ab61e2fc221'),
('3c3a9f48-b81a-4b6e-93f4-11c7762e224b', 'Bạn có thể làm gì?', '2026-11-09T05:15:25.745Z', 'USER', '89523626-2835-4386-b7e4-9cacfecc15d1'),
('9108e7a8-e79e-40ce-9c6e-d5dc4186ee62', 'Mức lương của công việc đó so với mặt bằng chung thế nào?', '2026-11-09T05:23:38.447Z', 'USER', 'c1bce06b-ac6e-4c1d-acff-a9cc4f9e9348'),
('5cc8a9cc-183d-451f-a4e6-785c92ec7485', 'Mình là trợ lý của FindWork, tập trung vào việc giúp bạn **hoàn thành việc làm hồ sơ và tìm việc**:

- **Tìm việc**: lọc theo vị trí, địa điểm, mức lương — kết quả lấy từ tin đang tuyển thật.
- **CV**: đọc CV hiện tại, gợi ý nội dung, đánh giá chuẩn ATS và so khớp với JD.
- **Ứng tuyển**: tra cứu trạng thái đơn và giải thích bước tiếp theo.
- **Phỏng vấn & nghề nghiệp**: luyện câu hỏi, gợi ý kỹ năng còn thiếu và lộ trình học.

Bạn muốn bắt đầu từ việc nào?
', '2026-11-09T05:15:25.931Z', 'ASSISTANT', '89523626-2835-4386-b7e4-9cacfecc15d1'),
('b2a5293f-1f39-4c26-b0b0-7d6ca8d6046c', 'Hiện tại dữ liệu hệ thống của FindWork chưa có thông tin chi tiết về mặt bằng chung thị trường cho vị trí Kế toán tổng hợp tại TP. Hồ Chí Minh. Tuy nhiên, mức lương **30.000.000 – 40.000.000 VNĐ** của công ty Mắt Việt Group là một mức đãi ngộ hấp dẫn và cao hơn yêu cầu từ 25 triệu VNĐ của bạn.

* **Mức lương cụ thể:** 30 - 40 triệu VNĐ, phù hợp với các ứng viên có kinh nghiệm chuyên sâu về Kế toán tổng hợp, Thuế và Báo cáo tài chính.
* **Yêu cầu chuẩn bị:** Do hồ sơ của bạn chưa có CV, bạn nên cập nhật kinh nghiệm làm việc để làm nổi bật năng lực đàm phán mức lương này.

**Bước tiếp theo:** Bạn hãy tải lên CV của mình tại mục [CV của tôi](/cv) để sẵn sàng ứng tuyển vị trí này.', '2026-11-09T05:23:51.676Z', 'ASSISTANT', 'c1bce06b-ac6e-4c1d-acff-a9cc4f9e9348'),
('b8a30b3b-d4bf-4f61-a593-fbf0bc389058', 'TÔI HỌC CNTT THÌ NÊN CHỌN MẪU CV NÀO?', '2026-11-09T07:25:24.043Z', 'USER', 'e87c3c4f-5ec6-46fa-88bd-02a2ad42141e'),
('b87c4a82-d8a0-45b1-b4c4-13c052d5d6df', 'Đối với ngành Công nghệ Thông tin (CNTT), bạn nên chọn mẫu CV có **bố cục tối giản, hiện đại và tập trung vào yếu tố kỹ thuật**. Mẫu CV IT chuẩn cần giúp Nhà tuyển dụng dễ dàng đánh giá năng lực công nghệ và dự án thực tế của bạn trong vòng vài giây.

Một mẫu CV CNTT phù hợp cần đáp ứng các tiêu chí sau:
* **Tập trung vào Kỹ năng & Dự án:** Đặt phần **Kỹ năng chuyên môn** (Java, Spring Boot, PostgreSQL, Docker...) và **Dự án thực tế** ở vị trí nổi bật.
* **Thiết kế đơn giản, chuẩn ATS:** Sử dụng bố cục 1 hoặc 2 cột gọn gàng, font chữ dễ đọc (Roboto, Arial), tránh các họa tiết đồ họa quá phức tạp để hệ thống quét tự động (ATS) dễ đọc dữ liệu.
* **Định lượng kết quả dự án:** Trình bày rõ vai trò, công nghệ sử dụng và kết quả đạt được bằng con số cụ thể (ví dụ: số lượng người dùng, khả năng tối ưu hiệu năng).

Bạn có thể tạo và tùy chỉnh mẫu CV phù hợp tại mục [CV của tôi](/cv).

**Bước tiếp theo:** Bạn có muốn tôi hướng dẫn cách sắp xếp phần Kỹ năng và Dự án lập trình trong CV sao cho thu hút nhà tuyển dụng IT nhất không?', '2026-11-09T07:25:53.358Z', 'ASSISTANT', 'e87c3c4f-5ec6-46fa-88bd-02a2ad42141e'),
('e5c98b1d-936f-4161-b1ea-c52ecaa4d9d0', 'hãy cho toi để tôi bấm vào mẫu đó luôn tôi tìm không ra', '2026-11-09T07:27:21.061Z', 'USER', 'e87c3c4f-5ec6-46fa-88bd-02a2ad42141e'),
('d1abe3da-49f9-40e9-8fff-8d13410c26f5', 'Bạn có thể truy cập trực tiếp vào trang tạo và quản lý mẫu CV của FindWork tại đường dẫn: **[CV của tôi](/cv)**.

Tại trang này, bạn thực hiện theo các bước sau để chọn mẫu:

* Nhấn vào liên kết **[CV của tôi](/cv)**.
* Chọn **Tạo CV mới** hoặc nhấn vào nút tạo theo mẫu.
* Chọn các mẫu CV thuộc phong cách **Hiện đại** hoặc **Tối giản** (dành cho khối Kỹ thuật/IT) để dễ dàng hiển thị nổi bật các kỹ năng như **Java, Spring Boot, PostgreSQL, Docker**.

Bạn có muốn tôi hỗ trợ rà soát lại thông tin kỹ năng và kinh nghiệm trên hồ sơ **Senior Java Developer** của bạn trước khi bắt đầu tạo CV mới không?', '2026-11-09T07:27:50.667Z', 'ASSISTANT', 'e87c3c4f-5ec6-46fa-88bd-02a2ad42141e')
ON CONFLICT DO NOTHING;

-- Table: public.ai_tool_results (1 rows)
INSERT INTO public.ai_tool_results ("id", "created_at", "input_data", "result_data", "score", "title", "tool", "updated_at", "user_id") VALUES
('8800dac6-29d6-450c-8cc0-a98a13a470bb', '2026-11-09T07:01:41.466Z', '{"jobId":"e69c20d3-0a4c-45bf-9271-79d61b0b39cc","language":"vi"}', '{"id":null,"jobId":"e69c20d3-0a4c-45bf-9271-79d61b0b39cc","jobTitle":"Senior Java Backend Engineer (Spring Boot)","candidates":[{"applicationId":"6bb2fb4c-8fc6-4f54-be27-441e7e4d3ecc","candidateId":"5cec9d1a-51bc-45fd-8cf8-ae69481710a2","name":"Nguyen Van Test","email":"candidate_final@example.com","applicationStatus":"APPLIED","appliedAt":"2026-11-02T09:51:46.826047Z","score":100,"matchedSkills":["Java","Spring Boot","PostgreSQL","Docker"],"missingSkills":[],"experienceSummary":"","reason":"Ứng viên có các kỹ năng kỹ thuật phù hợp với yêu cầu (Java, Spring Boot, PostgreSQL, Docker), nhưng hồ sơ hoàn toàn thiếu thông tin về kinh nghiệm làm việc và học vấn để đối soát với yêu cầu 3 năm kinh nghiệm.","unverified":["Số năm kinh nghiệm làm việc thực tế với Java và Spring Boot","Kinh nghiệm làm việc với Java 21 và kiến trúc microservices","Trình độ học vấn và các dự án đã tham gia"]},{"applicationId":"d6a64ab5-4015-4629-b7a3-b707cf3ad909","candidateId":"7f818179-768b-419c-8cd4-3e8fffca014d","name":"Nguyen Van A","email":"candidate1@example.com","applicationStatus":"REVIEWING","appliedAt":"2026-11-06T03:35:35.549606Z","score":100,"matchedSkills":["Java","Spring Boot","PostgreSQL","Docker"],"missingSkills":[],"experienceSummary":"Chuyên viên Marketing @ Công ty Cổ phần An Phát;","reason":"Ứng viên liệt kê đủ các kỹ năng kỹ thuật cần thiết, tuy nhiên lịch sử làm việc hiện tại là Chuyên viên Marketing nên chưa thể hiện rõ năng lực phát triển phần mềm Backend chuyên sâu.","unverified":["Số năm kinh nghiệm lập trình Java Backend thực tế","Kinh nghiệm triển khai Java 21, Docker và PostgreSQL trong dự án sản phẩm","Kinh nghiệm xây dựng hệ thống microservices cho lượng người dùng lớn"]}],"summary":"Cả hai ứng viên đều liệt kê đầy đủ bộ kỹ năng kỹ thuật yêu cầu, tuy nhiên chưa ứng viên nào cung cấp đủ bằng chứng về số năm kinh nghiệm thực tế (tối thiểu 3 năm) cũng như năng lực phát triển hệ thống microservices quy mô lớn.","provider":"gemini:gemini-3.5-flash"}', 100, 'Sàng lọc ứng viên: Senior Java Backend Engineer (Spring Boot)', 'CANDIDATE_SCREENING', '2026-11-09T07:01:41.466Z', '6cb0d9cc-1bca-4429-8583-101ac7d54586')
ON CONFLICT DO NOTHING;

-- Table: public.applications (4 rows)
INSERT INTO public.applications ("id", "job_id", "user_id", "resume_url", "cover_letter", "status", "applied_at", "is_favorite", "recruiter_note") VALUES
('6bb2fb4c-8fc6-4f54-be27-441e7e4d3ecc', 'e69c20d3-0a4c-45bf-9271-79d61b0b39cc', '5cec9d1a-51bc-45fd-8cf8-ae69481710a2', 'https://iruomuoqayiqtwygswzx.supabase.co/storage/v1/object/public/resumes/cv.pdf', 'Toi rat quan tam den vi tri nay va mong muon ung tuyen.', 'APPLIED', '2026-11-02T09:51:46.826Z', FALSE, NULL),
('54c7ac29-2872-4c1e-98f6-6adee4569c8b', '91698ab4-8a33-49f2-8e76-2a820171a82e', '2b1e4e71-6975-4b4e-98ea-a61d9fd1e1c2', 'https://iruomuoqayiqtwygswzx.supabase.co/storage/v1/object/public/findwork-uploads/resumes/cf40f477-b118-48bb-b1ea-7ec96a346097.pdf', 'Công ty phá sản cmn nó đi', 'APPLIED', '2026-11-04T10:14:40.296Z', FALSE, NULL),
('97a9b05e-7ef9-4618-8247-4c2293ac112f', '91698ab4-8a33-49f2-8e76-2a820171a82e', '7f818179-768b-419c-8cd4-3e8fffca014d', 'https://iruomuoqayiqtwygswzx.supabase.co/storage/v1/object/public/findwork-uploads/resumes/cffbd50e-2249-4857-aee7-64ed18f6d136.pdf', 'Toi co 3 nam kinh nghiem frontend va mong muon ung tuyen vi tri nay.', 'APPLIED', '2026-11-07T03:53:43.478Z', FALSE, NULL),
('d6a64ab5-4015-4629-b7a3-b707cf3ad909', 'e69c20d3-0a4c-45bf-9271-79d61b0b39cc', '7f818179-768b-419c-8cd4-3e8fffca014d', 'https://iruomuoqayiqtwygswzx.supabase.co/storage/v1/object/public/findwork-uploads/resumes/032c7db3-f786-430a-a3b1-16196bfe39a1.pdf', 'Tôi có 5 năm kinh nghiệm Java/Spring Boot và rất mong muốn tham gia đội ngũ FPT Software.', 'REVIEWING', '2026-11-06T03:35:35.549Z', FALSE, 'Ghi chu test API')
ON CONFLICT DO NOTHING;

-- Table: public.companies (32 rows)
INSERT INTO public.companies ("id", "user_id", "name", "logo_url", "website", "description", "location", "created_at", "updated_at", "industry", "tax_code", "banner_url", "benefits", "company_size", "culture", "email", "founded_year", "phone", "verification_note", "is_verified") VALUES
('b2b5cae2-5484-4b34-bd36-bfbe61bbc23e', 'c554028d-43be-4abf-8805-88a642a098cb', 'Công ty TNHH Xuân Huy', 'https://iruomuoqayiqtwygswzx.supabase.co/storage/v1/object/public/findwork-uploads/logos/fcf27acd-17ba-48c8-8638-0056d310d936.jpg', 'https://fpt.com/', 'Đây là công ty do anh Phan Trần Xuân Huy thành lập cùng với anh Nguyễn Đình Nhàng, chuyên tuyển dụng những người có trình độ công nghệ cao nhằm mục đích giới thiệu khách hàng những khuyến mãi, ưu đãi đặc biệt, hỗ trợ khách hàng về vấn đề dính líu tội phạm như mai túy, chất cấm, v.v.... Trụ sở chính hoạt động ở bên Campuchia.', 'Đà Nẵng', '2026-11-04T09:20:56.259Z', '2026-11-04T09:20:56.259Z', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('fe050c01-ef8a-48dd-9a46-593afdfca160', '6cb0d9cc-1bca-4429-8583-101ac7d54586', 'FPT Software Đà Nẵng', 'https://iruomuoqayiqtwygswzx.supabase.co/storage/v1/object/public/findwork-uploads/logos/0badee0e-ecd4-44dd-ae86-0265953926c8.png', 'https://fptsoftware.com', 'Tập đoàn công nghệ hàng đầu Việt Nam cung cấp giải pháp chuyển đổi số toàn cầu. Môi trường làm việc chuyên nghiệp, nhiều cơ hội phát triển.', 'Đà Nẵng', '2026-11-02T09:36:54.600Z', '2026-11-09T07:02:55.052Z', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('a0521e86-bfed-42f4-b64c-db48483103b2', '2980d0b4-b5c5-4d43-9005-eb341de9dc1d', 'Công ty TNHH TM&ĐT LA.MA.SON', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/cong-ty-tnhh-tmdt-la-ma-son-5f325ac8a2760.jpg', NULL, 'Công ty TNHH TM&ĐT La.Ma.Son bao gồm một chuỗi các cửa hàng LamaSon10k, chuyên bán lẻ các mặt hàng về đồ tiêu dùng hàng ngày.', '207 Tô Hiệu - Cầu Giấy - Hà Nội', '2026-11-07T06:38:48.088Z', '2026-11-07T06:38:48.088Z', 'Bán buôn đồ dùng khác cho gia đình', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('545fe29c-8f21-4d9f-9a8a-092c1854528f', 'fe434cd8-e233-4da2-885a-7f7f81a74c52', 'CÔNG TY TNHH FOXSCORE', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/ELdaFFf6oJ54wQkjBrRjZkqnnY0tKDui_1775197933____e0b41605feb9b8252ee5edd5a090ba69.png', 'https://foxscorecompany.vn/', 'FOXSCORE – NỀN TẢNG THỂ THAO THÔNG MINH
Ra đời năm 2025, FOXSCORE là nền tảng thể thao thế hệ mới tiếp cận ứng dụng AI và dữ liệu lớn để mang đến trải nghiệm thể thao nhanh, chính xác và cá nhân hóa cho người hâm mộ tại Việt Nam và trên toàn cầu.
Ứng dụng cung cấp dữ liệu, thông tin tốt nhất đến từ đội ngũ trẻ giúp người dùng nắm bắt mọi diễn biến chỉ trong một chạm.
Không chỉ dừng lại ở việc cung cấp dữ liệu, FOXSCORE chủ động lọc và tái cấu trúc dữ liệu thể thao, loại bỏ những thông tin nhiễu để mang đến nguồn dữ liệu chất lượng cao nhất, phục vụ cho huấn luyện viên, đội tuyển và người hâm mộ có thể tiếp cận thống kê và phân tích chuyên sâu hàng đầu tại Đông Nam Á.
Ngoài ra, FOXSCORE còn xây dựng cộng đồng người hâm mộ năng động, nơi mọi người có thể đua top, tham gia dự đoán cùng các chuyên gia, tích điểm và chia sẻ niềm đam mê thể thao mỗi ngày.
Với sứ mệnh “Kết nối người hâm mộ – Tôn vinh thể thao – Dẫn đầu bằng công nghệ”, FOXSCORE "TIÊN PHONG" trong lĩnh vực công nghệ hóa thể thao, hướng tới trở thành nền tảng dữ liệu và giải trí thể thao hàng đầu khu vực Đông Nam Á – nơi người dùng không chỉ xem, mà còn hoà mình vào đó.', '62/8-10 Trương Công Định, Phường Tân Bình, TP HCM', '2026-11-07T06:38:49.791Z', '2026-11-07T06:38:49.791Z', 'Hoạt động các trang mạng xã hội và hoạt động phân phối nội dung khác', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('ef886c03-42b6-4545-a598-eccbedf9533b', 'f578811a-4e6e-40d4-ac3c-9a4797519650', 'CÔNG TY TRÁCH NHIỆM HỮU HẠN R.P', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/67edfd4a657171743650122.png', NULL, 'VĂN PHÒNG ĐẠI DIỆN CÔNG TY TRÁCH NHIỆM HỮU HẠN R.P
Công ty TNHH R.P thành lập vào năm 2003 là đơn vị tiên phong trong lĩnh vực cung cấp dịch vụ Thiết kế – Sản xuất – Thi công Trang trí Gỗ Nội thất tại Việt Nam.
 Trong hành trình 20 năm phát triển mạnh mẽ, RP Group đã vươn mình xây dựng hệ sinh thái với mô hình kinh doanh mở rộng đa ngành nhằm nâng tầm giải pháp cung ứng sản phẩm, dịch vụ cho thị trường trong và ngoài nước.
Văn phòng đại diện: 802 – R1, Tòa nhà Ever Rich, 968, Đường 3 tháng 2, P.15, Q.11, TP. Hồ Chí Minh, Việt Nam
Văn phòng Đà Nẵng: Tầng 6, Tòa nhà PVFC, Đường 30/4, P. Hòa Cường Bắc, Q. Hải Châu, TP Đà Nẵng, Việt Nam
Nhà máy sản xuất: 407 Đoàn Nguyễn Tuấn, Xã Hưng Long, Huyện Bình Chánh, Thành phố Hồ Chí Minh, Việt Nam
Website: www.redpoint.com.vn', 'R1 - 08 - 02 Tòa Nhà Everrich, Số 968 Đường 3/2, Phường 15, Quận 11,  Thành phố Hồ Chí Minh, Việt Nam', '2026-11-07T06:38:51.394Z', '2026-11-07T06:38:51.394Z', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('d8aced10-4195-40c4-87d5-117e922a63e5', '157321c3-816d-44ba-b923-feb328d90e14', 'CÔNG TY CỔ PHẦN KIẾN TRÚC VÀ NỘI THẤT ĐỒNG GIAO', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/cong-ty-co-phan-kien-truc-va-noi-that-dong-giao-5de39f97a083a38bd21f448de71702b0-673c422307745.jpg', NULL, 'Công ty hoạt động trong lĩnh vực thiết kế kiến trúc và thi công trọn gói nội thất nhà ở dân dụng​', '1029 Lê Thanh Nghị, TP Hải Dương', '2026-11-07T06:39:56.239Z', '2026-11-07T06:39:56.239Z', 'Hoạt động kiến trúc và tư vấn kỹ thuật có liên quan', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('a97a94fe-f19c-46f1-9fef-5c7f54ed4119', '2251edc7-d500-4586-90ed-1e1f40fe6e6b', 'CÔNG TY CỔ PHẦN BPO MẮT BÃO', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/cong-ty-co-phan-bpo-mat-bao-06f3cfb8d852c17b8be7c63dc67bb112-66d036d0b66c1.jpg', 'http://matbaobpo.com/', 'Công ty Cổ phần BPO Mắt Bão là một trong những nhà cung cấp dịch vụ Thuê ngoài quy trình Kinh doanh tốt nhất Việt Nam. Được biết đến với dịch vụ chuyên nghiệp trên nền tảng kinh doanh “Hợp tác – Chuyên nghiệp – Cùng phát triển”, nền văn hóa doanh nghiệp đặc sắc, với hơn 2000 nhân sự trên cả nước.
Với kinh nghiệm chuyên môn sâu sắc, đội ngũ nhân viên giàu kinh nghiệm, quy trình triển khai dịch vụ bài bản, quy mô trên cả nước, Mắt Bão BPO định hướng phát triển bền vững và khẳng định vị thế là một trong những nhà cung cấp dịch vụ Thuê ngoài (Outsourcing) uy tín nhất Việt Nam.', '12A Núi Thành, Phường 13, Quận Tân Bình, Tp.Hồ Chí Minh', '2026-11-07T06:40:27.631Z', '2026-11-07T06:40:27.631Z', 'Cung ứng nguồn nhân lực khác', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('19dd19de-d92a-4a6e-894d-47e90bac6c67', 'fed1136b-e06b-4197-ad5f-fd046193abda', 'CÔNG TY TNHH TƯ VẤN DU HỌC SHARING TAIWAN', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/6aed53e9683341793938409.jpg', 'https://sharingtaiwan.vn/', 'Sharing Taiwan là đơn vị chuyên tư vấn và đào tạo du học Đài Loan, hướng tới việc trở thành cầu nối giữa học sinh, sinh viên Việt Nam và nền giáo dục Đài Loan.
Các dịch vụ chính của Sharing Taiwan bao gồm tư vấn chọn trường – chọn ngành, xây dựng lộ trình du học, chuẩn bị hồ sơ, hỗ trợ visa, đào tạo tiếng Trung/TOCFL và đồng hành cùng học viên trước và sau khi sang Đài Loan. Công ty tư vấn nhiều chương trình như hệ 1+4, hệ ngôn ngữ, hệ chính quy, vừa học vừa làm và sau đại học.
Điểm khác biệt của Sharing Taiwan nằm ở đội ngũ có kinh nghiệm học tập, làm việc và tuyển sinh trực tiếp tại Đài Loan, qua đó cung cấp thông tin thực tế về trường học, ngành học và lộ trình phù hợp với năng lực cũng như điều kiện của từng học viên.', '30 LK09 Khu Dọc Bún 1, Phường La Khê, Quận Hà Đông', '2026-11-07T06:39:59.615Z', '2026-11-07T06:39:59.616Z', 'Hoạt động hỗ trợ giáo dục khác', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('2c0964be-5591-478c-8efe-91a747effc87', 'f88c5ac6-67d8-4c57-a63f-2767fdcc5d06', 'Công Ty TNHH Đầu Tư Xây Dựng Hưng Nghiệp Phú', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/R9o621eEQ7D3myxvbP9ZEUrUh5w0O0Nf_1791336055____6396627448505486272647908a4e4252.png', 'https://www.xaydunghungnghiepphu.com/', 'HƯNG NGHIỆP PHÚ
Bền Vững Theo Thời Gian
Được thành lập từ năm 2018, Công ty TNHH Đầu Tư Xây Dựng Hưng Nghiệp Phú luôn tiên phong trong việc phát triển, xây dựng các dự án bất động sản công nghiệp tại Việt Nam, không ngừng nỗ lực tạo dựng nên những sản phẩm đạt tiêu chuẩn quốc tế và chất lượng hoàn hảo. Các công trình Hưng Nghiệp Phú thực hiện luôn đáp ứng đầy đủ mọi yêu cầu cao nhất trong thiết kế, gia công, lắp dựng, đạt tính thẩm mỹ cao, với tiến độ thi công và chi phí đầu tư thấp nhất. Hưng Nghiệp Phú luôn xem lợi ích của khách hàng là tiêu chí thành công. Cam kết phục vụ khách hàng tốt nhất khi quý khách hàng đã đặt niềm tin tại Công ty TNHH Đầu Tư Xây Dựng Hưng Nghiệp Phú!', 'Số 219 Đường Phạm Ngọc Thạch, Khu Phố Hiệp Thành 5, Phường Phú Lợi, TP Hồ Chí Minh, Việt Nam', '2026-11-07T06:40:00.998Z', '2026-11-07T06:40:00.998Z', 'Xây dựng nhà không để ở', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('cde8d0df-30dd-4a32-a628-b50dc5387121', '3d69dbd7-cc6a-428f-bc09-3a6dda8f5999', 'CÔNG TY CỔ PHẦN BẤT ĐỘNG SẢN BCONS PS', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/VBj5P3bdjiTXJw7KtSRnm9RSkSQ52yks_1789110202____2f59850279cce89651288ddd4b04357b.jpg', 'https://bconsps.com.vn/', 'Bcons PS Land tiền thân là phòng kinh doanh dự án của Tập đoàn Bcons. Được thành lập xuất phát từ nhu cầu thực tiễn là cầu nối trực tiếp đến quý khách hàng, đồng thời nâng cao chất lượng dịch vụ của Tập đoàn Bcons hơn nữa.
c
Sứ mệnh của Bcons PS Land là mang đến giá trị khác biệt, là bạn đồng hành cùng quý khách hàng trong việc hiện thực hóa ước mơ an cư lập nghiệp. Nhiệm vụ mang đến các sản phẩm chất lượng mang thương hiệu Bcons, là kim chỉ nam để Bcons PS Land ngày càng phát triển, trở thành chủ đầu tư uy tín hàng đầu Việt Nam

Bcons PS Land được thành lập với mục tiêu trở thành một trong những chủ đầu tư dự án căn hộ hàng đầu phía Nam. Với sứ mệnh mang đến nhà ở vừa túi tiền cho người dân. Cũng như là phương châm cũng như triết lý kinh doanh của Bcons PS Land.

Với sự ủng hộ cũng như nằm trong một hệ thống sinh thái Bcons vô cùng đa dạng. Bcons PS Land hứa hẹn mang đến những giá trị thiết thực nhất cho quý khách hàng.', '176/1-176/3 Đường Nguyễn Văn Thương, Phường Thạnh Mỹ Tây, TP Hồ Chí Minh, Việt Nam', '2026-11-07T06:40:24.909Z', '2026-11-07T06:40:24.909Z', 'Dịch vụ trung gian cho hoạt động bất động sản', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('c892f461-f164-4d84-9b41-ca52fbf3181a', 'acd76f37-3d08-4fe0-9735-9879c114eee3', 'Công ty Cổ phần Đầu tư Xây dựng NHS', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/64c6c877fe948b4bf9fdc9c364f023f1-6349171cb2ddc.jpg', 'https://nhsgroup.com.vn/', 'Lĩnh vực Bất động sản, Xây dựng. Cương vị Chủ Đầu Tư.
Sứ mệnh: Làm hài lòng những khách hàng khó tính nhất bằng chất lượng tốt nhất phù hợp với giá trị của từng sản phẩm góp phần xây dựng diện mạo đô thị hiện đại và thịnh vượng.
Tầm nhìn: Trở thành thương hiệu bất động sản được khách hàng, đối tác và xã hội tin tưởng lựa chọn nhờ chất lượng, uy tín và giá trị bền vững.', 'CÔNG TY CỔ PHẦN ĐẦU TƯ XÂY DỰNG NHS', '2026-11-07T06:40:26.319Z', '2026-11-07T06:40:26.319Z', 'Kinh doanh bất động sản, quyền sử dụng đất thuộc chủ sở hữu, chủ sử dụng hoặc đi thuê', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('24e6ec58-3a09-4d8d-a7ed-e2bb4b395170', '4cbbc293-4c1d-4884-a026-30a59211124c', 'Công ty Cổ phần Tập đoàn OSB', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/dVOGnbCTJKJy3rYh6mm69ginmOq6kRDf_1747276644____6a9e5f78dfe9d9cd606fc741558ccd22.png', 'https://osbholding.com', 'Công ty Cổ phần Tập đoàn OSB – Đại lý ủy quyền chính thức của Tập đoàn Alibaba.com tại Việt Nam từ 2009
OSB đang mở ra cơ hội cho tất cả mọi người ở bất cứ nơi đâu. Khi OSB nhìn ra thế giới, chúng tôi nhìn thấy những cơ hội đang chờ được mở khóa. Đó là lý do tại sao chúng tôi luôn hướng tới những giải pháp, công nghệ tối ưu nhằm mục đích tư vấn, mang lại cơ hội kết nối, kinh doanh cũng như chuyển giao công nghệ, sản phẩm dịch vụ có chất lượng cao tới khách hàng. OSB đã xây dựng và duy trì một phong cách phục vụ đẳng cấp, đáp ứng càng ngày càng nhiều nhu cầu của khách hàng với thời gian ngày càng rút ngắn và hiệu quả ngày càng nâng cao. Chính điều này đã mang lại hiệu quả kinh tế cho khách hàng trong bối cảnh kinh tế hội nhập.
Từ những nền móng ban đầu, đến nay OSB đã mở rộng quy mô hoạt động và phát triển mạnh mẽ trên toàn quốc, bao gồm 1 trụ sở chính, 2 trạm Hub, 4 văn phòng đại diện và một nhà máy rộng hơn 40.000 m2 với công nghệ, máy móc hiện đại cùng đội ngũ chuyên gia lành nghề, giàu kinh nghiệm. Chúng tôi tự tin đáp ứng những yêu cầu khắt khe nhất từ tất cả các khách hàng, đối tác trong nước và quốc tế, tiến tới mục tiêu triển khai toàn diện các dịch vụ hỗ trợ, giải pháp kinh doanh và đẩy mạnh nghiên cứu sản xuất sản phẩm công nghệ cao, giúp các khách hàng khai thác tối đa sức mạnh của công nghệ, viễn thông, thương mại điện tử trong việc phát triển kinh doanh, hợp tác, đầu tư, cũng như thực hiện nhiều dự án tại Việt Nam và toàn cầu.
Tầm nhìn
OSB định hướng trở thành một tập đoàn công nghệ viễn thông và thương mại điện tử, phát triển bền vững trên cơ sở kết hợp sức mạnh tri thức, tính đoàn kết tập thể và công nghệ ở một tầm cao mới. Với cơ cấu gọn nhẹ, khả năng tài chính vững mạnh và kinh doanh ổn định cùng phương pháp quản trị doanh nghiệp hiệu quả chuyên nghiệp, OSB đang ngày càng khẳng định vị trí và vị thế của một Doanh nghiệp tiên phong trong lĩnh vực Công nghệ, Viễn thông và Thương mại điện tử tại thị trường Việt Nam, vươn ra khu vực và quốc tế.
Sứ mệnh
Kết hợp công nghệ, tri thức của thời đại và trí tuệ của đội ngũ chuyên gia Việt Nam tạo nên giá trị riêng biệt, góp phần vào sự phát triển chung của doanh nghiệp và xã hội.
Xây dựng môi trường doanh nghiệp năng động, sáng tạo, nhân văn.
Tạo động lực gắn kết sự phát triển của cá nhân với sự phát triển của công ty, tạo ra việc làm, mang lại cuộc sống với những giá trị đích thực cho cán bộ, nhân viên.
Những giá trị cốt lõi
Sau nhiều năm hoạt động và trải qua những biến động của thời cuộc, OSB vẫn luôn kiên định với những giá trị cốt lõi mà Ban lãnh đạo đã đặt ra từ những ngày đầu:
Chuyên nghiệp – Sáng tạo – Đoàn kết – Đổi mới – Hiệu quả.', 'Vp.Hà Nội: Tòa nhà Detech Tower, số 8 Tôn Thất Thuyết, phường Cầu Giấy, thành phố Hà Nội - Vp.HCM: Số 180-182 Lý Chính Thắng, phường Nhiêu Lộc, thành', '2026-11-07T06:38:46.388Z', '2026-11-07T06:58:49.226Z', 'Tư vấn máy tính và quản lý cơ sở hạ tầng máy tính', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('8f73bba7-04a5-497d-9343-2d4f319afcf8', 'fa593491-d68f-4a4c-8a14-4ae78cd42be7', 'Công Ty TNHH Công Nghệ Index', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/AcfLBGSU88irbY6C8PNruyFEoYVXg1YF_1782380029____ac09192ae400514ea3e526f7f321b0bc.png', 'https://index.net.vn/', 'Công ty TNHH Công nghệ Index (Sau đây gọi tắt là INDEX) thành lập năm 2016
- Trụ sở chính: Tòa nhà Nam Cường, La Khê, Hà Đông, Hà Nội
- Chi nhánh HCM:  Bcons Plaza 22A/6 Thống Nhất, Đông Hòa, Dĩ An, Bình Dương
Trong nhiều năm, INDEX là Nhà cung cấp hàng đầu các Giải pháp nâng cao hiệu quả sản xuất và bảo đảm chất lượng cho các ngành công nghiệp điện tử, ô tô – xe máy và Công nghiệp phụ trợ tại Việt Nam.
Với Công nghệ tiên tiến, cải tiến liên tục và lực lượng chuyên gia giàu kinh nghiệm, chúng tôi thấu hiểu sâu sắc những gì doanh nghiệp FDI mong muốn để hoạt động tốt tại thị trường Việt Nam.
Để đồng hành cùng Khách hàng và nâng cao chất lượng dịch vụ cũng như hiệu quả sản xuất, chúng tôi dày công tìm kiếm và chọn lựa các nhà cung cấp uy tín, có Hệ thống kiểm soát chất lượng tiêu chuẩn quốc tế như ISO 9001:2008
SỨ MỆNH
Trở thành doanh nghiệp hàng đầu về cung cấp các giải pháp chất lượng cho Ngành công nghiệp phụ trợ.Với nền tảng cung cấp dịch vụ tới Khách hàng tốt nhất.Và mang lại cuộc sống cho mọi người tốt đẹp hơn.
GIÁ TRỊ CỐT LÕI
Tận tâm với khách hàng: Mỗi người Index đều luôn luôn lắng nghe, đáp ứng tốt mọi nhu cầu của KH bằng thái độ chuẩn mực và sự chỉn chu trong từng dịch vụ.
Phối hợp chặt chẽ: Nhân sự Index hiểu rõ về công việc và quy trình làm việc, luôn luôn lắng nghe, phối hợp và giúp đỡ đối tác cũng như đồng nghiệp cùng đạt hiệu quả tốt nhất trong công việc.
Ý chí phát triển bản thân. Nhân sự Index thường xuyên được đào tạo kỹ năng và chuyên môn, ham học hỏi, chăm chỉ và lắng nghe, luôn có chí tiến thủ và đam mê công việc.
ĐỐI TÁC
Hiện nay, các Tập đoàn hàng đầu Thế giới như Samsung, LG, Brother, Nidec Group, Mektec, Hoya, MEIKO... đã tin tưởng và lựa chọn INDEX như một đối tác thân thiết, đáng tin cậy
Website: https://index.net.vn/', 'Tầng 17, Toà nhà NAM CƯỜNG Building, La Khê, Hà Đông, Hà Nội, Vietnam', '2026-11-07T06:40:28.917Z', '2026-11-07T06:40:28.917Z', 'Sản xuất sản phẩm từ plastic', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('1de57cb2-ae9e-42a7-bc1f-fda6ae15ff56', '2f9fa782-c036-40b7-955a-bcb755b4ebb5', 'CÔNG TY TNHH TM DV DU LỊCH SÀI GÒN LUXURY', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/bxCHXyC5w5kEvuBuMENq91GOd63LAByH_1756952006____d7a484af658491ae2eabe103d2069ad4.jpg', 'https://saigonluxurygroup.com/', 'Saigon Luxury Travel là một thương hiệu doanh nghiệp kinh doanh lữ hành du lịch chất lượng tại Việt Nam của CÔNG TY TNHH TM DV DU LỊCH SÀI GÒN LUXURY. Với  tầm nhìn, sứ mạng và giá trị cốt lõi.
Tầm nhìn:
Phấn đấu trở thành một trong 10 doanh nghiệp lữ hành hàng đầu tại Việt Nam vươn mình ra thế giới.
Sứ mạng:
1. Kết nối những vẻ đẹp tinh hoa của thiên nhiên, văn hoá xứ sở đến với mọi người
2. Kiến tạo nhiều giá trị trải nghiệm góp phần cho mỗi hành trình của khách hàng thêm thi vị và đặc sắc.
3. Khám phá nhiều hành trình độc đáo và đáng giá
Giá trị cốt lõi:
1. Giải pháp hướng đến khách hàng là trọng tâm
2. Hành động theo cam kết chất lượng
3. Tốc độ phục vụ linh hoạt và hiệu quả
4. Chăm sóc bền lâu
5. Đổi mới và sáng tạo không ngừng
6. Trung thực, uy tín và chuyên nghiệp
7. Trách nhiệm cộng đồng cao
Thêm thông tin chi tiết vui lòng tham khảo tại: https://saigonluxurygroup.com
Rất mong được Quý khách hàng, Quý đối tác yêu thương và ủng hộ.', '37/8 Nguyễn Minh Hoàng, P. 12, Q. Tân Bình, Tp. Hồ Chí Minh', '2026-11-07T06:40:52.340Z', '2026-11-07T06:40:52.340Z', 'Điều hành tua du lịch', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('49c02654-cab2-4cc8-b35e-24a37783e4b6', '68c01330-8b8f-4cdb-99f0-8f87e69e0830', 'CÔNG TY TNHH THƯƠNG MẠI XÂY DỰNG S-LINK', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/6ae44fc6cc5f91793347526.jpg', 'https://s-linkgroup.com/', 'Được thành lập từ năm 2015, CÔNG TY TNHH THƯƠNG MẠI XÂY DỰNG S-LINK luôn đặt chữ tín, chất lượng, bền vững lên hàng đầu, luôn phục vụ khách hàng một cách chuyên nghiệp, an toàn, tận tâm và trách nhiệm. Cùng với sự uy tín về chất lượng và tính cam kết cao, giao công trình cho S-LINK, chính là sự bảo đảm hoàn công đúng tiến độ, đúng chất lượng.

CÔNG TY TNHH THƯƠNG MẠI XÂY DỰNG S-LINK là một trong những đơn vị dẫn đầu trong việc thi công các công trình xây dựng, san lấp mặt bằng, gia cố hút chân không, xử lý đất nền yếu, xây dựng cơ sở hạ tầng... Liên tục tham gia những dự án lớn trên khắp Việt Nam đã khẳng định vị thế và thương hiệu S-LINK ngày càng lớn trên thị trường. Các lĩnh vực chủ yếu của chúng tôi như sau:

San lấp mặt bằng.
Xử lý nền đất yếu (VCM. SCP, DCM. FD, MS).
Xây dựng công trình đường sắt, đường bộ và cầu.
Xây dựng công trình kỹ thuật dân dụng.
Xây dựng công trình công ích.
Cho thuê thiết bị, máy móc và đồ dùng hữu hình khác
S-LINK đã và đang tham gia các dự án và được các Đối tác, Chủ đầu tư, Nhà thầu chính đánh giá cao về chất lượng, tiến độ và xây dựng được lòng tin với các Đối tác.

Sở hữu trang thiết bị máy móc hiện đại cùng với đội ngũ kỹ sư và kỷ thuật viên lành nghề đầy nhiệt huyết, và tinh thần cải tiến liên tục, S-LINK không ngừng nghiên cứu ứng dụng công nghệ xây dựng tiên tiến hàng đầu thế giới vào thi công công trình để đáp ứng tốt nhất những yêu cầu nghiêm ngặt về mặt kỹ thuật, nâng cao chất lượng cho ngành xây dựng Việt Nam.

Với kinh nghiệm thi công, năng lực thiết bị và đội ngũ chuyên gia, kỹ sư và công nhân lành nghề S-LINK đã và đang hướng tới những mục tiêu phát triển cao hơn để khẳng định chính mình và xây dựng nền tảng vững chắc để vươn lên tầm cao mới.', '311-M21 Đường số 7, Khu phố 17, Phường Bình Trưng, TP Hồ Chí Minh, Việt Nam', '2026-11-07T06:40:53.699Z', '2026-11-07T06:40:53.699Z', 'Xây dựng công trình đường bộ', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('825fa3b0-e72a-49bb-8dd1-888598392579', '5a7ee3f3-4a24-4d7b-ba41-649afb332f93', 'CÔNG TY TNHH HUY PHONG MIỀN NAM', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/6a6c1d385c93d1785470264.png', 'https://huyphonggroup.vn/', 'Công ty Cổ phần Huy Phong – Nhà nhập khẩu và phân phối chuyên nghiệp các sản phẩm rượu ngoại nổi tiếng trên thế giới được thành lập từ năm 2001 với mô hình là một doanh nghiệp nhỏ và vừa. Cho đến nay, trải qua hơn 20 năm hình thành và phát triển, Công ty đã không ngừng lớn mạnh, vươn xa và khẳng định được vị thế của mình trên thị trường cả nước. Với tầm nhìn dài hạn và quan điểm phát triển bền vững. Công ty Cổ phần Huy Phong luôn lựa chọn kỹ càng những sản phẩm rượu vang có chất lượng cao nhất từ các Nhà sản xuất danh tiếng và lâu đời tại Pháp, Ý, Chilê, Úc, Tây Ban Nha...', '348/13A Ung Văn Khiêm, phường Thạch Mỹ Tây, thành phố HCM', '2026-11-07T06:40:55.055Z', '2026-11-07T06:40:55.055Z', 'Bán buôn đồ uống', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('2b304e03-55c5-49d7-9fb9-87f99a82975a', 'b2dd9518-821b-49b2-9cae-e43ae58fd0f5', 'CÔNG TY CỔ PHẦN EUROWINDOW', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/cong-ty-co-phan-eurowindow-619f2c3b8857e.jpg', 'https://www.eurowindow.biz', 'Giới thiệu Eurowindow

Ra đời với khát vọng nâng tầm chất lượng cuộc sống cho hàng triệu người Việt, năm 2002, Eurowindow tiên phong đưa sản phẩm cửa hiện đại uPVC tiêu chuẩn Châu Âu vào thị trường Việt Nam, làm nên cuộc cách mạng về cửa, mở ra “kỷ nguyên mới” cho những ngôi nhà và hiện thực hóa các công trình kiến trúc xanh, tiết kiệm năng lượng.

Từ sản phẩm cửa uPVC, Eurowindow đã TIÊN PHONG ứng dụng các công nghệ mới, phát triển đa dạng các dòng sản phẩm như: cửa nhôm, vách nhôm kính lớn, cửa gỗ, cửa gỗ chống cháy, cửa tự động, cửa cuốn, cửa thủy lực, các sản phẩm kính cường lực, kính bán cường lực, kính an toàn, kính hoa văn, hộp kính, ván sàn gỗ… Eurowindow đã luôn dẫn dắt nhu cầu và tạo ra xu hướng tiêu dùng mới trên thị trường với những sản phẩm có ưu điểm vượt trội.

Trải qua 19 năm thương hiệu lan tỏa, sản phẩm Eurowindow đã và đang góp phần KIẾN TẠO diện mạo khang trang cho hàng trăm nghìn công trình trên khắp cả nước, từ các tòa nhà chung cư, biệt thự, văn phòng, trụ sở làm việc các cơ quan nhà nước, tòa nhà các ngân hàng, khách sạn, trường học, bệnh viện... cho đến các công trình trọng điểm cấp quốc gia như: Tòa nhà Quốc hội, Tòa nhà chính phủ, các cảng hàng không quốc tế...

Không ngừng kiến tạo vị thế của mình trong trái tim người tiêu dùng, Eurowindow luôn ĐỒNG HÀNH cùng khách hàng từ khâu tư vấn, thiết kế cho tới thi công, dịch vụ bảo trì, bảo hành sản phẩm. Với đối tác, Eurowindow đồng hành trên tinh thần tương hỗ, cộng hưởng, cùng gia tăng giá trị dài hạn.

Hơn cả sự lựa chọn, Eurowindow mang đến những trải nghiệm hoàn hảo, tạo giá trị khác biệt cho mỗi công trình và góp phần vào sự phát triển phồn vinh của đất nước.', 'Lô 15, Khu Công Nghiệp Quang Minh, TT Quang Minh, H Mê Linh, TP Hà Nội, Việt Nam.', '2026-11-07T06:45:27.592Z', '2026-11-07T06:45:27.592Z', 'Sản xuất sản phẩm từ plastic', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('17971fd6-95f3-4574-ae48-b31d9f8d80e2', '098879c9-fc52-4901-be41-d40635b7f359', 'CÔNG TY TNHH MICHAEL PAGE INTERNATIONAL (VIỆT NAM)', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/6a6c5f1d41d051785487133.png', NULL, 'Searching for employment opportunities in Vietnam? Our job search portal gives you access to exclusive roles from large MNCs to new start-ups in various sectors and industries.
Our head-hunters list the latest roles in demand on the website daily. Monitor the latest job vacancies in Vietnam for your desired sector and industry by setting job alerts with us so that you don’t miss any.
With the wide range of jobs in the market, how do you weed through the choices to find the job best suited to you? Use our filters such as job functions, salary and location and apply for your desired role. Your application will be reviewed and our specialist recruiters will also be in touch if there is a more suitable role available.
We are committed to changing lives of job seekers around the world – start searching, and build your career in Vietnam with us.', 'Tầng 20, Tháp A, Khu thương mại  dịch vụ kết hợp nhà ở cao tầng tại lô đất 1-13, số 15, đường Trần Bạch Đằng, Phường An Khánh, TP Hồ Chí Minh, Việt Na', '2026-11-07T06:46:36.870Z', '2026-11-07T06:46:36.871Z', 'Hoạt động của các trung tâm giới thiệu việc làm', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('0640b8a6-68a8-416d-a126-906fa17434df', '69a1e975-2848-4395-bc54-091b42e4fb62', 'CÔNG TY TNHH CÔNG NGHỆ PHẦN MỀM NASANI', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/px3rWejuySdjnBpGbYSe6Xj8QQuLOv4k_1793951686____5a38ec9cbbe94d348bad356c32aea05c.png', 'https://nasani.vn', 'Thiết Kế Website
Website, đầy đủ tính năng chính của website. Tất cả các tính năng đều có thể quản trị nội dung thông qua trang quản trị

Web Hosting
Là giải pháp cho các cá nhân hoặc doanh nghiệp muốn có một website giới thiệu, giao dịch thương mại trên Internet một cách nhanh chóng, dễ dàng

Domain
Domain hỗ trợ đầy đủ các chức năng thay đổi các record hoàn toàn miễn phí thông qua Controlpanel:A Record,MX Record

Email Server
Email Server là giải pháp Mail dành cho các công ty có nhu cầu sử dụng số lượng Mail nhiều để giao dịch thương mại
Kết nối & nâng tầm kinh doanh!
Đồng hành Cùng Bạn Nâng Tầm Thương Hiệu
Công ty chuyên cung cấp giải pháp thiết kế website chuyên nghiệp, dịch vụ Web Hosting, Domain, Email Service uy tín và trọn gói. Với đội ngũ kỹ sư công nghệ thông tin, lập trình viên sáng tạo, nhiều kinh nghiệm, NASANI cam kết mang đến cho khách hàng những sản phẩm website tối ưu, chuẩn SEO, giao diện đẹp và vận hành mượt mà.
Trong thời đại số hoá mạnh mẽ, website không chỉ là một trang thông tin mà chính là bộ mặt thương hiệu, là cửa hàng trực tuyến, là công cụ marketing hiệu quả giúp doanh nghiệp tiếp cận khách hàng mọi lúc', 'Lầu 3 Tòa nhà Saigon ICT, Lô 46 Công viên phần mềm Quang Trung, Phường Trung Mỹ Tây, Thành phố Hồ Chí Minh, Việt Nam', '2026-11-07T06:46:38.244Z', '2026-11-07T06:46:38.244Z', 'Lập trình máy tính khác', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('98164273-8f51-4dcf-ac0c-891d5e62207a', 'cb9be94c-e159-421c-a24c-1e46c05db44c', 'CÔNG TY CỔ PHẦN Ô TÔ TRƯỜNG CHINH', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/6aa79654b5fea1789367892.png', NULL, 'Mitsubishi Trường Chinh là đại lý ô tô chính hãng Mitsubishi Motors Việt Nam, chuyên kinh doanh các dòng xe Mitsubishi mới và xe đã qua sử dụng chất lượng cao. Công ty cung cấp hệ sinh thái dịch vụ ô tô toàn diện gồm tư vấn bán hàng, mua bán xe đã qua sử dụng, dịch vụ bảo dưỡng – sửa chữa, phụ tùng chính hãng và chăm sóc khách hàng.
Với định hướng lấy chất lượng sản phẩm, dịch vụ chuyên nghiệp và sự hài lòng của khách hàng làm trọng tâm, Mitsubishi Trường Chinh không ngừng phát triển đội ngũ nhân sự, mở rộng thị trường và nâng cao trải nghiệm khách hàng.
Lĩnh vực: Kinh doanh ô tô – Dịch vụ ô tô – Xe đã qua sử dụng
Địa điểm: 831 Trường Chinh, Tây Thạnh, TP. Hồ Chí Minh', '1922 lê quang đạo, hóc môn, hô chí minh', '2026-11-07T06:47:40.892Z', '2026-11-07T06:47:40.892Z', 'Bán buôn nhiên liệu rắn, lỏng, khí và các sản phẩm liên quan', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('930b0d79-6a90-4310-9f21-e5bb8739de21', 'fbcc942f-0398-40e1-84cf-4fbf2f4b876b', 'Công Ty Cổ Phần Tập Đoàn Công Nghiệp Việt', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/k1I1APIj63loDIeYHd2VslKz7IUMoV8O_1726653691____a71d13c459e587828244124f170db8ab.jpg', 'http://cnvgroup.com.vn', 'Công Ty Cổ Phần Tập Đoàn Công Nghiệp Việt (CNV Group) thành lập ngày 06/07/2005, là Tổng thầu thi công hoạt động trong lĩnh vực công nghiệp và đang ngày càng khẳng định mình bằng uy tín thương hiệu - chất lượng dịch vụ.

Công Ty Cổ Phần Tập Đoàn Công Nghiệp Việt hoạt động đa dạng ngành nghề trong lĩnh vực công nghiệp: Thương mại, Xây dựng xây lắp công nghiệp, Gia công cơ khí và Chế tạo máy móc tự động hóa. Đến thời điểm hiện tại, xây dựng xây lắp là thế mạnh và là lĩnh vực kinh doanh cốt lõi chiếm tỷ trọng lớn trên doanh thu và lợi nhuận toàn Tập đoàn.

CNV Group có văn phòng chính đặt tại Hà Nội, 01 nhà máy sản xuất tại KCN Phố Nối A - Hưng Yên, 02 văn phòng đại diện tại Đà Nẵng và Hồ Chí Minh, đáp ứng nhu cầu phát triển trong nước và quốc tế.', 'Tầng 8 Tòa nhà Silver Wings, Số 137a Nguyễn Văn Cừ, Long Biên, Hà Nội', '2026-11-07T06:37:53.340Z', '2026-11-07T07:02:09.516Z', 'Chuẩn bị mặt bằng', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('326567a8-dbe5-4f84-b259-e3000f26411b', 'e47d3b76-ac73-4201-a0f6-4cbb85feb329', 'CÔNG TY TNHH TIẾNG ANH CÔ MAI PHƯƠNG', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/6aec0d07de0e51793854727.jpg', 'https://ngoaingu24h.vn', 'CÔNG TY TNHH TIẾNG ANH CÔ MAI PHƯƠNG

Cô Vũ Thị Mai Phương hiện là Founder and CEO Ngoaingu24h. Cô là cựu học sinh Chuyên Anh trường THPT Chuyên Thái Nguyên, tỉnh Thái Nguyên. Khi còn ngồi trên ghế nhà trường cô đã xuất sắc đạt 2 giải Học sinh Giỏi Quốc Gia môn Tiếng Anh 2 năm liên tiếp.
Tốt nghiệp Đại học Ngoại Thương, Đại học RMIT
Tốt nghiệp Thạc sĩ tại Edith Cowan University (ECU)
IELTS: 8.0 & TOEIC 990/990
Chứng chỉ Tesol (chứng chỉ dạy Tiếng Anh ở 80 quốc gia trên thế giới).
Hơn 15 năm kinh nghiệm luyện thi Tiếng Anh THCS, THPT và chứng chỉ quốc tế
Hơn 10 năm kinh nghiệm luyện thi Online
Thủ Khoa D01 và Á Khoa A01 năm 2022 là học sinh của cô
Nhiều học sinh đạt điểm 10 tuyệt đối môn Tiếng Anh và hàng nghìn điểm 9+ mỗi năm.
Nhiều Thủ/Á khoa khối D1, A1, D07 các tỉnh là học sinh của cô
Lĩnh vực:

Ôn thi THPT Quốc Gia
Luyện thi TOEIC
Ôn thi vào 10
Lấy gốc Tiếng Anh
Những khóa học mang thương hiệu cô Mai Phương:

VIP 90: Ôn là trúng tủ
Plus 1: Luyện từ vựng tích cực
PRO 3M: COMBO luyện thi từ Mất gốc đến đạt 9 điểm môn Tiếng Anh
PRO 3M PLUS: COMBO luyện thi nâng cao, chinh phục điểm 10 môn Tiếng Anh
Luyện thi TOEIC Cấp tốc mục tiêu 550-700+', 'Số nhà 04, Ngõ 26, Tổ 2, Đường Phan Đình Giót, Phường La Khê, Quận Hà Đông, Thành phố Hà Nội, Việt Nam', '2026-11-07T06:47:42.220Z', '2026-11-07T06:47:42.220Z', 'Giáo dục khác chưa được phân vào đâu', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('0eac2303-5b85-4378-a4fa-7db6ca8686e3', 'ddbf7515-b3f8-49a5-943c-55c8242ef3ac', 'Công ty cổ phần Tập đoàn Videc', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/cong-ty-co-phan-tap-doan-videc-5cfe017dce7b5.jpg', 'http://videc.com.vn', 'Tập đoàn VIDEC tiền thân là Công ty cổ phần tư vấn thiết kế và Xây dựng Việt Nam, Công ty cổ phần Đầu tư thiết kế và Xây dựng Việt Nam. Qua quá trình phát triển và trưởng thành, Công ty đã mở rộng lĩnh vực hoạt động kinh doanh và đổi tên thành Công ty cổ phần Tập đoàn VIDEC với các ngành nghề kinh doanh chính là đầu tư kinh doanh bất động sản, tư vấn thiết kế và thi công xây dựng cầu đường, khu công nghiệp... Trong đó lĩnh vực đầu tư kinh doanh bất động sản là lĩnh vực ưu tiên hàng đầu..', '349 phố Vũ Tông Phan, phường Khương Đình, quận Thanh Xuân, Hà Nội', '2026-11-07T06:51:31.249Z', '2026-11-07T06:51:31.249Z', 'Kinh doanh bất động sản, quyền sử dụng đất thuộc chủ sở hữu, chủ sử dụng hoặc đi thuê', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('4cbb33f0-6d77-4cca-8c62-468aefe193e0', '9ebeeb7c-303f-4d53-af50-b84b90066fb3', 'CÔNG TY TNHH TRƯỜNG QUỐC TẾ PALFISH SINGAPORE - VIETNAM', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/689aeae2183d61754983138.png', 'https://tuyendung.palfish.vn', '• Trường Quốc tế PalFish Singapore là tổ chức giáo dục trực tuyến dành cho trẻ em trong độ tuổi 3-12 tuổi lớn nhất thế giới với hơn 60 triệu trẻ em ở 163 quốc gia sử dụng, mạng lưới 50 nghìn giáo viên quốc tế.
• Được thành lập từ năm 2015, PalFish có trụ sở chính được đặt tại Singapore với các văn phòng ở khắp nơi trên thế giới.
• Nhiệm vụ của PalFish là truyền cảm hứng học tập cho trẻ em, bậc cha mẹ và giáo viên trên thế giới với các lớp học công nghệ tiên tiến.
Học ngôn ngữ là không thể thiếu cho giai đoạn phát triển ban đầu của trẻ, quan trọng cho sự thành công suốt cuộc đời và sự phát triển trong tương lai, PalFish luôn nỗ lực vì điều đó', 'Lô T5 - 1718 tầng 5, Toà Stellar Garden, số 35 Lê Văn Thiêm, Phường Thanh Xuân, TP Hà Nội, Việt Nam', '2026-11-07T06:51:54.645Z', '2026-11-07T06:51:54.645Z', 'Hoạt động hỗ trợ giáo dục khác', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('f27c14f4-2ccd-43e8-bc74-b80176646c8b', '248316d0-1111-4579-bc9e-c65a90cc6c39', 'CÔNG TY TNHH KIỂM TOÁN IMMANUEL', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/chi-nhanh-cong-ty-tnhh-kiem-toan-immanuel-5d64d1307cdae.jpg', 'http://imma.vn', 'Công ty kiểm toán Immanuel là một với môi trường kiểm toán chuyên nghiệp, đã và đang vươn lên trở thành lựa chọn hàng đầu của các doanh nghiệp trong lĩnh vực Thuế - Kế toán - Kiểm toán – Tài Chính. Công ty văn phòng chính tại Hà nội, có chi nhánh tại Thành phố Hồ Chí Minh, Đà nẵng. Để làm được điều đó, chúng tôi luôn đầu tư vào phát triển nguồn lực con người và coi con người là tài sản quý giá nhất của Cty. Với đội ngũ nhân viên trẻ, năng động, làm việc cho công ty bạn sẽ có cơ hội thăng tiến và phát triển nghề nghiệp.
Để đáp ứng nhu cầu phát triển, hiện tại công ty đang tìm kiếm những ứng viên có năng lực, đam mê công việc, có nhiều kinh nghiệm và sự hiểu biết về nghề kiểm toán.', 'VP304 - VP307, Tầng 3, tòa nhà Dreamland Bonanza, số 23 Phố Duy Tân, Phường Cầu Giấy, Thành phố Hà Nội, Việt Nam', '2026-11-07T06:53:21.076Z', '2026-11-07T06:53:21.076Z', 'Hoạt động liên quan đến kế toán, kiểm toán và tư vấn về thuế', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('39eaffcf-2d38-4bb5-bee3-edd659274ba3', 'f232cb54-0685-476d-816f-8dd2aa02c43d', 'Công ty cổ phần xây dựng Megaspace', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/cong-ty-co-phan-xay-dung-megaspace-82c6d36725e2750b998e7a7c5cbe5170-6685076d51a2a.jpg', 'https://megaspace.com.vn', 'An toàn - Chất lượng - Tiến độ - Hiệu quả đầu tư

Với phương châm “Vì lợi ích của khách hàng”, chúng tôi hiểu rằng mọi sự nỗ lực về chất lượng phục vụ của chúng tôi sẽ luôn góp phần vào những thành công trong tương lai của khách hàng.

Dựa trên tiềm lực hiện có về vật chất và con người, Megaspace sẽ cung cấp cho Quý khách hàng các dịch vụ trọn gói từ Tư vấn đầu tư, Tư vấn khảo sát thiết kế và thi công các hạng mục xây dựng, đến việc hỗ trợ các thủ tục pháp lý và bảo trì và vận hành nhà máy.

Chúng tôi cam kết sẽ mang tới cho Quý khách những trải nghiệm tốt nhất khi đến với Megaspace!', 'Tầng 5, Tòa tháp Gold Tower, Số 275 Đường Nguyễn Trãi, Phường Thanh Xuân Trung, Quận Thanh Xuân, Hà Nội', '2026-11-07T06:54:00.710Z', '2026-11-07T06:54:00.710Z', 'Xây dựng nhà không để ở', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('47b42ae3-102d-48c2-b77a-43e320aafa0e', 'e14aafc9-b9bb-425a-8c42-61820dd53d83', 'CÔNG TY TNHH DƯỢC PHẨM E&S VIỆT NAM', 'https://cdn-new.topcv.vn/unsafe/200x/https://static.topcv.vn/company_logos/Iu4KeWos0Blxzi6UEMXNj7rtgYhAUF2G_1639040849____9bbcbf0b42cdba47f77317ddad7ba0b6.jpg', NULL, 'CÔNG TY TNHH DƯỢC PHẨM E&S VIỆT NAM tuyển dụng Nhân viên kinh doanh / Dược sĩ tư vấn sản phẩm chăm sóc sức khỏe tại Hà Nội, thu nhập 15 - 50 triệu đồng/tháng.', 'Hà Nội', '2026-11-07T06:52:42.401Z', '2026-11-07T07:01:57.833Z', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('13224e5b-f16d-49f6-ab29-501352ef5e54', 'd965f0b8-d7ef-4c0f-ba1a-7851a121cd2c', 'DFURNI JSC', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/dfurni-jsc-5af290dee65e9_rs.jpg', 'https://dfurni.com', 'Ra đời ngày 31/07/2005 với chặng đường 13 năm phát triển, Công ty Cổ phần DFURNI đã bền bỉ kiên định gây dựng được ba thương hiệu uy tín hàng đầu về phân phối sỉ trên thị trường nội thất Việt Nam: MANAGER – Nội thất dành cho sếp, O’FURNI – Nội thất văn phòng dành cho các dự án, HOME’FURNI – Siêu thị nội thất gia đình online

Mỗi một thương hiệu của D’FURNI có một thị trường chuyên biệt nhưng đều nhất quán tập trung vào phân khúc nội thất trung và cao cấp, dựa trên năng lực cung ứng, chất lượng dịch vụ để đem lại lợi thế cạnh tranh lâu dài. Sức mạnh tổng hòa của kênh phân phối đa đã tạo nên nền tảng bền vững cho hoạt động phân phối của D’FURNI. Với hệ thống phân phối rộng khắp cả nước gồm 200 đại lý, 150 công ty nhà thầu xây dựng , 3 trung tâm phân phối sỉ Tp Hồ Chí Minh – Hà Nội – Đà Nẵng cùng hàng trăm đối tác kiến trúc sư – thiết kế nội thất, ba thương hiệu MANAGER, O’FURNI, HOME’FURNI đã đem giải pháp nội thất và chiếm lĩnh nhiều công trình kiến trúc từ văn phòng, nhà hàng, khách sạn… đến bệnh viện, rạp chiếu phim, sân vận động, trường học …

Khác với các đơn vị phân phối khác, bên cạnh cho ra đời nhà máy bọc nệm nhằm đem lại giá trị gia tăng cho các thương hiệu, thỏa mãn nhu cầu đa dạng của khách hàng, D’FURNI còn luôn chủ động dẫn đầu về trào lưu, sản phẩm, tạo dấu ấn mới mẻ với ngành và khách hàng.
Tháng 6/2017 vừa qua, D’FURNI ra mắt thương hiệu BESTUHL - ghế văn phòng Hàn Quốc 5 sao để phục vụ cho những đối tác có nhu cầu sản phẩm cao cấp tại thị trường Việt Nam. Đây là thương hiệu có lịch sử 30 năm tại Hàn Quốc, chiếm lĩnh nhiều thị trường ở Bắc Mỹ, châu Âu và D’FURNI là nhà phân phối thứ 88 của BESTUHL trên toàn cầu.

Được sự tin tưởng của khách hàng và sự gắn bó đồng hành của tập thể cán bộ nhân viên, D’FURNI sẽ vẫn kiên định với sứ mệnh “rút ngắn khoảng cách không gian, thời gian đem giải pháp nội thất toàn cầu tới từng công trình kiến trúc” để khẳng định vị thế thương hiệu, trở thành nhà phân phối nội thất số một tại Việt Nam trong năm 2020.', '1339 Quốc lộ 1A, Phường An Lạc, Quận Bình Tân, Thành phố Hồ Chí Minh, Việt Nam', '2026-11-07T06:55:03.990Z', '2026-11-07T06:55:03.990Z', 'Bán buôn vật liệu, thiết bị lắp đặt khác trong xây dựng', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('30a3fdce-6b17-4680-90ce-2cfdbc5372b4', 'f0bcc08f-a090-472a-9448-208f2ff3cea6', 'CÔNG TY CỔ PHẦN ĐẦU TƯ VÀ THI CÔNG HẠ TẦNG VINALPHA', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/698c0b56166831770785622.jpg', NULL, 'CÔNG TY CỔ PHẦN ĐẦU TƯ VÀ THI CÔNG HẠ TẦNG V-ALPHA

Mã số thuế 0111293922

Địa chỉ Thuế Tầng 10, Tòa nhà Văn phòng Technopark, Xã Gia Lâm, TP Hà Nội, Việt Nam

Địa chỉ Tầng 10, Tòa nhà Văn phòng Technopark, Xã Gia Lâm, Thành phố Hà Nội, Việt Nam

Tình trạng Đang hoạt động

Tên quốc tế V-ALPHA INFRASTRUCTURE INVESTMENT AND CONSTRUCTION JOINT STOCK COMPANY

Tên viết tắt V-ALPHA JSC

Người đại diện NGUYỄN TRƯỜNG SƠN

CÔNG TY CỔ PHẦN ĐẦU TƯ VÀ THI CÔNG HẠ TẦNG V-ALPHA

Mã số thuế 0111293922

Địa chỉ Thuế Tầng 10, Tòa nhà Văn phòng Technopark, Xã Gia Lâm, TP Hà Nội, Việt Nam

Địa chỉ Tầng 10, Tòa nhà Văn phòng Technopark, Xã Gia Lâm, Thành phố Hà Nội, Việt Nam

Tình trạng Đang hoạt động

Tên quốc tế V-ALPHA INFRASTRUCTURE INVESTMENT AND CONSTRUCTION JOINT STOCK COMPANY

Tên viết tắt V-ALPHA JSC

Người đại diện NGUYỄN TRƯỜNG SƠN', 'Tầng 10, Tòa nhà Văn phòng Technopark, Xã Gia Lâm, TP Hà Nội, Việt Nam', '2026-11-07T06:56:17.511Z', '2026-11-07T06:56:17.511Z', 'Xây dựng nhà để ở', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('1e457cc6-6bd1-424a-a67f-337b0aaf5015', '6d39a347-3548-4d7b-95f3-4bbec9fe948a', 'CÔNG TY TNHH MẮT VIỆT GROUP', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/pwStZs6XGd6NA0XNlI7scy4mB7iJOmDK_1664783443____2c07f7b7d4c94cccad0c5a7163ce0919.png', 'http://matviet.vn', 'Chúng tôi tự hào về dịch vụ khách hàng cùng đội ngũ nhân viên bán hàng chuyên nghiệp, kỹ thuật viên khúc xạ chuyên môn cao, giàu kinh nghiệm. Trang thiết bị máy móc hiện đại, mang đến hiệu quả tối ưu. Đi cùng các dịch vụ đo khám mắt và vệ sinh tròng gọng miễn phí. Hệ thống Mắt Việt với hơn 30 cửa hàng rộng khắp. Hơn các thương hiệu thời trang nổi tiếng trên thế giới với cam kết 100% về chất lượng.', 'SH1-01 Khu đô thị Sala, 153 Nguyễn Cơ Thạch, Phường An Lợi Đông, quận 02, TP Hồ Chí Minh', '2026-11-07T06:57:09.290Z', '2026-11-07T06:57:09.290Z', 'Bán lẻ hàng hóa khác mới (trừ ô tô, mô tô, xe máy và các bộ phận phụ trợ)', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('515376be-e065-4ee8-b791-61013b0bbcfa', 'c63fb05e-88fa-4ae5-827d-033f40db0d5f', 'CÔNG TY TNHH DỊCH VỤ LỮ HÀNH QUỐC TẾ YING YING', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/685a6b33b397e1750756147.jpg', 'http://yingdiantone.com', 'Chúng tôi là công ty du lịch quốc tế chuyên cung cấp dịch vụ du lịch nội địa Việt Nam và vận hành khách sạn dành cho du khách Trung Quốc. Trụ sở chính đặt tại Hàng Châu, Trung Quốc và hiện có đội ngũ vận hành bản địa tại Thành phố Hồ Chí Minh.
Hiện tại, công ty đang tham gia vận hành nhiều khách sạn 4 sao tại Thành phố Hồ Chí Minh, với các lĩnh vực hoạt động bao gồm quản lý vận hành khách sạn, dịch vụ lưu trú, phân phối phòng khách sạn và dịch vụ du lịch địa phương. Với lợi thế về nguồn khách Trung Quốc kết hợp cùng năng lực vận hành tại Việt Nam, chúng tôi luôn hướng đến việc cung cấp dịch vụ chuyên nghiệp, hiệu quả và tiêu chuẩn hóa cho khách hàng.
Do nhu cầu mở rộng kinh doanh, hiện công ty đang tuyển dụng nhân sự chủ yếu trong lĩnh vực vận hành khách sạn, bao gồm:
• Vận hành khách sạn online
Quản lý OTA (Booking, Agoda, Trip.com, v.v.)
Quản lý Channel Manager
Revenue Management
Marketing và bán phòng khách sạn online
• Vận hành khách sạn offline
Lễ tân và chăm sóc khách hàng
Quản lý vận hành khách sạn
Vận hành buồng phòng và onsite
Điều phối dịch vụ du lịch và tiếp đón khách địa phương
Thế mạnh cốt lõi của chúng tôi là khả năng phục vụ bằng tiếng Trung cùng kinh nghiệm vận hành bản địa tại Việt Nam, hướng tới xây dựng hệ sinh thái dịch vụ khách sạn và du lịch “không rào cản ngôn ngữ cho khách Trung Quốc”.
Công ty hiện đang trong giai đoạn phát triển nhanh chóng và mở rộng quy mô, chào đón những ứng viên quan tâm đến lĩnh vực khách sạn, du lịch và dịch vụ cùng gia nhập và phát triển thị trường Việt Nam với chúng tôi.', 'H3 Building, 384 Hoàng Diệu, Phường 6, Quận 4, Hồ Chí Minh', '2026-11-07T06:40:51.301Z', '2026-11-07T06:58:02.226Z', 'Điều hành tua du lịch', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE),
('17930242-3883-4cf2-b020-35d092c28701', '727f8443-7a92-4bf4-b1ed-c636528f1f03', 'Công Ty TNHH Bảo Hiểm Nhân Thọ AIA (Việt Nam)', 'https://cdn-new.topcv.vn/unsafe/80x/https://static.topcv.vn/company_logos/cong-ty-tnhh-bao-hiem-nhan-tho-aia-viet-nam-5fcefe44252e7.jpg', 'https://www.aia.com.vn', 'AIA VIỆT NAM

Gần một thế kỷ qua, AIA đã phục vụ cho nhu cầu không ngừng đổi thay của hàng triệu người dân khắp khu vực Châu Á – Thái Bình Dương.

AIA Việt Nam là thành viên của Tập đoàn AIA - tập đoàn bảo hiểm nhân thọ độc lập, có nguồn gốc châu Á lớn nhất thế giới được niêm yết.

Được thành lập vào năm 2000 với mục tiêu bảo vệ sự phồn thịnh và an toàn tài chính cho người dân Việt Nam, AIA Việt Nam hiện đang là một trong những công ty bảo hiểm nhân thọ hàng đầu và là thương hiệu được khách hàng và công chúng tin cậy.

TẠI SAO CHỌN AIA?

Chúng tôi biết rằng cuộc sống vốn dĩ khó lường. Với nền tảng tài chính vững mạnh và sự am hiểu sâu rộng thị trường Châu Á, chúng tôi ở đây để hỗ trợ bạn vượt qua những thăng trầm trong cuộc sống.

“Chúng tôi luôn tiên phong trong việc xây dựng những mô hình dịch vụ sáng tạo nhằm đem đến những trải nghiệm đẳng cấp cho khách hàng. Mục tiêu của AIA Việt Nam là trở thành công ty bảo hiểm nhân thọ ưu việt tại Việt Nam.”

HỢP TÁC PHÂN PHỐI BẢO HIỂM QUA NGÂN HÀNG

Dựa trên nền tảng hợp tác chặt chẽ, AIA đã xây dựng thành công đội ngũ hợp tác kinh doanh chuyên nghiệp nhằm đưa ra các giải pháp kinh doanh ưu việt cho khách hàng và đối tác.

AIA HIỆN ĐANG HỢP TÁC VỚI CÁC ĐỐI TÁC NGÂN HÀNG HÀNG ĐẦU TẠI VIỆT NAM

Sự kết hợp giữa thế mạnh trong lĩnh vực tài chính của Ngân hàng và năng lực vượt trội về bảo hiểm nhân thọ của AIA, sẽ mang đến những giải pháp tài chính trọn gói, đáp ứng các nhu cầu của khách hàng.

Với đội ngũ chuyên gia giàu kinh nghiệm và các chuyên viên tư vấn được đào tạo chuyên nghiệp, AIA cam kết mang đến cho khách hàng những dịch vụ tốt nhất.

Công ty cũng hỗ trợ các đối tác Ngân hàng về mọi mặt từ nghiên cứu phát triển sản phẩm, đào tạo, quản lý bán hàng đến các hoạt động phát triển và hỗ trợ kinh doanh.', 'Tòa nhà Petronas lầu 8, 235 Nguyễn Văn Cừ, p.Nguyễn Cư Trinh, Quận 1, TP HCM', '2026-11-07T06:39:57.912Z', '2026-11-07T06:58:48.046Z', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE)
ON CONFLICT DO NOTHING;

-- Table: public.cv_educations (2 rows)
INSERT INTO public.cv_educations ("id", "degree", "description", "end_date", "major", "order_index", "school", "start_date", "cv_id") VALUES
('c97a84ac-221f-439a-890c-e06040a8d680', 'Cu nhan', NULL, '2022', 'Cong nghe thong tin', 0, 'Dai hoc Bach khoa Ha Noi', '2018', '4a240663-891a-4e18-8c4e-e219924a915d'),
('a7f22aef-ab86-4605-82c0-e2f0546693b5', 'Cử nhân', 'GPA 3.4/4.0 — Học bổng khuyến khích học tập 2 năm liên tiếp.', '2021', 'Quản trị Marketing', 0, 'Đại học Kinh tế Quốc dân', '2017', '2e3882c0-3207-420a-b0db-d21adb73cb39')
ON CONFLICT DO NOTHING;

-- Table: public.cv_experiences (2 rows)
INSERT INTO public.cv_experiences ("id", "company", "is_current", "description", "end_date", "order_index", "position", "start_date", "cv_id") VALUES
('d5bc83ef-9e62-45ce-90d3-a18c65e1b0d1', 'FPT Software', FALSE, '- Phat trien giao dien web bang React/Next.js
- Toi uu toc do tai trang 40%', '12/2024', 0, 'Frontend Developer', '01/2022', '4a240663-891a-4e18-8c4e-e219924a915d'),
('31852583-555f-4639-9cbb-074312ffaaba', 'Công ty Cổ phần An Phát', TRUE, '- Xây dựng kế hoạch nội dung đa kênh, tăng 38% lượng đăng ký tư vấn.
- Quản lý ngân sách quảng cáo 400 triệu/tháng, tối ưu CPL giảm 22%.', NULL, 0, 'Chuyên viên Marketing', '03/2023', '2e3882c0-3207-420a-b0db-d21adb73cb39')
ON CONFLICT DO NOTHING;

-- Table: public.cv_personal_info (2 rows)
INSERT INTO public.cv_personal_info ("id", "address", "avatar_url", "desired_position", "email", "full_name", "linkedin", "phone", "summary", "website", "cv_id") VALUES
('743e9ae5-477b-4529-9b22-33aded687f31', 'Ha Noi', NULL, 'Frontend Developer', 'testui@example.com', 'Nguyen Van Test UI', NULL, '0901234567', 'Lập trình viên Frontend với 3 năm kinh nghiệm chuyên sâu về React, Next.js và TypeScript, có thế mạnh trong việc xây dựng giao diện tối ưu cùng trải nghiệm người dùng mượt mà. Tôi có tư duy kỹ thuật tốt với thành tích thực tế trong việc tối ưu hóa hiệu năng hệ thống lên đến 40%. Định hướng nghề nghiệp của tôi là tiếp tục nâng cao chuyên môn để hướng tới vị trí Lead Frontend Developer, đóng góp vào các dự án quy mô lớn và mang lại giá trị cao cho doanh nghiệp.', NULL, '4a240663-891a-4e18-8c4e-e219924a915d'),
('6d0bf6c1-7942-428a-b4cd-435aa7f685bf', 'Cầu Giấy, Hà Nội', '/images/cv/avatar-4.jpg', 'Chuyên viên Marketing', 'minhanh.nguyen@gmail.com', 'Nguyễn Minh Anh', 'linkedin.com/in/minhanh', '0912 345 678', 'Chuyên viên marketing 4 năm kinh nghiệm về content và performance. Đã dẫn dắt 12 chiến dịch đa kênh, tăng 38% lượng đăng ký tư vấn cho doanh nghiệp B2B.', 'minhanh.design', '2e3882c0-3207-420a-b0db-d21adb73cb39')
ON CONFLICT DO NOTHING;

-- Table: public.cv_projects (1 rows)
INSERT INTO public.cv_projects ("id", "description", "end_date", "link", "name", "order_index", "role", "start_date", "technologies", "cv_id") VALUES
('f66fc888-066d-4c7a-9649-bac482b0bd94', '- Điều phối 6 thành viên, sản xuất 40 video ngắn.
- Đạt 2,4 triệu lượt xem hữu cơ và 8.000 lượt đăng ký mới.', '05/2024', NULL, 'Chiến dịch “Sống khỏe mỗi ngày”', 0, 'Trưởng nhóm nội dung', '01/2024', 'Facebook Ads, Google Analytics, Canva', '2e3882c0-3207-420a-b0db-d21adb73cb39')
ON CONFLICT DO NOTHING;

-- Table: public.cv_skills (13 rows)
INSERT INTO public.cv_skills ("id", "category", "level", "name", "order_index", "cv_id") VALUES
('c6f5d668-8bf3-4e87-98aa-4768f65dfd87', 'technical', NULL, 'Java', 0, '4a240663-891a-4e18-8c4e-e219924a915d'),
('bcfdffdd-ecd4-4f3b-9960-1bef19e2b9ac', 'technical', NULL, 'Spring Boot', 1, '4a240663-891a-4e18-8c4e-e219924a915d'),
('c5fb13be-ba0e-4911-a19d-3ddcdccb92f6', 'technical', NULL, 'PostgreSQL', 2, '4a240663-891a-4e18-8c4e-e219924a915d'),
('ec50e21a-fe45-46cf-9747-9b606eddc8d1', 'technical', NULL, 'Docker', 3, '4a240663-891a-4e18-8c4e-e219924a915d'),
('50cf706b-3221-4dcb-8711-67da082e4e99', 'technical', NULL, 'React', 4, '4a240663-891a-4e18-8c4e-e219924a915d'),
('8bf8bc1f-4eee-404a-8427-1e2bcef6a872', 'technical', NULL, 'Next.js', 5, '4a240663-891a-4e18-8c4e-e219924a915d'),
('6d23d45c-8256-4b79-bfe7-9092e5ed750e', 'technical', NULL, 'TypeScript', 6, '4a240663-891a-4e18-8c4e-e219924a915d'),
('6bef7f11-a43c-4238-bb71-e0b5d55f8531', 'technical', 'Thành thạo', 'SEO Content', 0, '2e3882c0-3207-420a-b0db-d21adb73cb39'),
('a8c2a941-bf75-4cfb-961d-a3b1b66aa930', 'technical', 'Khá', 'Google Ads', 1, '2e3882c0-3207-420a-b0db-d21adb73cb39'),
('853e0398-8e04-4933-8f13-66f8e3f791ab', 'technical', 'Thành thạo', 'Facebook Ads', 2, '2e3882c0-3207-420a-b0db-d21adb73cb39'),
('bd81a123-8dfd-45c9-b620-e4cfe6250d00', 'technical', 'Khá', 'Phân tích dữ liệu', 3, '2e3882c0-3207-420a-b0db-d21adb73cb39'),
('7c240f6b-e562-45c5-bb2d-2904a0f89322', 'soft', NULL, 'Giao tiếp', 4, '2e3882c0-3207-420a-b0db-d21adb73cb39'),
('27750daf-5d7a-46ca-95a6-eaeab13d8fb7', 'soft', NULL, 'Làm việc nhóm', 5, '2e3882c0-3207-420a-b0db-d21adb73cb39')
ON CONFLICT DO NOTHING;

-- Table: public.cv_templates (26 rows)
INSERT INTO public.cv_templates ("id", "accent_color", "category", "code", "description", "is_active", "name", "order_index") VALUES
('e610de51-cb16-4849-81d2-e19e73eab9c7', '#6b7280', 'Đơn giản', 'basic_1_v2', 'Cột trái xám đậm chứa ảnh, thông tin cá nhân và kỹ năng; cột phải là dải tên xám và nội dung chính.', TRUE, 'CV Basic 1', 1),
('5ab68ab9-8831-4ac2-8774-e89991889729', '#e07b39', 'Đơn giản', 'basic_3_v2', 'Các khối màu xanh bạc hà bo tròn, tiêu đề cam nổi bật, bố cục hai cột mềm mại và dễ đọc.', TRUE, 'CV Basic 3', 2),
('7f953b48-0c2b-4f81-b00f-0644868b850a', '#2e2e2e', 'Đơn giản', 'clarity', 'Cột trái xám nhạt với ảnh chân dung, cột phải dùng thanh tiêu đề đen đậm — rõ ràng và hiện đại.', TRUE, 'CV Clarity', 3),
('ecff53e4-5cb4-424d-97cb-84d9d1488fdf', '#263a4d', 'Đơn giản', 'minimalism_v2', 'Nền trắng, cột trái navy đậm, tên lớn với thanh kẻ dọc. Tối giản nhưng vẫn có điểm nhấn mạnh.', TRUE, 'CV Tối giản 2', 4),
('5bebfbac-cb61-491d-896d-91042ece5896', '#b82a38', 'Chuyên nghiệp', 'elegant', 'Sắc đỏ rượu vang thanh lịch, cột trái xám nhạt, kinh nghiệm dạng dòng thời gian tinh tế.', TRUE, 'CV Thanh lịch', 5),
('d3104954-1a56-4586-89e6-db0ec48ee2af', '#e0695a', 'Chuyên nghiệp', 'formal', 'Thanh liên hệ màu san hô, khối tên nền kem và ảnh chân dung bên phải; kinh nghiệm chia cột ngày tháng.', TRUE, 'CV Trang trọng', 6),
('682fac27-cdbf-417b-bd45-5e2dd2942a71', '#6b4e37', 'Chuyên nghiệp', 'pro_1_v2', 'Cột trái nâu nhạt liền mạch với ảnh và thông tin, cột phải là nội dung chuyên nghiệp, trang trọng.', TRUE, 'CV Chuyên nghiệp 1', 7),
('4c8c4f6a-e07b-42c9-9449-dd5ecb722762', '#111111', 'Chuyên nghiệp', 'premium_v2', 'Dải đen sang trọng với ảnh tròn, tiêu đề mục đánh số thứ tự — chuẩn mực cho vị trí cấp cao.', TRUE, 'CV Cao cấp', 8),
('2660eed7-be76-4052-b2b6-ef67310985b6', '#a94a4b', 'Hiện đại', 'modern_1_v2', 'Ảnh tròn góc trái, tên đỏ có thanh nhấn dọc, liên hệ chia hai cột với biểu tượng gọn gàng.', TRUE, 'CV Hiện đại 1', 9),
('19acf3fc-3123-49a6-a24a-cce5d0e9b4e8', '#ef476f', 'Hiện đại', 'modern_2_v2', 'Hai cột trắng hồng, ảnh tròn và tên hồng nổi bật bên trái; kỹ năng hiển thị dạng thanh trình độ.', TRUE, 'CV Hiện đại 2', 10),
('c4741366-8a68-4fc4-bd02-e5bc394d9105', '#d99a2b', 'Hiện đại', 'modern_4_v2', 'Khối header vàng hổ phách nổi bật, ảnh bên trái, thông tin liên hệ dạng hàng ngang, thân hai cột.', TRUE, 'CV Hiện đại 4', 11),
('1bc19595-742e-4d02-9df4-308d842fa5c4', '#7a415a', 'Hiện đại', 'modern_6_v2', 'Cột trái xám nhạt 40% với ảnh, tên và kỹ năng; cột phải rộng rãi cho mục tiêu và kinh nghiệm.', TRUE, 'CV Hiện đại 6', 12),
('85299812-b518-4d72-992f-2279700c4152', '#574040', 'Ấn tượng', 'impressive_6_v2', 'Cột trái nâu mận đậm với ảnh tròn, tiêu đề mục dạng viên thuốc viền mảnh đầy cá tính.', TRUE, 'CV Ấn tượng 6', 13),
('56cfd122-f018-4ca6-af5d-6aad01168b1d', '#505c50', 'Ấn tượng', 'onepage_impressive_2_v2', 'Cột trái xanh rêu đậm chiếm 38%, ảnh lớn, kỹ năng dạng thanh; cột phải tối giản cho học vấn và kinh nghiệm.', TRUE, 'CV Ấn tượng 2', 14),
('3e65b0b1-1fff-4315-ab87-8b61ac45f95d', '#ec8f00', 'Ấn tượng', 'ambitious', 'Cột trái xanh rêu than chì, tiêu đề vàng hổ phách, ảnh chân dung lớn — mạnh mẽ và đầy tham vọng.', TRUE, 'CV Tham vọng', 15),
('fc006e7e-0dce-4a80-ab57-b781fb60491f', '#7c8798', 'Ấn tượng', 'creative', 'Header chuyển sắc xám xanh với ảnh tròn lớn, tên serif thanh thoát, thân bài hai cột sáng tạo.', TRUE, 'CV Sáng tạo', 16),
('3a420273-7b49-465c-a327-fa207a0f2aa5', '#111111', 'Harvard', 'senior_v2', 'Chuẩn Harvard một cột: tên căn giữa, chữ có chân, đường kẻ mảnh và hoàn toàn không màu mè.', TRUE, 'CV Senior', 17),
('08d3a02c-1e9e-45c0-ab18-c09e4d08d253', '#111111', 'Harvard', 'experts', 'Tên lớn bên trái, liên hệ hai cột bên phải, kinh nghiệm có đường dòng thời gian và gạch đầu dòng.', TRUE, 'CV Chuyên gia', 18),
('48acb2bb-ac6f-4bbb-922c-a9ffe45a81f4', '#111111', 'ATS', 'default_v2', 'Mẫu ATS tiêu chuẩn: một cột, ảnh nhỏ góc trái, tiêu đề gạch chân đen, tối ưu cho hệ thống lọc hồ sơ.', TRUE, 'CV Tiêu chuẩn', 19),
('86de83ca-b3fe-4261-95f3-8f5e185bdff2', '#111111', 'ATS', 'default_junior', 'Bản ATS dành cho ứng viên mới: ảnh tròn, tiêu đề căn giữa, học vấn và hoạt động được ưu tiên.', TRUE, 'CV Tiêu chuẩn (ít kinh nghiệm)', 20),
('8b0bc003-e268-4c79-9205-48b3cafa2dc9', '#0069DB', 'Hiện đại', 'modern', 'Bố cục thoáng, điểm nhấn màu xanh, phù hợp đa số ngành nghề.', FALSE, 'Hiện đại', 1),
('d40aa8ad-1743-474f-8a6b-ae9addf18ecd', '#111827', 'Tối giản', 'minimal', 'Tối giản, tập trung vào nội dung, dễ đọc với mọi nhà tuyển dụng.', FALSE, 'Tối giản', 2),
('3034ab33-6541-4fc6-b84d-0c02c128f7be', '#0F766E', 'Chuyên nghiệp', 'professional', 'Trang trọng, rõ ràng, phù hợp vị trí quản lý và doanh nghiệp lớn.', FALSE, 'Chuyên nghiệp', 3),
('2a18ac65-1f1f-468c-b720-3cf3f5025a16', '#7C3AED', 'Sinh viên', 'student', 'Đưa học vấn và dự án lên trước, phù hợp ứng viên ít kinh nghiệm.', FALSE, 'Sinh viên mới ra trường', 4),
('4abd12d2-d183-40dd-8bbf-8dacb9726b57', '#1D4ED8', 'IT', 'it', 'Nhấn mạnh kỹ năng, dự án và công nghệ sử dụng cho ngành IT.', FALSE, 'Công nghệ thông tin', 5),
('10412344-9551-4ab9-b3d0-4bb32e931910', '#B45309', 'Kinh doanh', 'business', 'Tôn vinh thành tích, số liệu và kỹ năng mềm cho khối kinh doanh.', FALSE, 'Kinh doanh & Marketing', 6)
ON CONFLICT DO NOTHING;

-- Table: public.cv_versions (6 rows)
INSERT INTO public.cv_versions ("id", "created_at", "name", "snapshot", "cv_id") VALUES
('058442b8-a740-4466-9d62-f73ca1aca640', '2026-11-07T05:03:58.249Z', 'Bản lưu 07/11/2026 12:03', '{"id":"4a240663-891a-4e18-8c4e-e219924a915d","name":"CV Test UI","templateCode":"modern","accentColor":"#0069DB","fontFamily":"Nunito Sans","targetPosition":"Frontend Developer","targetCategory":"Công nghệ thông tin","language":"vi","status":"SAVED","personalInfo":{"fullName":"Nguyen Van Test UI","email":"testui@example.com","phone":"0901234567","address":"Ha Noi","avatarUrl":null,"linkedin":null,"website":null,"desiredPosition":"Frontend Developer","summary":"Lap trinh vien frontend voi 3 nam kinh nghiem React va Next.js, dam me xay dung giao dien than thien va toi uu toc do."},"experiences":[{"id":"2827a645-6a1b-47d2-84cb-e0a145e2ed60","company":"FPT Software","position":"Frontend Developer","startDate":"01/2022","endDate":"12/2024","current":false,"description":"- Phat trien giao dien web bang React/Next.js\n- Toi uu toc do tai trang 40%","orderIndex":0}],"educations":[{"id":"4a507978-e451-496e-a8ed-6b35d6c7be93","school":"Dai hoc Bach khoa Ha Noi","degree":"Cu nhan","major":"Cong nghe thong tin","startDate":"2018","endDate":"2022","description":null,"orderIndex":0}],"projects":[],"skills":[{"id":"125c058e-5dc6-4ce7-be7c-19aa6db334bb","name":"Java","level":null,"category":"technical","orderIndex":0},{"id":"9557fe2b-5470-4881-8740-9d4ea226c7e4","name":"Spring Boot","level":null,"category":"technical","orderIndex":1},{"id":"1a942f78-d6e9-4428-b3db-e69b10b482ba","name":"PostgreSQL","level":null,"category":"technical","orderIndex":2},{"id":"31a9d0d8-0d8d-4f94-bfad-47a1dee10170","name":"Docker","level":null,"category":"technical","orderIndex":3},{"id":"dc206442-7cda-461a-a115-9a5efd7e48af","name":"React","level":null,"category":"technical","orderIndex":4},{"id":"bf84a2fd-cc40-4009-98c6-012472c95094","name":"Next.js","level":null,"category":"technical","orderIndex":5},{"id":"957e10cf-fb8e-43c1-bf3a-d5427bc2f09a","name":"TypeScript","level":null,"category":"technical","orderIndex":6}],"createdAt":"2026-11-07T03:52:09.610243Z","updatedAt":"2026-11-07T03:52:09.610243Z"}', '4a240663-891a-4e18-8c4e-e219924a915d'),
('39b13a63-3334-4268-b155-68d912d51045', '2026-11-07T05:04:42.492Z', 'Bản lưu 07/11/2026 12:04', '{"id":"4a240663-891a-4e18-8c4e-e219924a915d","name":"CV Test UI","templateCode":"modern","accentColor":"#0069DB","fontFamily":"Nunito Sans","targetPosition":"Frontend Developer","targetCategory":"Công nghệ thông tin","language":"vi","status":"SAVED","personalInfo":{"fullName":"Nguyen Van Test UI","email":"testui@example.com","phone":"0901234567","address":"Ha Noi","avatarUrl":null,"linkedin":null,"website":null,"desiredPosition":"Frontend Developer","summary":"Lap trinh vien frontend voi 3 nam kinh nghiem React va Next.js, dam me xay dung giao dien than thien va toi uu toc do."},"experiences":[{"id":"6c016a12-0bb2-428a-a334-d63acb1a45e3","company":"FPT Software","position":"Frontend Developer","startDate":"01/2022","endDate":"12/2024","current":false,"description":"- Phat trien giao dien web bang React/Next.js\n- Toi uu toc do tai trang 40%","orderIndex":0}],"educations":[{"id":"87b9c451-5769-47ff-b739-80cc604e80ba","school":"Dai hoc Bach khoa Ha Noi","degree":"Cu nhan","major":"Cong nghe thong tin","startDate":"2018","endDate":"2022","description":null,"orderIndex":0}],"projects":[],"skills":[{"id":"8c414f76-8d70-44bd-912d-6a4ba1244586","name":"Java","level":null,"category":"technical","orderIndex":0},{"id":"a085985f-1478-4fdb-9741-ca8b4b4b5af9","name":"Spring Boot","level":null,"category":"technical","orderIndex":1},{"id":"2500b655-1f36-4076-9ae1-bb7a2ff8d2c1","name":"PostgreSQL","level":null,"category":"technical","orderIndex":2},{"id":"2e0a3f86-9a90-4788-9394-72c2e2c576fd","name":"Docker","level":null,"category":"technical","orderIndex":3},{"id":"fe73a0f2-3781-46e7-9602-f13deb3d46be","name":"React","level":null,"category":"technical","orderIndex":4},{"id":"08edf932-47cc-4b3f-977e-158e152daeb6","name":"Next.js","level":null,"category":"technical","orderIndex":5},{"id":"41da4e7c-cfe8-49ea-ac53-ba0787762440","name":"TypeScript","level":null,"category":"technical","orderIndex":6}],"createdAt":"2026-11-07T03:52:09.610243Z","updatedAt":"2026-11-07T03:52:09.610243Z"}', '4a240663-891a-4e18-8c4e-e219924a915d'),
('120e7056-4d9b-4ca8-b067-6e0cf21ce0e5', '2026-11-07T05:04:51.926Z', 'Bản lưu 07/11/2026 12:04', '{"id":"4a240663-891a-4e18-8c4e-e219924a915d","name":"CV Test UI","templateCode":"modern","accentColor":"#0069DB","fontFamily":"Nunito Sans","targetPosition":"Frontend Developer","targetCategory":"Công nghệ thông tin","language":"vi","status":"SAVED","personalInfo":{"fullName":"Nguyen Van Test UI","email":"testui@example.com","phone":"0901234567","address":"Ha Noi","avatarUrl":null,"linkedin":null,"website":null,"desiredPosition":"Frontend Developer","summary":"Lap trinh vien frontend voi 3 nam kinh nghiem React va Next.js, dam me xay dung giao dien than thien va toi uu toc do."},"experiences":[{"id":"8478ba69-c9be-47b7-8ba4-4707af7b6593","company":"FPT Software","position":"Frontend Developer","startDate":"01/2022","endDate":"12/2024","current":false,"description":"- Phat trien giao dien web bang React/Next.js\n- Toi uu toc do tai trang 40%","orderIndex":0}],"educations":[{"id":"28320e84-3e58-40aa-be9c-1b1ef96228fc","school":"Dai hoc Bach khoa Ha Noi","degree":"Cu nhan","major":"Cong nghe thong tin","startDate":"2018","endDate":"2022","description":null,"orderIndex":0}],"projects":[],"skills":[{"id":"8069ef2d-fb98-44f8-a673-58a55e03c400","name":"Java","level":null,"category":"technical","orderIndex":0},{"id":"d194abda-26c7-414e-a6ef-4a161c48c37b","name":"Spring Boot","level":null,"category":"technical","orderIndex":1},{"id":"5a1b268b-922b-4418-9861-cdf7f6f94b79","name":"PostgreSQL","level":null,"category":"technical","orderIndex":2},{"id":"5ac1bfe5-c8bb-46b5-9c20-d1c893d420e0","name":"Docker","level":null,"category":"technical","orderIndex":3},{"id":"f5a8d7df-2da9-4a69-ad54-9082f517b8fd","name":"React","level":null,"category":"technical","orderIndex":4},{"id":"08b95a1b-7150-46d8-a6a8-af9c6eac8461","name":"Next.js","level":null,"category":"technical","orderIndex":5},{"id":"ae3db838-1196-4c0c-a7b2-a507eebff83c","name":"TypeScript","level":null,"category":"technical","orderIndex":6}],"createdAt":"2026-11-07T03:52:09.610243Z","updatedAt":"2026-11-07T03:52:09.610243Z"}', '4a240663-891a-4e18-8c4e-e219924a915d'),
('aac9e34c-8e3b-4661-8e68-012f4c464b6b', '2026-11-07T05:06:04.922Z', 'Bản lưu 07/11/2026 12:06', '{"id":"4a240663-891a-4e18-8c4e-e219924a915d","name":"CV Test UI","templateCode":"modern","accentColor":"#0069DB","fontFamily":"Nunito Sans","targetPosition":"Frontend Developer","targetCategory":"Công nghệ thông tin","language":"vi","status":"SAVED","personalInfo":{"fullName":"Nguyen Van Test UI","email":"testui@example.com","phone":"0901234567","address":"Ha Noi","avatarUrl":null,"linkedin":null,"website":null,"desiredPosition":"Frontend Developer","summary":"Lap trinh vien frontend 3 nam kinh nghiem React, Next.js va TypeScript. Da toi uu hieu nang website tang 40% va xay dung design system cho 2 san pham."},"experiences":[{"id":"5792276e-95ff-4fa5-939d-c3b2a7555d42","company":"FPT Software","position":"Frontend Developer","startDate":"01/2022","endDate":"12/2024","current":false,"description":"- Phat trien giao dien web bang React/Next.js\n- Toi uu toc do tai trang 40%","orderIndex":0}],"educations":[{"id":"8b6837e4-7bd4-4519-be5d-0c68216fea40","school":"Dai hoc Bach khoa Ha Noi","degree":"Cu nhan","major":"Cong nghe thong tin","startDate":"2018","endDate":"2022","description":null,"orderIndex":0}],"projects":[],"skills":[{"id":"7586edb7-0179-4371-8a44-74831c064b52","name":"Java","level":null,"category":"technical","orderIndex":0},{"id":"af068017-71cc-41a4-ae22-31550c447a87","name":"Spring Boot","level":null,"category":"technical","orderIndex":1},{"id":"6efdd42a-7cfc-4967-be03-4558bb18f31b","name":"PostgreSQL","level":null,"category":"technical","orderIndex":2},{"id":"649cf06c-7267-4f5f-81f1-61637e3aadfa","name":"Docker","level":null,"category":"technical","orderIndex":3},{"id":"60730e94-f320-4c32-bd24-46a78149ee09","name":"React","level":null,"category":"technical","orderIndex":4},{"id":"9c23ac58-d3c7-4b9e-83c3-c4fc1af7e005","name":"Next.js","level":null,"category":"technical","orderIndex":5},{"id":"e830373c-9428-4e16-a249-3db48b221bc8","name":"TypeScript","level":null,"category":"technical","orderIndex":6}],"createdAt":"2026-11-07T03:52:09.610243Z","updatedAt":"2026-11-07T03:52:09.610243Z"}', '4a240663-891a-4e18-8c4e-e219924a915d'),
('d2076a0a-1520-47e8-8e41-de38380ad658', '2026-11-07T05:27:36.338Z', 'Bản lưu 07/11/2026 12:27', '{"id":"4a240663-891a-4e18-8c4e-e219924a915d","name":"CV Test UI","templateCode":"modern","accentColor":"#0069DB","fontFamily":"Nunito Sans","targetPosition":"Frontend Developer","targetCategory":"Công nghệ thông tin","language":"vi","status":"SAVED","personalInfo":{"fullName":"Nguyen Van Test UI","email":"testui@example.com","phone":"0901234567","address":"Ha Noi","avatarUrl":null,"linkedin":null,"website":null,"desiredPosition":"Frontend Developer","summary":"Lap trinh vien frontend 3 nam kinh nghiem React, Next.js va TypeScript. Da toi uu hieu nang website tang 40% va xay dung design system cho 2 san pham."},"experiences":[{"id":"8405e0b7-4d2b-446e-9950-ccbda57e0108","company":"FPT Software","position":"Frontend Developer","startDate":"01/2022","endDate":"12/2024","current":false,"description":"- Phat trien giao dien web bang React/Next.js\n- Toi uu toc do tai trang 40%","orderIndex":0}],"educations":[{"id":"4c1acbf4-2eef-4371-a918-3dce8fc96b88","school":"Dai hoc Bach khoa Ha Noi","degree":"Cu nhan","major":"Cong nghe thong tin","startDate":"2018","endDate":"2022","description":null,"orderIndex":0}],"projects":[],"skills":[{"id":"eedc4780-89b0-4a6e-b854-cbab11e61706","name":"Java","level":null,"category":"technical","orderIndex":0},{"id":"af7a4139-ad14-4d15-9c86-b01cce647778","name":"Spring Boot","level":null,"category":"technical","orderIndex":1},{"id":"44fb60c0-0457-446a-901b-5b6ecebeb4a7","name":"PostgreSQL","level":null,"category":"technical","orderIndex":2},{"id":"ff2a0273-38b8-4a4f-be54-8842e1a4209c","name":"Docker","level":null,"category":"technical","orderIndex":3},{"id":"3e54f76a-8b10-42a3-b656-9aee6cc917a0","name":"React","level":null,"category":"technical","orderIndex":4},{"id":"0022da67-6ed7-4ef5-a57a-70fc9cf390cf","name":"Next.js","level":null,"category":"technical","orderIndex":5},{"id":"9b087f6a-66d7-462b-bde0-1c17bfa57019","name":"TypeScript","level":null,"category":"technical","orderIndex":6}],"createdAt":"2026-11-07T03:52:09.610243Z","updatedAt":"2026-11-07T03:52:09.610243Z"}', '4a240663-891a-4e18-8c4e-e219924a915d'),
('2e308981-9082-4936-bac5-0667f288ae5d', '2026-11-07T05:43:57.904Z', 'Bản lưu 07/11/2026 12:43', '{"id":"4a240663-891a-4e18-8c4e-e219924a915d","name":"CV Test UI","templateCode":"modern","accentColor":"#0069DB","fontFamily":"Nunito Sans","targetPosition":"Frontend Developer","targetCategory":"Công nghệ thông tin","language":"vi","status":"SAVED","personalInfo":{"fullName":"Nguyen Van Test UI","email":"testui@example.com","phone":"0901234567","address":"Ha Noi","avatarUrl":null,"linkedin":null,"website":null,"desiredPosition":"Frontend Developer","summary":"Lập trình viên Frontend với 3 năm kinh nghiệm chuyên sâu về React, Next.js và TypeScript, có thế mạnh trong việc xây dựng giao diện tối ưu cùng trải nghiệm người dùng mượt mà. Tôi có tư duy kỹ thuật tốt với thành tích thực tế trong việc tối ưu hóa hiệu năng hệ thống lên đến 40%. Định hướng nghề nghiệp của tôi là tiếp tục nâng cao chuyên môn để hướng tới vị trí Lead Frontend Developer, đóng góp vào các dự án quy mô lớn và mang lại giá trị cao cho doanh nghiệp."},"experiences":[{"id":"38a423b9-5333-438d-a91a-184ce072ef1b","company":"FPT Software","position":"Frontend Developer","startDate":"01/2022","endDate":"12/2024","current":false,"description":"- Phat trien giao dien web bang React/Next.js\n- Toi uu toc do tai trang 40%","orderIndex":0}],"educations":[{"id":"e0e6ef19-3b49-41ac-a218-0556fe7aa0eb","school":"Dai hoc Bach khoa Ha Noi","degree":"Cu nhan","major":"Cong nghe thong tin","startDate":"2018","endDate":"2022","description":null,"orderIndex":0}],"projects":[],"skills":[{"id":"1c9e7c39-4a87-4ed4-86cc-e26d2b3c18a2","name":"Java","level":null,"category":"technical","orderIndex":0},{"id":"88aa3c41-e08d-46b0-a660-a214a1e76053","name":"Spring Boot","level":null,"category":"technical","orderIndex":1},{"id":"a716d681-4a33-402d-bada-9e4bd1127815","name":"PostgreSQL","level":null,"category":"technical","orderIndex":2},{"id":"e8be7ba7-21bb-4c72-a7ff-7b53038bc34f","name":"Docker","level":null,"category":"technical","orderIndex":3},{"id":"e8da1d55-2e83-417c-9760-99a78554408c","name":"React","level":null,"category":"technical","orderIndex":4},{"id":"fa360368-ad55-4dd8-abfb-017da500f6ad","name":"Next.js","level":null,"category":"technical","orderIndex":5},{"id":"ddf20f28-b550-4153-832f-92daa289c7ae","name":"TypeScript","level":null,"category":"technical","orderIndex":6}],"createdAt":"2026-11-07T03:52:09.610243Z","updatedAt":"2026-11-07T03:52:09.610243Z"}', '4a240663-891a-4e18-8c4e-e219924a915d')
ON CONFLICT DO NOTHING;

-- Table: public.cvs (2 rows)
INSERT INTO public.cvs ("id", "accent_color", "created_at", "font_family", "language", "name", "status", "target_category", "target_position", "template_code", "updated_at", "user_id") VALUES
('4a240663-891a-4e18-8c4e-e219924a915d', '#0069DB', '2026-11-07T03:52:09.610Z', 'Nunito Sans', 'vi', 'CV Test UI', 'SAVED', 'Công nghệ thông tin', 'Frontend Developer', 'modern', '2026-11-07T03:52:09.610Z', '7f818179-768b-419c-8cd4-3e8fffca014d'),
('2e3882c0-3207-420a-b0db-d21adb73cb39', '#574040', '2026-11-09T04:11:55.610Z', 'Nunito Sans', 'vi', 'CV Chuyên viên marketing', 'SAVED', 'Marketing / Truyền thông', 'Chuyên viên Marketing', 'impressive_6_v2', '2026-11-09T04:11:55.610Z', '7f818179-768b-419c-8cd4-3e8fffca014d')
ON CONFLICT DO NOTHING;

-- Table: public.job_alerts (4 rows)
INSERT INTO public.job_alerts ("id", "category", "created_at", "email", "is_active", "keyword", "location") VALUES
('611529ec-2ebf-429d-a8c2-b223f30c5344', 'IT', '2026-11-07T03:11:49.960Z', 'alert_test@example.com', TRUE, 'Java', 'Da Nang'),
('52ff1796-ece8-4c77-836b-7abc3f1c161a', 'IT - Phan mem', '2026-11-07T03:12:17.394Z', 'browser_test@example.com', TRUE, 'React', 'Ha Noi'),
('2fd204bc-dc9f-4f40-bbd0-6c06ab83b5b6', 'IT', '2026-11-07T03:13:12.852Z', 'alert_test2@example.com', TRUE, 'Java', 'Da Nang'),
('f3454fd9-20d2-4198-9f07-5045d9dc0df2', NULL, '2026-11-07T03:15:09.921Z', 'ui_alert_test@example.com', TRUE, NULL, NULL)
ON CONFLICT DO NOTHING;

-- Table: public.jobs (32 rows)
INSERT INTO public.jobs ("id", "company_id", "title", "description", "requirements", "location", "salary_min", "salary_max", "job_type", "status", "created_at", "skills", "deadline", "is_negotiable", "currency", "updated_at", "category", "benefits", "education", "experience", "level", "quantity", "work_mode") VALUES
('e69c20d3-0a4c-45bf-9271-79d61b0b39cc', 'fe050c01-ef8a-48dd-9a46-593afdfca160', 'Senior Java Backend Engineer (Spring Boot)', 'Tham gia phát triển hệ thống microservices phục vụ hàng triệu người dùng.', 'Ít nhất 3 năm kinh nghiệm với Java 21, Spring Boot, PostgreSQL và Docker.', 'Đà Nẵng', 25000000, 45000000, 'FULL_TIME', 'ACTIVE', '2026-11-02T09:38:45.073Z', '["Java","Spring Boot","PostgreSQL","Docker"]', '2026-12-31T23:59:59.000Z', FALSE, 'VND', '2026-11-06T15:55:41.306Z', 'IT - Phần mềm', NULL, NULL, NULL, NULL, NULL, NULL),
('91698ab4-8a33-49f2-8e76-2a820171a82e', 'b2b5cae2-5484-4b34-bd36-bfbe61bbc23e', 'IT Suport (Công ty TNHH Xuân Huy)', 'Làm việc từ 8h sáng đến 10h tối, yêu cầu tối thiểu phải đạt doanh thu là 300 triệu, cấp chỗ ăn chỗ ngủ miễn phí', 'Yêu cầu phải đạt đủ doanh số 300 triệu, không đủ chích điện', 'Đà Nẵng, Campuchia', 300000, 100000000, 'FULL_TIME', 'ACTIVE', '2026-11-04T09:23:46.458Z', '["Không yêu cầu"]', '2026-11-28T00:00:00.000Z', FALSE, 'VND', '2026-11-06T15:57:00.637Z', 'IT - Phần mềm', NULL, NULL, NULL, NULL, NULL, NULL),
('354b5237-71a7-43cd-b337-2c1bd8079aa4', '930b0d79-6a90-4310-9f21-e5bb8739de21', 'Kỹ Sư Trắc Đạc', '1. Trắc địa địa hình:
Thu thập dữ liệu về địa hình bằng các thiết bị đo đạc hiện đại như máy toàn đạc điện tử, máy GPS, máy level.
Xử lý dữ liệu và lập bản đồ địa hình chi tiết.
Phân tích địa hình để đánh giá các yếu tố ảnh hưởng đến quá trình thi công.

2. Trắc địa xây dựng:
Đo đạc và kiểm tra các yếu tố hình học của công trình như cao độ, khoảng cách, góc.
Kiểm tra vị trí các cấu kiện xây dựng so với bản vẽ thiết kế.
Giám sát quá trình thi công để đảm bảo công trình được xây dựng đúng thiết kế.

3. Lập hồ sơ trắc địa:
Lập các bản vẽ trắc địa, hồ sơ đo đạc phục vụ cho công tác thiết kế, thi công và nghiệm thu công trình.
Lưu trữ và quản lý hồ sơ trắc địa.

4. Công tác giám sát thi công xây dựng
Ngoài nhiệm vụ chính trắc đạc, có thể tham gia công tác giám sát xây dựng theo sự phân công công việc tại dự án', '1. Kiến thức và kinh nghiệm
Trình độ học vấn: Tốt nghiệp Đại học/ Cao đẳng các chuyên ngành: địa chất, trắc địa công trình, ... và các chuyên ngành liên quan đến trắc địa
Kinh nghiệm: Có ít nhất 1-2 năm kinh nghiệm thực tế
Am hiểu về các nguyên lý, phương pháp đo đạc, tính toán trắc địa.

2. Kỹ năng
Kỹ năng giao tiếp: có khả năng giao tiếp với Chủ đầu tư, nhà thầu, nội bộ...
Kỹ năng lập kế hoạch, quản lý công việc,
Kỹ năng giải quyết vấn đề
Kỹ năng đọc hiểu bản vẽ
Sử dụng thành thạo các phần mềm chuyên dụng như AutoCAD, Civil 3D, các phần mềm xử lý dữ liệu trắc địa để tính toán, vẽ bản đồ và lập hồ sơ.

3. Thái độ
Cẩn thận, tỉ mỉ (tính chính xác cao)
Trách nhiệm cao trong công việc
Tính sẵn sàng cao
Chịu được áp lực công việc cao

4. Yêu cầu khác
Giới tính: Nam
Yêu cầu đặc thù công việc:

          - Có sức khỏe tốt, có thể làm việc ngoài trời
          - Thời gian thử việc 1 - 2 tháng

                            Kiến thức ngành

                            Xây dựng', 'Hưng Yên, Ninh Bình', 18000000, 25000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:37:53.979Z', '["Trắc đạc","AutoCAD","Civil 3D","GPS"]', '2026-12-07T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:37:53.979Z', 'Xây dựng / Kiến trúc', '1. THU NHẬP VÀ CAM KẾT TÀI CHÍNH
✓ Mức lương hấp dẫn: Từ 18.000.000 – 25.000.000 VNĐ/tháng (Tùy năng lực, đã bao gồm Lương cơ bản + Phụ cấp)
✓ Cam kết uy tín: Chi trả lương đúng hạn vào ngày 05 hàng tháng, tuyệt đối không nợ lương.
✓ Lương thêm giờ (OT): Tính hệ số chuẩn theo Luật Lao động (Ngày thường x1.5, Chủ nhật x2, Lễ/Tết x3).
✓ Phụ cấp ngoại ngữ: Thưởng từ 1.000.000 – 5.000.000 VNĐ/tháng dành cho nhân sự có chứng chỉ tiếng Anh, Nhật, Trung.
2. CHÍNH SÁCH THƯỞNG ĐỘT PHÁ
✓ Thưởng Lễ/Tết: Theo kết quả hoạt động kinh doanh và đóng góp của nhân viên.
3. PHÁT TRIỂN SỰ NGHIỆP (Vai trò Tổng thầu)
✓ Dự án trọng điểm: Làm việc trực tiếp với các Chủ đầu tư uy tín từ Nhật Bản, Hoa Kỳ...
✓ Phát triển chuyên môn: Cơ hội Trực tiếp cọ xát tại các dự án lớn, học hỏi quy trình quản lý chất lượng và an toàn khắt khe từ Nhật Bản & Hoa Kỳ.
4. CHẾ ĐỘ ĐẶC THÙ TẠI DỰ ÁN
✓Hỗ trợ ăn, ở và sinh hoạt phí (điện, nước) theo quy định và quy mô của từng dự án cụ thể, giúp nhân sự an tâm công tác xa nhà.
5. CHĂM SÓC SỨC KHỎE VÀ NGHỈ NGƠI:
✓ Bảo hiểm: Đóng BHXH, BHYT, BHTN theo quy định ngay sau khi ký Hợp đồng chính thức.
✓ Chế độ nghỉ phép: 13 ngày phép/năm (12 ngày theo luật định + 01 ngày nghỉ hưởng lương vào dịp Sinh nhật).
✓ Sức khỏe: Khám sức khỏe định kỳ hàng năm tại các bệnh viện uy tín. Thăm hỏi thai sản, ốm đau, hiếu hỉ kịp thời.
6. HOẠT ĐỘNG VĂN HÓA VÀ QUÀ TẶNG:
✓ Sự kiện nội bộ: Du lịch nghỉ dưỡng (trong/ngoài nước), Teambuilding, Giải bóng đá CNV CUP, Tiệc tất niên, các hoạt động từ thiện.
✓ Quà tặng ý nghĩa: Quà dịp Sinh nhật, Trung thu, Quốc tế thiếu nhi 1/6 (cho con em nhân viên), quà tặng riêng 8/3 và 20/10 cho nhân viên nữ, quà Tết....', 'Cao Đẳng trở lên', '1 năm', 'Nhân viên', 3, 'Làm việc tại văn phòng / Onsite'),
('1b8ef87d-275e-4b56-8950-0bc57b994e43', '24e6ec58-3a09-4d8d-a7ed-e2bb4b395170', 'Nhân Viên Kinh Doanh/Tư Vấn/Sale B2B Xuất Khẩu (Alibaba) Tại Hồ Chí Minh - Thu Nhập Upto 30 Triệu - ĐI LÀM NGAY', 'Tư vấn, bán dịch vụ thành viên Alibaba cho Doanh nghiệp xuất khẩu
Gọi điện, giới thiệu giải pháp, các gói dịch vụ thành viên trên các sàn Alibaba
Tiếp cận và phát triển khách hàng doanh nghiệp mới thông qua data công ty cung cấp, telesales, các kênh online/offline,...
Chăm sóc khách hàng trong quá trình sử dụng dịch vụ, xây dựng mối quan hệ lâu dài
Hoàn thành chỉ tiêu kinh doanh theo kế hoạch được giao theo tháng/quý/năm', 'Tốt nghiệp Cao đẳng/Đại học các ngành: Kinh tế, Quản trị kinh doanh, Marketing, Thương mại điện tử, Xuất nhập khẩu hoặc các ngành liên quan
Có tối thiểu 1 năm kinh nghiệm trong lĩnh vực kinh doanh, telesales, sales B2B, tư vấn khách hàng
Ưu tiên ứng viên có kinh nghiệm trong các lĩnh vực: thương mại điện tử, xuất nhập khẩu, logistics, phần mềm, marketing, tài chính hoặc bảo hiểm
Có kỹ năng giao tiếp, tư vấn và thuyết phục khách hàng tốt
Có tinh thần trách nhiệm, chủ động và định hướng phát triển lâu dài trong lĩnh vực kinh doanh B2B
Có khả năng làm việc độc lập và làm việc theo nhóm
Có khả năng sử dụng Tiếng Anh là một lợi thế

                            Kiến thức ngành

                            Thương mại điện tử, Logistic / Vận tải, Xuất nhập khẩu / Hải quan', 'Hồ Chí Minh', 15000000, 30000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:38:47.097Z', '["Sales B2B","Xuất khẩu","Alibaba","Tiếng Anh"]', '2026-12-07T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:38:47.097Z', 'Kinh doanh / Bán hàng', 'Thu nhập hấp dẫn: từ 15.000.000 – 30.000.000 VNĐ/tháng   (Lương cơ bản từ 8.000.000 - 10.000.000 VNĐ/tháng + hoa hồng + thưởng)
Hưởng thu nhập không giới hạn thông qua cơ chế mức lương cơ bản ưu đãi, chiết khấu hấp dẫn theo doanh thu và các chính sách thưởng hàng tháng
Được đào tạo chuyên sâu về Sales B2B, thương mại điện tử quốc tế và kỹ năng chốt deal
Được đào tạo bài bản về sản phẩm, kỹ năng mềm và kỹ năng chuyên môn trong quá trình làm việc từ các quản lý, chuyên gia có nhiều năm kinh nghiệm của OSB và Tập đoàn Alibaba
Lộ trình thăng tiến rõ ràng
Có đội ngũ CSKH, dịch vụ VAS chuyên biệt hỗ trợ triển khai và chăm sóc khách hàng
Được tạo điều kiện phát triển lâu dài và trở thành chuyên gia Sales B2B
Được hưởng nhiều chế độ hỗ trợ và đãi ngộ từ công ty: di chuyển gặp khách bằng ô tô công ty, trợ cấp điện thoại, máy tính làm việc; thưởng các ngày lễ tết, lương tháng 13; các chế độ phúc lợi khác theo quy định công ty...
Có cơ hội kinh doanh đa dạng các sản phẩm chủ lực trong hệ sinh thái của Tập đoàn OSB
Có cơ hội làm việc với các Tập đoàn hàng đầu về lĩnh vực Thương mại điện tử
Được đào tạo nâng cao tại Công ty và có cơ hội được đi đào tạo trong nước và nước ngoài
Được làm việc trong môi trường chuyên nghiệp, thân thiện, trẻ trung và tham gia các hoạt động teambuilding thường kỳ của công ty
Được nghỉ phép 12 ngày/năm cùng ngày lễ tết theo quy định
Được đóng đầy đủ BHXH, BHYT, BHTN theo quy định
Gửi xe miễn phí', 'Cao Đẳng trở lên', '1 năm', 'Nhân viên', 10, 'Làm việc tại văn phòng / Onsite'),
('551bd27d-7134-476f-89b4-326ce5450161', 'a0521e86-bfed-42f4-b64c-db48483103b2', 'Trưởng Nhóm Tuyển Dụng (Hệ Thống Bán Lẻ) - Lương Cứng 18 - 25 Triệu/Tháng + Thưởng', 'Xây dựng kế hoạch, phương thức triển khai các nguồn tuyển dụng, đồng thời đánh giá hiệu quả nguồn/kênh tuyển dụng.
Xây dựng kế hoạch truyền thông tuyển dụng, xây dựng thương hiệu tuyển dụng và các chương trình hợp tác với các đối tác bên ngoài để quảng bá thương hiệu tuyển dụng nhằm thu hút nguồn lực.
Quản lý nhóm tuyển dụng, hoàn thành mục tiêu tuyển dụng, đáp ứng đủ số lượng, chất lượng, tiến độ yêu cầu tuyển dụng.
Quản lý ngân sách tuyển dụng: lựa chọn các kênh và nguồn tuyển dụng phù hợp.
Thực hiện các công việc khác theo chỉ đạo, phân công của cấp quản lý.', 'Tốt nghiệp ĐH trở lên các chuyên ngành Quản trị nhân sự, Tâm lý học, quản trị kinh doanh hoặc các ngành có liên quan.
Tối thiểu 2 năm ở vị trí tương đương (TA Lead/Senior TA/Trưởng bộ phận tuyển dụng).
Có kinh nghiệm tuyển dụng số lượng lớn, Bán lẻ, F&B, FMCG là một lợi thế.
Có thế mạnh tuyển khối Back Office, leader cấp trung, cấp cao.
Kỹ năng phỏng vấn sâu: Đánh giá ứng viên không chỉ qua năng lực chuyên môn mà còn qua văn hóa doanh nghiệp.
Kỹ năng giao tiếp & đàm phán: Tạo thiện cảm và thu hút ứng viên chất lượng cao.
Kỹ năng quản lý & đào tạo đội nhóm, giúp nâng cao năng suất của nhóm tuyển dụng.
Mạnh về tạo nguồn, networking và kết nối ứng viên.', 'Hà Nội', 18000000, 25000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:38:48.751Z', '["Tuyển dụng","HR","Quản lý nhóm","Bán lẻ"]', '2026-12-07T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:38:48.751Z', 'Hành chính / Nhân sự', 'Lương cứng: 18 Triệu - 25 Triệu/Tháng + Thưởng Kpis tuyển dụng (Thỏa thuận lương cứng theo năng lực, công ty sẵn sàng deal cao hơn)
Được cung cấp công cụ dụng cụ làm việc đầy đủ (Laptop, máy tính,...)
Thử việc 2 tháng, đóng bảo hiểm đầy đủ khi lên nhân viên chính thức.
Tham gia BHXH, BHYT, BHTN theo quy định của nhà nước.
Tăng lương phụ thuộc vào hiệu quả công việc: 3 tháng, 6 tháng, 1 năm
Lương tháng 13, thưởng cuối năm, các ngày Lễ Tết,....
Nghỉ lễ, tết theo quy định nhà nước.
Hưởng 12 ngày phép/năm.
Đi du lịch, nghỉ mát hàng năm...
Thưởng sinh nhật, Lễ/Tết, chế độ thăm hỏi ốm đau...
Các hoạt động teambuilding, văn hoá - thể thao gắn kết nội bộ
Mua hàng với chính sách ưu đãi của Công ty.
Các hỗ trợ khác theo chính sách Công Ty.

            Quyền lợi bổ sung

                                Phúc lợi

                                Bảo hiểm xã hội, Khám sức khỏe định kỳ, Team building, Phụ cấp thâm niên, Thưởng tháng 13, Thưởng hiệu quả làm việc, Du lịch hàng năm

                                Hỗ trợ

                                Được cấp Điện thoại, Máy tính', 'Đại Học trở lên', '2 năm', 'Trưởng nhóm', 1, 'Làm việc tại văn phòng / Onsite'),
('4856c293-aebb-42f0-9b6f-f16c65f5c9f0', 'ef886c03-42b6-4545-a598-eccbedf9533b', 'Kỹ Sư QS- Lương Đến 25 Triệu/Tháng', 'Đối với ban quản lý dự án
· Quản lý tổng các chi phí và đơn giá có liên quan đến dự toán của công trình
· Phân tích, đánh giá và nêu ra ý kiến để nhận xét, đánh giá về khối lượng, chất lượng của những đơn vị thi công được đề xuất trúng thầu
· Tham mưu, kiểm tra hồ sơ dự toán và đánh giá vật liệu trong bảng dự toán do bên tư vấn thiết kế lập ở giai đoạn thiết kế thi công
· Đưa đến các thông tin về các đầu mục khối lượng dự toán, chủng loại, trang thiết bị vật tư và các số liệu quan trọng khác để tiến hành mời thầu
· Giám sát và kiểm tra khối lượng nguyên liệu, vật tư từ đơn vị thi công gửi đến để đáp ứng cho việc quyết toán
· Phối hợp với bộ phận kế toán để cập nhật những phát sinh có thể xảy ra vào tổng dự toán
· Phối hợp với phòng Quản lý thầu và phòng cung ứng vật tư để kiểm tra và xác nhận những công việc phát sinh trong giai đoạn thi công dự án.
- Đối với nhà thầu thi công
· Dựa vào bản vẽ thiết kế, kỹ sư QS tính toán và bóc tách khối lượng thi công các hạng mục công trình kiến trúc
· Lập bảng dự toán thi công dựa trên các khối tượng đã được bóc tách rõ ràng
· Khảo sát và phân tích thị trường của các nhà cung ứng nguyên vật tư, đơn vị thầu phụ thi công
· Lập bảng theo dõi định mức tiêu hao các loại nguyên liệu, vật tư
· Phối hợp làm việc với bộ phận Tư vấn giám sát và Ban quản lý về giấy tờ hồ sơ khối lượng
· Phối hợp với các bộ phận có trách nhiệm liên quan khác cùng nhau làm thanh quyết toán công trình
· Theo dõi và bám sát quá trình thi công đồng thời triển khai hồ sơ khối lượng nhằm đảm bảo chất lượng và tiến độ công trình
· Theo dõi và cập nhập các văn bản pháp quy về lập - quản lý chi phí đầu tư xây dựng công trình cũng như các chủng loại và đơn giá vật liệu trên thị trường
· Tiến hành lập và theo dõi hợp đồng với nhà thầu phụ về các điều khoản cần thiết như: giá cả, chủng loại vật tư, tiến độ thực hiện và điều khoản thanh toán,...
· Phối hợp làm việc với các bộ phận chuyên môn khác lập và đánh giá hồ sơ dự thầu để đảm bảo yêu cầu về tiến độ và tính chính xác của hồ sơ.', 'Tốt nghiệp cao đẳng trở lên chuyên ngành liên quan.
Có kinh nghiệm từ 2 năm trở lên trong QS công trình nội thất (văn phòng, khách sạn,...).
Chịu áp lực tốt, biết lắng nghe và học hỏi, tinh thần và trách nhiệm cao, chịu khó trong công việc.
Khả năng quản lý công việc, khả năng đọc và hiểu bản vẽ.

                            Kiến thức ngành

                            Xây dựng

                            Kỹ năng cần có

                            Bóc Tách Khối Lượng, lập dự toán, Quản Lý Chi Phí, Đọc bản vẽ thiết kế', 'Hồ Chí Minh', 18000000, 25000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:38:52.197Z', '["QS","Dự toán","Bóc tách khối lượng","AutoCAD"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:38:52.197Z', 'Xây dựng / Kiến trúc', 'Mức lương: Thỏa thuận theo năng lực từ 18-25 triệu/tháng.
Cơ hội phát triển lên vị trí quản lý cấp trung và cao cấp.
Được hưởng các khoản thưởng: Thưởng các ngày Lễ, Tết; thưởng lương tháng 13; thưởng theo hiệu quả kinh doanh năm của Công ty.
Tham gia đầy đủ BHXH, BHYT, BHTN theo quy định của Nhà nước.
Môi trường năng động, đồng nghiệp sẵn sàng hỗ trợ.', 'Đại Học trở lên', 'Không yêu cầu', 'Nhân viên', 1, 'Làm việc tại văn phòng / Onsite'),
('1913a6b7-898e-4ff0-9e75-aef1c8e3c33b', 'd8aced10-4195-40c4-87d5-117e922a63e5', 'Kiến Trúc Sư', 'Thiết kế kiến trúc nhà ở dân dụng, villa
Thiết kế nội thất nhà ở dân dựng, villa', 'Tốt nghiệp chuyên ngành kiến trúc
Kinh nghiệm trên 1 năm
Sử dụng thành thạo các phần mềm diễn họa 2D, 3D

                            Kiến thức ngành

                            Thiết kế / Kiến trúc, Xây dựng

                            Kỹ năng cần có

                            3D Max, AutoCAD, Sketchup

                            Kỹ năng nên có

                            AutoCAD, Thiết Kế Nội Thất', 'Hải Phòng', 15000000, 20000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:39:56.908Z', '["Kiến trúc","AutoCAD","3ds Max","Thiết kế"]', '2026-12-31T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:39:56.908Z', 'Xây dựng / Kiến trúc', 'Mức lương từ 15 - 20 triệu đồng++
Được tham gia BHXH, thưởng lễ tết theo quy định, thưởng sinh nhật, du lịch, nghỉ mát, ...
Tháng lương 13
Du lịch 1 năm 3-5  lần
Được công ty đầu tư tham gia các khóa đào tạo bên ngoài nâng cao trình độ chuyên môn nghiệp vụ
Môi trường làm việc năng động, độc lập , phát huy khả năng sáng tạo, phát triển trong công việc.', 'Cao Đẳng trở lên', '1 năm', 'Nhân viên', 2, 'Làm việc tại văn phòng / Onsite'),
('b0258428-abd1-4446-8403-219059a7a768', '17930242-3883-4cf2-b020-35d092c28701', 'Chuyên Viên Tư Vấn Tài Chính Kênh Ngân Hàng VPBANK', 'Trách nhiệm chính là làm việc với giám đốc chi nhánh ngân hàng và các nhân viên ngân hàng để phục vụ khách hàng của ngân hàng về nhu cầu bảo hiểm và sức khỏe của họ.
Áp dụng các kỹ năng và kiến thức để tiếp cận khách hàng ngân hàng, đánh giá nhu cầu bảo hiểm và đưa ra các giải pháp khuyến nghị phù hợp để giúp khách hàng lựa chọn gói bảo hiểm phù hợp với mục tiêu tài chính của khách hàng.
Giải quyết mọi thắc mắc của khách hàng tại các chi nhánh về bảo hiểm, xây dựng và duy trì mối quan hệ bền chặt với khách hàng để soát xét bảo hiểm tài chính định kỳ và hướng dẫn/phục vụ các thắc mắc của khách hàng liên quan đến gia hạn hợp đồng, yêu cầu bồi thường và mua hợp đồng bảo hiểm kế tiếp.
Cập nhật thông tin về ngành và xu hướng thị trường.
Đáp ứng các mục tiêu bán hàng nhằm thúc đẩy hiệu quả kinh doanh cho Phân phối Đối tác & giúp tất cả khách hàng của AIA sống khỏe mạnh hơn, lâu hơn và tốt hơn.', 'Tốt nghiệp Cao Đẳng, Đại Học
Ưu tiên các bạn ứng viên có kinh nghiệm Tài Chính/Ngân hàng, Bảo Hiểm,....
Từ 27 tuổi đến 38 tuổi

                            Kiến thức ngành

                            Bảo hiểm, Tài chính, Ngân hàng

                            Kỹ năng cần có

                            Kỹ năng giao tiếp, Kỹ năng bán hàng, kỹ năng tư vấn, Kỹ năng xây dựng mối quan hệ, Kiến Thức Về Sản Phẩm Tài Chính Ngân Hàng', 'Phú Thọ và 4 nơi khác', 15000000, 30000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:39:58.489Z', '["Tư vấn tài chính","Bảo hiểm","VPBank","Sales"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:39:58.489Z', 'Kế toán / Tài chính', 'Thu nhập không giới hạn từ: 15.000.000 (bao gồm:phụ cấp cố định: 6,500,000 - 12,500,000 + Thưởng tháng/ quý/ năm)
Hỗ trợ chi phí đào tạo trong tháng đầu tiên: 6,000,000đ
Môi trường làm việc chuyên nghiệp tại Ngân hàng VPBANK
Được tham dự các khóa đào tạo nghiệp vụ hàng năm
Chính sách lương/thưởng, lộ trình đào tạo lên vị trí Quản lý cấp cao
Vinh danh thành tích hàng tháng, quý, năm
Thẻ Bảo hiểm chăm sóc sức khỏe và quyền lợi hỗ trợ khi sinh con
Trang bị iPad phục vụ trong công việc

            Quyền lợi bổ sung

                                Phúc lợi

                                Bảo hiểm sức khỏe, Phụ cấp thâm niên, Team building, Thưởng hiệu quả làm việc

                                Phụ cấp

                                Cước điện thoại

                                Hỗ trợ

                                Được cấp Máy tính', 'Cao Đẳng trở lên', '1 năm', 'Nhân viên', 8, 'Làm việc tại văn phòng / Onsite'),
('7b6563f3-08b5-4132-82f4-c46a83de1b90', '19dd19de-d92a-4a6e-894d-47e90bac6c67', 'Chuyên Viên Tuyển Sinh & Tư Vấn Du Học / Được Đào Tạo | Thu Nhập 30–40 Triệu++', 'Tiếp nhận thông tin khách hàng, tư vấn và giới thiệu các chương trình du học Đài Loan phù hợp với nhu cầu, năng lực và điều kiện tài chính của học sinh, phụ huynh.
Tư vấn về trường học, ngành học, điều kiện tuyển sinh, học phí, học bổng, chi phí sinh hoạt và các chính sách liên quan.
Chủ động liên hệ, chăm sóc và theo dõi khách hàng tiềm năng qua điện thoại, Zalo, Facebook và các kênh tư vấn của Công ty.
Tư vấn, thuyết phục khách hàng sử dụng dịch vụ; thực hiện các bước ký kết hợp đồng và hoàn thành chỉ tiêu tuyển sinh được giao.
Hướng dẫn học sinh chuẩn bị hồ sơ đăng ký du học, phối hợp với bộ phận hồ sơ để theo dõi quá trình xét tuyển, phỏng vấn, xin visa và nhập học.
Cập nhật thông tin khách hàng, tiến độ tư vấn và kết quả tuyển sinh trên hệ thống quản lý của Công ty.
Tham gia các hoạt động tuyển sinh, hội thảo du học, tư vấn trực tuyến, sự kiện tại trường học và các chương trình quảng bá của Công ty.
Chăm sóc, hỗ trợ học sinh và phụ huynh trong suốt quá trình tư vấn, đăng ký và chuẩn bị xuất cảnh.
Thực hiện báo cáo công việc định kỳ và các nhiệm vụ liên quan theo phân công của quản lý.', 'Tốt nghiệp Cao đẳng/Đại học trở lên; ưu tiên các ngành kinh doanh, marketing, ngoại ngữ, giáo dục hoặc lĩnh vực liên quan.
Có kỹ năng giao tiếp, tư vấn, thuyết phục và chăm sóc khách hàng tốt.
Chủ động, trách nhiệm, kiên trì, có khả năng làm việc theo mục tiêu và chỉ tiêu tuyển sinh.
Sử dụng thành thạo các công cụ văn phòng cơ bản, Zalo, Facebook và các nền tảng làm việc trực tuyến.
Ưu tiên ứng viên biết tiếng Trung, từng học tập hoặc sinh sống tại Đài Loan.
Kinh nghiệm: Không bắt buộc có kinh nghiệm trong lĩnh vực tư vấn du học. Ưu tiên ứng viên đã từng làm việc trong lĩnh vực giáo dục, tuyển sinh, tư vấn khách hàng hoặc chăm sóc khách hàng.
Sharing Taiwan chào đón cả ứng viên mới tốt nghiệp và ứng viên đã có kinh nghiệm. Chúng tôi ưu tiên năng lực giao tiếp, tinh thần trách nhiệm, khả năng học hỏi và sự phù hợp với công việc.
Ứng viên chưa có kinh nghiệm trong lĩnh vực du học sẽ được hướng dẫn và đào tạo nghiệp vụ.

                            Kiến thức ngành

                            Giáo dục / Đào tạo

                            Kỹ năng cần có

                            Kỹ năng giao tiếp, Kỹ năng lắng nghe, Kỹ năng Thuyết phục, kỹ năng tư vấn, Kỹ năng tìm kiếm khách hàng, Khả Năng Chịu Áp Lực Công Việc, Tinh thần ham học hỏi

                            Kỹ năng nên có

                            Kỹ năng đàm phán, Kỹ năng giải quyết vấn đề, kỹ năng quản lý thời gian, kỹ năng chăm sóc khách hàng, Kỹ Năng Sử Dụng Mạng Xã Hội Trong Tuyển Sinh', 'Hà Nội', 30000000, 40000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:40:00.141Z', '["Tư vấn du học","Tuyển sinh","Sales","Tiếng Anh"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:40:00.141Z', 'Giáo dục / Đào tạo', 'Lương cơ bản: từ 7 - 9tr
Thưởng tuyển sinh: tối đa 12%/ hợp đồng
Được đào tạo kiến thức về hệ thống giáo dục, trường học, chương trình du học và quy trình tuyển sinh Đài Loan.
Được cung cấp dữ liệu khách hàng và công cụ hỗ trợ công việc theo chính sách Công ty.
Được tham gia BHXH, BHYT, BHTN và hưởng các chế độ nghỉ phép theo quy định pháp luật.
Môi trường làm việc chuyên nghiệp, năng động, có cơ hội phát triển chuyên môn và thăng tiến.
Có cơ hội tham gia các chương trình tuyển sinh, sự kiện giáo dục và hoạt động hợp tác với các trường tại Đài Loan theo phân công.

            Quyền lợi bổ sung

                                Phúc lợi

                                Bảo hiểm xã hội, Khám sức khỏe định kỳ, Du lịch hàng năm, Thưởng tháng 13, Thưởng hiệu quả làm việc, Phụ cấp thâm niên

                                Phụ cấp

                                Cước điện thoại, Ăn trưa, Xăng xe

                                Hỗ trợ

                                Được cấp Máy tính', 'Cao Đẳng trở lên', 'Không yêu cầu', 'Nhân viên', 5, 'Làm việc tại văn phòng / Onsite'),
('50bae446-39fe-4bff-8ddd-aaee1a1cdf89', '2c0964be-5591-478c-8efe-91a747effc87', 'Kỹ Sư Xây Dựng (Kỹ Sư Hiện Trường /QS Hiện Trường) | Thu Nhập Lên Đến 25 Triệu | Đi Làm Ngay', 'Trực tiếp tổ chức, giám sát thi công tại công trường.
Triển khai bản vẽ, hướng dẫn và phối hợp với các tổ đội thi công.
Phối hợp nghiệm thu, lập nhật ký và báo cáo tiến độ công trình.', 'Tốt nghiệp Cao đẳng/Đại học chuyên ngành Xây dựng hoặc ngành liên quan.
Đọc hiểu bản vẽ kỹ thuật, sử dụng AutoCAD và Excel.
Trung thực, trách nhiệm, chủ động và có tinh thần làm việc nhóm.
Ưu tiên ứng viên có kinh nghiệm thi công hiện trường. chưa có kinh nghiệm sẽ được đào tạo
Làm việc tại công trình ở khu vực Long An, Bình Dương

                            Kiến thức ngành

                            Xây dựng

                            Kỹ năng cần có

                            AutoCAD, Excel, Đọc Bản Vẽ Kỹ Thuật

                            Kỹ năng nên có

                            Thi công hiện trường', 'Tây Ninh, Hồ Chí Minh', 15000000, 25000000, 'REMOTE', 'ACTIVE', '2026-11-07T06:40:01.505Z', '["Xây dựng","QS","Hiện trường","AutoCAD"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:40:01.505Z', 'Xây dựng / Kiến trúc', 'Lương thỏa thuận theo năng lực và kinh nghiệm.
Tham gia BHXH, BHYT, BHTN theo quy định.
Được xem xét tăng lương theo năng lực và hiệu quả làm việc.
Môi trường làm việc chuyên nghiệp, năng động, có cơ hội phát triển và thăng tiến.

            Quyền lợi bổ sung

                                Phúc lợi

                                Bảo hiểm xã hội, Thưởng hiệu quả làm việc', 'Cao Đẳng trở lên', 'Không yêu cầu', 'Nhân viên', 4, 'Kết hợp tại văn phòng và từ xa (Hybrid)'),
('7613a742-2639-4bf3-a0a7-b4d9d656dbb2', 'cde8d0df-30dd-4a32-a628-b50dc5387121', 'Nhân Viên Kinh Doanh - Tư Vấn - CSKH Mảng Căn Hộ Không Y/C Kinh Nghiệm - Data Nóng - Marketing (Lương Cứng 6 Đến 15 Triệu + Hoa Hồng Thu Nhập Từ 80 Triệu)', 'Công ty Cổ phần Bất động sản BCONS PS là đơn vị phân phối và phát triển kinh doanh các dự án bất động sản thuộc hệ sinh thái BCONS. Với môi trường làm việc năng động, chuyên nghiệp cùng lộ trình đào tạo bài bản, BCONS PS mang đến cơ hội phát triển nghề nghiệp bền vững và thu nhập hấp dẫn cho đội ngũ nhân sự.
- Tư vấn, giới thiệu, hỗ trợ khách hàng tham quan khách hàng về các dự án bất động sản của công ty.
- Tìm kiếm, phát triển khách hàng qua Facebook, Zalo, Google, đăng tin, telesales và các kênh bán hàng khác.
- Tham gia đào tạo sản phẩm, kỹ năng bán hàng và báo cáo công việc theo yêu cầu.', '- Độ tuổi: Từ 22 tuổi
- Nếu chưa có kinh nghiệm sẽ được đào tạo từ đầu.
- Có phương tiện đi lại, laptop, smartphone.', 'Hồ Chí Minh', 60000000, NULL, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:40:25.496Z', '["Bất động sản","Sales","CSKH","Marketing"]', '2026-12-10T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:40:25.496Z', 'Bất động sản', '+ Lương cứng: Từ 6tr đến 15tr/tháng.
+ Hoa hồng bán hàng: Từ 60tr/sản phẩm.
+ Hỗ trợ marketing: 25tr/sản phẩm.
+ Thưởng nóng theo các dự án: Từ 20tr/sản phẩm.
+ Thưởng theo chiến dịch bán hàng, thưởng quý, thưởng cuối năm.
Quyền lợi
- Hỗ trợ data khách hàng & marketing
- Thưởng tháng 13 + thưởng vượt KPI
- Thi đua tháng/quý/năm với nhiều phần thưởng hấp dẫn
- Phụ cấp cơm trưa, đồng phục
- Du lịch, nghỉ dưỡng, team building 2 lần/năm
- Ưu đãi học phí cho con em tại hệ thống B.School
- Đầy đủ BHXH, phép năm theo quy định', 'Trung cấp trở lên', 'Không yêu cầu', 'Nhân viên', 10, 'Làm việc tại văn phòng / Onsite'),
('5b797f56-1507-4cc2-994a-c50836b6cf24', 'c892f461-f164-4d84-9b41-ca52fbf3181a', 'Kế Toán Tổng Hợp (Mức Lương 18-25 Triệu)', 'Thực hiện hạch toán, kiểm tra và tổng hợp các nghiệp vụ kế toán phát sinh
Lập báo cáo tài chính, báo cáo thuế định kỳ (tháng, quý, năm)
Theo dõi công nợ, tài sản, chi phí, doanh thu
Làm việc với cơ quan thuế, kiểm toán khi có yêu cầu
Lưu trữ chứng từ, sổ sách kế toán theo quy định
Thực hiện các công việc khác theo phân công của Ban lãnh đạo
Thời gian làm việc: Giờ hành chính (Thứ 2 – Thứ 6)', 'Tốt nghiệp Cao đẳng/Đại học chuyên ngành Kế toán, Tài chính
Có ít nhất 3 năm kinh nghiệm ở vị trí kế toán tổng hợp
Ưu tiên ứng viên đã làm việc cho các công ty BĐS
nắm vững chế độ kế toán, luật thuế hiện hành
Thành thạo phần mềm kế toán (MISA/FAST/Bravo...) và Excel
Cẩn thận, trung thực, có trách nhiệm trong công việc

                            Kiến thức ngành

                            Tài chính, Kế toán

                            Kỹ năng cần có

                            Excel, Thành Thạo Phần Mềm Kế Toán, Nắm vững chế độ kế toán, Luật thuế hiện hành

                            Kỹ năng nên có

                            Bđs', 'Hà Nội', 18000000, 25000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:40:26.790Z', '["Kế toán tổng hợp","Thuế","Báo cáo tài chính","Excel"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:40:26.790Z', 'Kế toán / Tài chính', 'Mức lương:  18-25 triệu (thỏa thuận theo năng lực)
Được đóng BHXH, BHYT, BHTN theo quy định
Thưởng lễ, Tết, du lịch và các chế độ phúc lợi khác
Môi trường làm việc ổn định, lâu dài
Bếp ăn nội bộ (đầu bếp phục vụ cơm trưa)

            Quyền lợi bổ sung

                                Phúc lợi

                                Bảo hiểm xã hội, Bảo hiểm sức khỏe, Thưởng tháng 13, Du lịch hàng năm', 'Cao Đẳng trở lên', '3 năm', 'Nhân viên', 2, 'Làm việc tại văn phòng / Onsite'),
('8ce5df5c-ef64-4520-846e-3473b1979036', 'a97a94fe-f19c-46f1-9fef-5c7f54ed4119', 'Nhân Viên Tư Vấn Tại Văn Phòng (Data Có Sẵn) - [Phỏng Vấn - Nhận Việc Ngay] - Thử Việc Full Lương - Thu Nhập Trung Bình 12-15M', 'Tư vấn về các dòng Sữa Dinh Dưỡng Abbott đến từ Hoa Kỳ
Làm việc 100% tại văn phòng, không đi thị trường, data tiềm năng công ty cung cấp sẵn
Gọi điện tư vấn, khai thác thông tin, khơi gợi nhu cầu để hỗ trợ khách hàng lên đơn
Theo dõi tình trạng đơn hàng, hỗ trợ khách hàng sau khi lên đơn
Đảm bảo doanh số được giao
ƯU TIÊN ỨNG VIÊN PHỎNG VẤN NHẬN NGAY', 'Bằng cấp: đã tốt nghiệp THPT trở lên
Có kinh nghiệm 6 tháng ở vị trí tương đương là một lợi thế: Tư vấn, CSKH, Telesales, Bán hàng,..
Chưa có kinh nghiệm sẽ được đào tạo bài bản
Giọng nói rõ ràng, trôi chảy .
Giao tiếp tốt, nhạy bén, có tinh thần trách nhiệm và khả năng chịu được áp lực

Lưu ý: Hình thức làm việc Fulltime toàn thời gian, không hỗ trợ ứng viên còn vướng bận lịch học.

                            Kiến thức ngành

                            Bán lẻ - Hàng tiêu dùng - FMCG, Y tế / Dược phẩm', 'Hồ Chí Minh', 15000000, 30000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:40:28.098Z', '["Tư vấn","CSKH","Sales","Data"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:40:28.098Z', 'Chăm sóc khách hàng', 'Thu nhập trung bình từ 12 - 15 triệu/ tháng
Top Sale đạt 20 - 30 triệu/ tháng
Lương cứng 7.000.000 VND (KHÔNG phụ thuộc KPI) + Hoa Hồng
Thử việc 2 tháng nhận 100% lương cứng và hoa hồng (có target dành riêng cho thử việc để các bạn vẫn có thể có hoa hồng khi bắt đầu).
Voucher, Contest, các giải thưởng theo tuần - tháng.
Được training các nghiệp vụ, kỹ năng trước bắt đầu công việc. Lộ trình thăng tiến rõ ràng, minh bạch
Tham gia BHXH, BHYT và hưởng đầy đủ các chế độ theo luật lao động, nhân viên có thêm quyền lợi Bảo hiểm toàn phần.
Môi trường làm việc chuyên nghiệp, năng động, miễn phí gửi xe
Lương tháng 13, 14 ngày phép 1 năm. Review lương 1 lần trên năm, khám sức khỏe định kỳ
Tham gia các hoạt động nội bộ: Tổ chức sinh nhật hàng tháng, Tiệc Noel,...', 'Trung học phổ thông (Cấp 3) trở lên', 'Dưới 1 năm', 'Nhân viên', 3, 'Làm việc tại văn phòng / Onsite'),
('7aa302bd-f862-419e-851b-6b5d80091ad4', '8f73bba7-04a5-497d-9343-2d4f319afcf8', 'Nhân Viên Kinh Doanh B2B (Ngành Công Nghiệp Phụ Trợ), 15-40Tr, Nghỉ T7+CN', '1. Đảm bảo mục tiêu doanh thu
- Lập phương án kinh doanh đảm bảo hoàn thành mục tiêu doanh thu của công ty.
- Nghiên cứu thị trường, nghiên cứu đối thủ cạnh tranh
- Phát triển, khai thác và quảng bá các sản phẩm đáp ứng nhu cầu của khách hàng.
2. Tìm kiếm, duy trì và phát triển khách hàng
- Tiếp cận và tìm hiểu nhu cầu của khách hàng: Lập và thực hiện phương án tiếp cận khách hàng, phương án bán hàng
- Theo dõi công nợ khách hàng
3. Báo giá cho khách hàng, chốt đơn hàng, yêu cầu đặt hàng
- Căn cứ theo báo giá của phòng mua hàng cung cấp để lên báo giá cho khách hàng.
- Xác định rõ đối tượng khách hàng để tiến hành báo giá cho phù hợp.
- Trước khi nhận PO, kinh doanh đàm phán về giá, thời gian giao hàng, số lượng sản phẩm, quy cách, xuất xứ.
- Xác nhận mã hàng, số lượng sản phẩm đặt hàng theo PO hoặc đặt stock cho sales admin đặt hàng.
4. Xử lý các sự cố phát sinh trong quá trình thực hiện đơn hàng
- Đàm phán với khách hàng về việc điều chỉnh số lượng, thời gian giao hàng nếu việc thực hiện đơn hàng có phát sinh sự cố.
- Đàm phán, thuyết phục các bộ phận nội bộ liên quan để thực hiện đơn hàng khi có phát sinh sự cố khẩn cấp.
- Đốc thúc việc thanh toán công nợ của khách hàng khi bị quá hạn thanh toán, Thông báo sự cố khiếu nại và xử lý khiếu nại cho khách hàng
- Thực hiện hợp đồng
5. Báo cáo
- Báo cáo kết quả doanh thu theo tuần/tháng/quý/năm cho quản lý trực tiếp
- Báo cáo dữ liệu khách hàng (database của khách hàng), thị trường phụ trách, báo cáo khiếu nại', '- Tốt nghiệp Cao đẳng trở lên các ngành kinh tế: quản trị kinh doanh, ngoại ngữ, ngoại thương, kỹ thuật công nghiệp, tự động hóa, hóa chất
- Từ 01 năm kinh nghiệm trở lên trong kênh B2B, ưu tiên lĩnh vực kinh doanh sản phẩm công nghiệp phụ trợ cho điện tử, viễn thông, phòng sạch, ô tô xe máy, y tế, hóa chất..
- Thành thạo tin học VP (excel, Powerpoint, word ,...)
- Có kinh nghiệm làm việc trong môi trường công ty Nhật Bản và Hàn Quốc là lợi thế
- Có khả năng đàm phán, làm việc nhóm, chịu được áp lực công việc, sẵn sàng đi công tác
- Có tinh thần trách nhiệm và tác phong chuyên nghiệp.
- Cẩn thận, tỉ mỉ, kỹ năng thuyết phục, thuyết trình tốt.

                            Kiến thức ngành

                            Sản xuất , Cơ khí / Tự động hóa, Điện / Điện tử / Điện lạnh', 'Hà Nội', 15000000, 40000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:40:29.374Z', '["Sales B2B","Công nghiệp phụ trợ","Tiếng Anh"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:40:29.374Z', 'Kinh doanh / Bán hàng', 'Thu nhập 15tr – 40tr. Thanh toán lương vào m1 hàng tháng, không bao giờ chậm lương
Thưởng doanh thu theo quý, Thưởng nóng, Thưởng dự án
Được nghỉ T7 và chủ nhật + Các ngày lễ theo quy định
Công ty chi trả 100% Bảo hiểm sức khỏe của Manulife,PVI Care,Bảo Việt
BHXH công ty đóng toàn bộ phí (NLĐ không phải đóng), được đóng khi hết thử việc.
Khám sức khỏe định kỳ hằng năm tại Bệnh Viện Thu Cúc
Phụ cấp ăn trưa: 50k/ngày, Gửi xe miễn phí
Chuyên cần: 300k/tháng
Nghỉ phép 12 ngày/năm
Thâm niên từ 2 năm trở lên: 200k/tháng
Chế độ ngày Lễ Tết, sinh nhật, hiếu hỉ, ốm đau... theo quy định của công ty
Du lịch, teambuilding 2 lần/năm
Quà giỗ tứ thân phụ mẫu
Cơ hội đi công tác, học tập, phát triển sự nghiệp trong và ngoài nước
Làm việc trong môi trường năng động, đề cao tính sáng tạo và phối hợp chặt chẽ.', 'Cao Đẳng trở lên', '1 năm', 'Nhân viên', 3, 'Làm việc tại văn phòng / Onsite'),
('f6e92a5a-a21a-4529-be73-40c80f38f8cb', '1de57cb2-ae9e-42a7-bc1f-fda6ae15ff56', 'Giám Đốc Kinh Doanh Tour Du Lịch/ Sales Tour Director (TP. Hồ Chí Minh)', 'Tìm kiếm, tiếp cận và xây dựng mối quan hệ với khách hàng tiềm năng có nhu cầu về dịch vụ du lịch, tour trong nước và quốc tế.
Tư vấn, thiết kế và chào bán các chương trình tour, lịch trình tham quan, dịch vụ đặt phòng khách sạn, vé máy bay phù hợp với yêu cầu và ngân sách của khách hàng.
Phối hợp với các bộ phận liên quan để chuẩn bị tài liệu, hợp đồng và các thủ tục cần thiết cho khách hàng trước khi khởi hành.
Theo dõi, chăm sóc khách hàng trong suốt quá trình diễn ra tour để đảm bảo chất lượng dịch vụ và xử lý kịp thời các tình huống phát sinh.
Thu thập phản hồi của khách hàng sau chuyến đi nhằm nâng cao chất lượng dịch vụ và duy trì mối quan hệ dài lâu.
Cập nhật thường xuyên các xu hướng du lịch mới, nghiên cứu thị trường và đối thủ cạnh tranh để đề xuất các sản phẩm tour hấp dẫn.
Tuyển dụng, đào tạo và quản lý đội ngũ.', 'Tốt nghiệp Cao đẳng/Đại học chuyên ngành Quản trị Dịch vụ Du lịch và Lữ hành, Kinh doanh, Marketing hoặc các ngành liên quan.
Am hiểu sâu rộng về các tuyến điểm du lịch trong nước và quốc tế, văn hóa vùng miền và thị hiếu của khách hàng.
Kỹ năng giao tiếp, thuyết phục, đàm phán và chăm sóc khách hàng xuất sắc.
Kỹ năng lắng nghe, thấu hiểu tâm lý khách hàng để tư vấn gói sản phẩm phù hợp nhất.
Khả năng tổ chức, sắp xếp công việc và xử lý tình huống linh hoạt, nhanh nhạy.
Sử dụng thành thạo các phần mềm văn phòng, công cụ tìm kiếm và mạng xã hội phục vụ cho việc tìm kiếm khách hàng.
Biết sử dụng ngoại ngữ (Tiếng Anh hoặc tiếng khác) là một lợi thế lớn trong việc khai thác thị trường khách du lịch quốc tế.
Năng động, nhiệt huyết, chịu được áp lực công việc cao và có tinh thần trách nhiệm.

                            Kiến thức ngành

                            Du lịch, Marketing / Quảng cáo, Hàng không

                            Kỹ năng cần có

                            Kỹ năng lãnh đạo, Kỹ năng đàm phán, Quản Trị Kinh Doanh, Quản Lý Đội Ngũ, kỹ năng thuyết trình, Lập Kế Hoạch Kinh Doanh, Quản Lý Quan Hệ Khách Hàng (crm), Am Hiểu Thị Trường Du Lịch, Xây Dựng Chiến Lược Sales

                            Kỹ năng nên có

                            Tổ chức sự kiện, Quản trị rủi ro, Quản Lý Tài Chính, Tiếng Anh thương mại, Kỹ Năng Phân Tích Dữ Liệu, Kỹ Năng Số Trong Marketing, Mối Quan Hệ Rộng Với Đối Tác Du Lịch, Am Hiểu Luật Du Lịch, Sáng Tạo Sản Phẩm Tour, Thành Thạo Crm Và Phần Mềm Quản Lý

                                Yêu cầu khác

                                Có phương tiện di chuyển', 'Hồ Chí Minh', 30000000, 80000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:40:52.808Z', '["Du lịch","Sales Tour","Quản lý","Tiếng Anh"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:40:52.808Z', 'Du lịch / Nhà hàng / Khách sạn', 'Mức lương thỏa thuận cạnh tranh dựa trên năng lực kết hợp hoa hồng hấp dẫn theo doanh thu tour.
Được đóng đầy đủ bảo hiểm xã hội, bảo hiểm y tế và bảo hiểm thất nghiệp theo quy định của nhà nước.
Được tham gia các chuyến khảo sát tuyến điểm du lịch (famtrip), teambuilding và nghỉ mát hàng năm cùng công ty.
Cơ hội tham gia các khóa đào tạo chuyên sâu về kỹ năng bán hàng, kỹ năng đàm phán và kiến thức du lịch chuyên nghiệp.
Môi trường làm việc năng động, chuyên nghiệp, thân thiện và có nhiều cơ hội thăng tiến lên các vị trí quản lý.
Thưởng vào các dịp lễ tết, tháng lương thứ 13 và các phần thưởng theo thành tích kinh doanh xuất sắc.', 'Cao Đẳng trở lên', '2 năm', 'Giám đốc', 1, 'Làm việc tại văn phòng / Onsite'),
('dd485f1b-4ec0-412f-9abb-ab1098bda35d', '545fe29c-8f21-4d9f-9a8a-092c1854528f', 'Biên Phiên Dịch Tiếng Trung (HSK6)_Thu Nhập Từ 20 Triệu_TÂN BÌNH', 'Dịch khẩu ngữ và dịch văn bản tài liệu tiếng Trung theo yêu cầu.

Biên dịch Trung – Việt và Việt – Trung đảm bảo nội dung chính xác, đúng ngữ cảnh.

Phiên dịch trong các buổi họp, trao đổi công việc với đối tác/leader sử dụng tiếng Trung.

Hỗ trợ xử lý tài liệu liên quan đến nội dung truyền thông, vận hành nội bộ khi được phân công.

Thực hiện các công việc khác theo sự phân công của cấp trên.', 'Ứng viên từ 20 - 30 tuổi, trình độ tiếng Trung tương đương HSK6 trở lên.
Tối thiểu 01 năm kinh nghiệm phiên dịch, ưu tiên có kinh nghiệm trong lĩnh vực kinh tế, thương mại hoặc môi trường doanh nghiệp.
Sử dụng thành thạo tin học văn phòng (Word, Excel…).
Kỹ năng giao tiếp tốt, phản xạ nhanh, truyền đạt rõ ràng.
Tinh thần trách nhiệm cao, tác phong chuyên nghiệp.

                            Kiến thức ngành

                            Marketing / Quảng cáo

                            Kỹ năng cần có

                            Tiếng Trung, Tin học văn phòng, Giao tiếp, Biên Phiên Dịch

                            Kỹ năng nên có

                            Kinh Tế, Thương Mại', 'Hồ Chí Minh', 20000000, 30000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:38:50.396Z', '["Tiếng Trung","HSK6","Biên phiên dịch"]', '2026-12-07T16:59:59.000Z', FALSE, 'VND', '2026-11-07T13:34:47.768Z', 'Marketing / Truyền thông', 'Thu nhập: 20 – 30 tr/tháng (có thể thương lượng theo năng lực thực tế)
Tham gia BHXH, BHYT, BHTN đầy đủ theo quy định của Nhà nước.
Chế độ nghỉ lễ, nghỉ phép năm theo quy định hiện hành.
Teambuilding 01 lần/năm.
Ăn uống/gathering nội bộ 01 lần/tháng, công ty tài trợ trọn buổi theo kế hoạch tổ chức của team.
Môi trường làm việc trẻ trung, định hướng phát triển lâu dài.
Cơ hội làm việc trực tiếp với đối tác/leader nước ngoài, nâng cao kỹ năng chuyên môn.

            Quyền lợi bổ sung

                                Phúc lợi

                                Bảo hiểm xã hội, Team building, Du lịch hàng năm, Thưởng hiệu quả làm việc', 'Đại Học trở lên', '1 năm', 'Nhân viên', 1, 'Làm việc tại văn phòng / Onsite'),
('94629a00-3b92-4ea1-b2f0-20d3bba727ed', '49c02654-cab2-4cc8-b35e-24a37783e4b6', 'Kỹ Sư Hiện Trường Tại Thủ Thiêm, TP Hồ Chí Minh Và Các Tỉnh Lân Cận', 'Phụ trách kỹ thuật thi công tại công trình.

Đọc bản vẽ, trực tiếp chỉ huy nhân lực và máy móc tại công trường.

Chịu trách nhiệm về kỹ thuật, chất lượng và tiến độ hạng mục phụ trách.

Báo cáo công việc định kỳ và thực hiện các nhiệm vụ khác theo phân công.', 'Tốt nghiệp Đại học/Cao đẳng chuyên ngành Giao thông, Xây dựng, Cầu đường, v.v.

Có kinh nghiệm phù hợp với từng vị trí 1 năm ở hiện trường
Biết tiếng Anh là một lợi thế

Nhiệt tình, nhanh nhẹn, chịu áp lực công việc tốt và có tinh thần trách nhiệm cao.

Ưu tiên ứng viên đã từng có kinh nghiệm tham gia thi công cọc CDM, xử lý nền đất yếu.

                            Kiến thức ngành

                            Xây dựng

                            Kỹ năng cần có

                            Đọc Bản Vẽ, Thi Công Công Trình, Chỉ huy nhân lực và máy móc, Quản lý kỹ thuật và tiến độ

                            Kỹ năng nên có

                            Thi công cọc CDM, Xử lý nền đất yếu', 'Hồ Chí Minh', 20000000, 28000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:40:54.159Z', '["Xây dựng","Hiện trường","Giám sát","AutoCAD"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:40:54.159Z', 'Xây dựng / Kiến trúc', 'Lương: Thỏa thuận theo năng lực & kinh nghiệm.

Lương tháng 13; thưởng các ngày Lễ & thưởng hiệu quả công việc và xét tăng lương cuối năm. Tham gia dự án lớn, ổn định, môi trường làm việc chuyên nghiệp.

Đầy đủ BHXH – BHYT – BHTN theo quy định.

            Quyền lợi bổ sung

                                Phúc lợi

                                Bảo hiểm xã hội, Thưởng tháng 13, Thưởng hiệu quả làm việc', 'Trung cấp trở lên', '1 năm', 'Nhân viên', 5, 'Làm việc tại văn phòng / Onsite'),
('23a972b7-17a2-4578-98a6-3ad04181a83c', '825fa3b0-e72a-49bb-8dd1-888598392579', 'Kế Toán Thuế (Thu Nhập 15 - 20 Triệu)', 'Cập nhật, xử lý và kiểm tra tính hợp lệ, hợp pháp của các hóa đơn, tránh sai lệch thông tin có trên hóa đơn.
Xuất hóa đơn: hàng bán, hàng trả lại;
Phối hợp kiểm tra, đối chiếu số liệu thuế với số liệu kế toán tổng hợp định kỳ.
Lập báo cáo thuế định kỳ (tháng, quý, năm) gửi cơ quan chức năng: thuế giá trị gia tăng, thuế thu nhập doanh nghiệp, v.v.
Chuẩn bị và lập hồ sơ, lưu trữ hóa đơn, chứng từ, sổ sách phục vụ cho việc thanh tra, kiểm tra thuế.
Thực hiện các công việc khác theo phân công nhằm đảm bảo tính chính xác và đồng bộ của hệ thống kế toán.
Các công việc khác được phân công bởi cấp quản lý.', 'Tuổi từ 27-45, khả năng giao tiếp tốt;
Tốt nghiệp các ngành tài chính, kế toán ...;
Có tối thiểu 2 năm kinh nghiệm làm kế toán thuế;
Có kinh nghiệm sử dụng phần mềm kế toán;
Sức khỏe tốt, cẩn thận, chăm chỉ, có tinh thần trách nhiệm trong công việc.

                            Kiến thức ngành

                            Kế toán

                            Kỹ năng cần có

                            Quyết Toán Thuế, Lập Báo Cáo Thuế, Sử Dụng Phần Mềm Kế Toán, Kê Khai Thuế, Đọc Hiểu Luật Thuế

                            Kỹ năng nên có

                            Giải Trình Cơ Quan Thuế', 'Hồ Chí Minh', 15000000, 20000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:40:55.516Z', '["Kế toán thuế","Thuế","Báo cáo thuế"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:40:55.516Z', 'Kế toán / Tài chính', 'Thu nhập: 15 - 20 Triệu
Bạn sẽ được làm việc trong môi trường trẻ trung, năng động, cơ hội phát triển và thăng tiến trong công việc.
Hoạt động thể dục thể thao hàng tuần.
Teambuilding hàng năm.
Nghỉ hàng tuần thứ Bảy, Chủ Nhật. Nghỉ Lễ, Tết, Phép năm theo quy định.
Đóng BHXH + lương tháng 13 + lương doanh thu.', 'Cao Đẳng trở lên', '2 năm', 'Nhân viên', 1, 'Làm việc tại văn phòng / Onsite'),
('e26c32ab-6454-4557-951b-bbf671cf084f', '2b304e03-55c5-49d7-9fb9-87f99a82975a', 'Nhân Viên Kinh Doanh Khu Vực Miền Nam - Thu Nhập Hấp Dẫn Không Giới Hạn 20 - 30 Triệu ++', 'Tìm kiếm và phát triển khách hàng mới tại khu vực phụ trách.
Chăm sóc và duy trì mối quan hệ với khách hàng hiện có.
Tư vấn sản phẩm và giải pháp phù hợp với nhu cầu khách hàng.
Cập nhật thông tin thị trường, đối thủ và các dự án tiềm năng.
Theo dõi đơn hàng, tiến độ giao hàng.
Phối hợp với các bộ phận liên quan để chăm sóc khách hàng hiệu quả.

Địa điểm làm việc: TP. Hồ Chí Minh, Bình Dương, Vũng Tàu, Biên Hòa, An Giang, Sóc Trăng, Buôn Ma Thuột, Đà Lạt, Nha Trang, Bình Thuận, Bình Phước, Lâm Đồng, Tây Ninh, Bạc Liêu, Cà Mau', 'Nam/Nữ, trình độ từ Cao đẳng trở lên
Giao tiếp, đàm phán ở mức cơ bản, ngoại hình ổn
Yêu thích lĩnh vực kinh doanh, chủ động tìm kiếm khách hàng.
Ưu tiên ứng viên từng học tập/làm việc trong lĩnh vực xây dựng hoặc kinh doanh các sản phẩm: vật liệu xây dựng, tôn – thép, nhôm kính, nội/ngoại thất,...

                            Kiến thức ngành

                            Bán lẻ - Hàng tiêu dùng - FMCG, Xây dựng

                            Kỹ năng cần có

                            Tìm kiếm khách hàng, Đàm phán, Giao tiếp

                            Kỹ năng nên có

                            xây dựng, Nội thất, vật liệu xây dựng, nhôm kính, Ngoại thất, Tôn – thép', 'Hồ Chí Minh và 7 nơi khác', 20000000, 30000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:45:28.061Z', '["Sales","Kinh doanh","B2B","Miền Nam"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:45:28.062Z', 'Kinh doanh / Bán hàng', 'Thu nhập: Khoán theo KPI, Doanh số + Thưởng + Phụ cấp
Thu nhập không giới hạn upto 20 - 30Tr + + hoa hồng (Lũy tiến theo doanh số) + phụ cấp (Cơm trưa, tiền giữ xe - tùy chi nhánh), Thưởng thêm theo các mốc doanh số đạt được
Mức thưởng theo tháng/quý/giữa năm/cuối năm hấp dẫn cho NVKD có kết quả làm việc xuất sắc;
Được đào tạo chi tiết về Sản phẩm, Quy trình, Kỹ năng tìm kiếm Khách hàng,...
Được thưởng các ngày Lễ, Tết, thưởng cuối năm theo đóng góp; thưởng thi đua; thưởng sáng kiến cải tiến.
Đóng BHXH, BHYT, BH thất nghiệp theo quy định;
Sinh nhật, thăm hỏi ốm đau, hiếu hỉ đối người lao động và gia đình;
Tham gia các khóa đào tạo về sản phẩm, kỹ năng, quy trình - phần mềm nhằm nâng cao trình độ chuyên môn;
Tham gia các hoạt động thể thao, nghỉ mát và các sự kiện nội bộ công ty;
Cơ hội thăng tiến cho cá nhân gắn bó lâu dài và năng lực tốt

            Quyền lợi bổ sung

                                Phúc lợi

                                Bảo hiểm xã hội, Bảo hiểm sức khỏe, Thưởng tháng 13, Team building, Du lịch hàng năm

                                Phụ cấp

                                Ăn trưa, Xăng xe', 'Cao Đẳng trở lên', 'Không yêu cầu', 'Nhân viên', 20, 'Làm việc tại văn phòng / Onsite'),
('77a4af7f-df61-4727-abf0-94c7b3ab06e0', '17971fd6-95f3-4574-ae48-b31d9f8d80e2', 'FP&A Manager (Investor Relations)', 'We are seeking a Strategic FP&A & Investor Relations Manager to support existing and prospective investors, fundraising initiatives, and strategic growth plans. In this role, you will develop and maintain sophisticated financial models, transform complex financial and operational data into compelling investment insights, and lead the coordination of due diligence, investor requests, and fundraising materials across the business. The ideal candidate combines exceptional financial modelling and analytical capabilities with strong communication skills, commercial acumen, and an investor oriented mindset

Key Responsibilities
Support existing and prospective investors by responding to information requests, providing business updates, and coordinating due diligence activities.
Manage investor onboarding requirements and documentation, including NDAs and other standard fundraising and investment-related agreements.
Maintain and continuously enhance the data room and due diligence materials, ensuring all investor-facing information is accurate, consistent, and confidential.
Partner with Finance, Commercial, Operations, HR, Legal, and other functions to gather, validate, and deliver information required by investors.
Develop, maintain, and stress-test detailed financial models covering financial performance, cash flow, valuation, key assumptions, and business KPIs.
Analyse financial and operational data to identify trends, risks, opportunities, and key value drivers, while challenging assumptions and providing actionable insights.
Prepare investor presentations, shareholder updates, and Board materials that clearly articulate business performance, key developments, and underlying financial drivers.
Deliver ad hoc analysis and decision-support materials for management and investors, often under tight timelines and with incomplete information.
Manage multiple investor workstreams, analyses, and deadlines simultaneously, proactively anticipating stakeholder needs and priorities.
Translate operational performance into financial outcomes and investment value, providing insights to management on valuation, growth opportunities, returns, and key business risks', '4-7 years of experience in FP&A, Strategic Finance, Corporate Finance, Investment Analysis, or related fields, with strong financial modelling experience; corporate finance, transaction advisory, or investment-related experience is highly regarded.
Advanced financial modelling skills, with expert-level Excel capability and the ability to build, maintain, and stress-test complex integrated financial models. Strong understanding of financial statements, cash flow forecasting, valuation methodologies, business drivers, assumptions, and key performance indicators.
Strong analytical and problem-solving capabilities, with exceptional attention to detail and the ability to interpret large volumes of financial and operational data, identify trends and inconsistencies, challenge assumptions, and convert analysis into actionable business insights.
Excellent stakeholder management and communication skills, with the ability to present complex financial concepts clearly and confidently to senior leadership, Board members, investors, and non-finance stakeholders, while articulating the rationale behind key assumptions, variances, and business performance.
Commercially minded and intellectually curious, capable of independently structuring analyses, solving ambiguous problems, and delivering practical recommendations, often under tight timelines and with incomplete information.
Experience supporting investor relations, fundraising, or transaction processes, including responding to investor requests, coordinating due diligence activities, managing data rooms, and preparing investment and fundraising materials while maintaining the highest standards of accuracy and confidentiality.
Outstanding written and verbal English communication skills, with the ability to prepare high-quality presentations, investor updates, Board materials, and professional correspondence for both internal and external stakeholders.
Highly organised and execution-focused, able to manage multiple workstreams, competing priorities, and deadlines simultaneously in a fast-paced and evolving environment.
Strong investor mindset and commercial awareness, with a genuine interest in valuation, fundraising, investment decision-making, and business strategy, and the ability to connect operational performance with financial outcomes, value creation, and the overall investment case.
Bachelor''s degree in Finance, Economics, Accounting, Business, or a related discipline.', 'Hồ Chí Minh', 50000000, 60000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:46:37.357Z', '["FP&A","Investor Relations","Tài chính","Tiếng Anh"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:46:37.357Z', 'Kế toán / Tài chính', 'Performance-based bonuses, holiday and Tet bonuses, company-sponsored vacations (domestic and international), etc.
A professional and friendly working environment with ample opportunities for training and career development.
Full compliance with labor law requirements; includes PTI health insurance.', 'Đại Học trở lên', '4 năm', 'Giám đốc', 1, 'Làm việc tại văn phòng / Onsite'),
('7b7c1c4e-0cc4-4316-ad31-d68618d882c2', '0640b8a6-68a8-416d-a126-906fa17434df', 'Nhân Viên Tư Vấn Công Nghệ Thông Tin Thu Nhập 15-20Tr - Quận 12', 'Tư vấn khách hàng doanh nghiệp các giải pháp Marketing phù hợp với lĩnh vực kinh doanh.

Tư vấn giải pháp phần mềm CRM chuyển đổi số cho doanh nghiệp

Đề xuất các dịch vụ như: Website, Digital Marketing, SEO, Quảng cáo, Social Media...

Báo giá và giải đáp thông tin dịch vụ cho khách hàng.

Hỗ trợ quản lý Website, Fanpage hoặc tài khoản bán hàng của khách hàng (khi cần).

Chăm sóc khách hàng và phối hợp với các phòng ban để triển khai công việc.', 'Ưu tiên ứng viên học ngành Marketing, CNTT hoặc có kinh nghiệm liên quan.

Có kinh nghiệm bán hàng, sales, CSKH... là ưu thế, chưa có kinh nghiệm sẽ được đào tạo từ đầu.

                            Kiến thức ngành

                            IT - Phần mềm, Marketing / Quảng cáo

                            Kỹ năng cần có

                            SEO, Sales Marketing, Tư Vấn Và Chăm Sóc Khách Hàng, Sales phần mềm

                            Kỹ năng nên có

                            Giao Tiếp Với Khách Hàng', 'Hồ Chí Minh', 15000000, 20000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:46:38.730Z', '["Tư vấn IT","Sales","CNTT","Tiếng Anh"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:46:38.730Z', 'IT - Phần mềm', 'Thu nhập hấp dẫn từ 15 - 20 triệu/tháng xứng đáng theo năng lực

Được hỗ trợ data, đào tạo bài bản về Marketing và kỹ năng tư vấn.

Lộ trình thăng tiến rõ ràng, xét tăng lương theo năng lực.

Môi trường làm việc trẻ trung, chuyên nghiệp, hỗ trợ phát triển lâu dài.

Tham gia Team Building, du lịch và các hoạt động nội bộ.

Đầy đủ các chế độ theo quy định

Hỗ trợ linh hoạt lịch làm việc

            Quyền lợi bổ sung

                                Phúc lợi

                                Bảo hiểm xã hội, Team building, Du lịch hàng năm, Thưởng hiệu quả làm việc', 'Trung cấp trở lên', 'Không yêu cầu', 'Nhân viên', 5, 'Làm việc tại văn phòng / Onsite'),
('54628fa3-f78a-4d26-854d-14bca8026e9e', '98164273-8f51-4dcf-ac0c-891d5e62207a', 'Nhân Viên Kinh Doanh Mitsubishi Không Yêu Cầu Kinh Nghiệm Nhận Việc Ngay', 'Tìm kiếm, tiếp cận và phát triển mối quan hệ với khách hàng tiềm năng có nhu cầu mua xe ô tô Mitsubishi.
Tư vấn trực tiếp về các dòng xe, tính năng kỹ thuật, giá bán, chương trình khuyến mãi, dịch vụ bảo hành và các gói hỗ trợ tài chính/vay ngân hàng.
Mời khách hàng trải nghiệm lái thử xe (Test Drive) và thực hiện các quy trình tư vấn bán hàng chuyên nghiệp.
Đàm phán, tiến hành ký kết hợp đồng mua bán xe và bàn giao xe cho khách hàng đúng tiến độ.
Chăm sóc khách hàng trước, trong và sau khi bán hàng nhằm xây dựng nguồn khách hàng trung thành/giới thiệu.
Thực hiện các kế hoạch báo cáo chỉ tiêu doanh số định kỳ theo phân công của Trưởng phòng/Giám đốc Kinh doanh.', 'Đam mê: Có tình yêu lớn với ngành ô tô, khát khao nâng cao thu nhập và phát triển sự nghiệp trong ngành sale.
Kinh nghiệm: Ưu tiên các ứng viên đã có kinh nghiệm Tư vấn bán hàng / Kinh doanh (đặc biệt trong các lĩnh vực Ô tô, Bất động sản, Tài chính - Ngân hàng, Bảo hiểm, Bán lẻ cao cấp).
Chấp nhận ứng viên mới tốt nghiệp hoặc chưa có kinh nghiệm nhưng tự tin, ham học hỏi và có tố chất sale (Công ty sẽ đào tạo bài bản từ A - Z).
Kỹ năng: Giao tiếp tốt, tự tin, đàm phán thuyết phục, xử lý tình huống linh hoạt.
Thái độ: Trẻ trung, năng động, trung thực, tinh thần cầu tiến cao và chịu được áp lực doanh số.
Có Bằng lái xe hạng B2 trở lên là một lợi thế lớn.

                            Kỹ năng cần có

                            Tự tin, Giao tiếp tốt, Đàm phán thuyết phục, Xử lý tình huống linh hoạt', 'Hồ Chí Minh', 15000000, 50000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:47:41.342Z', '["Sales","Mitsubishi","Ô tô","CSKH"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:47:41.342Z', 'Kinh doanh / Bán hàng', 'Thu nhập KHÔNG GIỚI HẠN: Lương cơ bản cạnh tranh + Hoa hồng bán xe hấp dẫn + Thưởng nóng theo từng xe/dòng xe hot.
Môi trường làm việc: Đẳng cấp, hiện đại tại Đại lý 3S chính hãng của Mitsubishi Motors Việt Nam; đồng nghiệp trẻ trung, hỗ trợ nhiệt tình.
Đào tạo & Phát triển: Được tham gia các khóa đào tạo chuyên sâu về kiến thức xe, kỹ năng tư vấn - chốt sale đỉnh cao từ Công ty và Hãng Mitsubishi Motors.
Chế độ phúc lợi: Tham gia đầy đủ BHXH, BHYT, BHTN theo Luật lao động.
Thưởng lễ, Tết, Sinh nhật, Teambuilding, Du lịch nghỉ mát hàng năm.
Cơ hội thăng tiến: Lộ trình phát triển sự nghiệp rõ ràng lên các vị trí Trưởng nhóm / Trưởng phòng Kinh doanh dành cho nhân sự có năng lực vượt trội.

            Quyền lợi bổ sung

                                Phúc lợi

                                Bảo hiểm xã hội, Bảo hiểm sức khỏe, Thưởng tháng 13, Team building, Du lịch hàng năm', 'Trung cấp trở lên', 'Không yêu cầu', 'Nhân viên', 20, 'Làm việc tại văn phòng / Onsite'),
('409dbb8a-1dfb-485e-93dc-74f16a5c5adb', '326567a8-dbe5-4f84-b259-e3000f26411b', 'Nhân Viên Giải Đề Tiếng Anh - Full Time - Yêu Cầu IELTS 7.5 - Lương 18 Triệu', 'Thực hiện giải bài tập và đề thi tiếng Anh (THCS, THPT, TOEIC, và các dạng bài liên quan).
Đảm bảo nội dung lời giải chính xác, logic, rõ ràng và dễ hiểu.
Rà soát, kiểm tra và chỉnh sửa nội dung trước khi hoàn thiện.
Phối hợp với các bộ phận liên quan để đảm bảo tiến độ công việc.
Thực hiện các nhiệm vụ khác theo phân công của quản lý, phù hợp với chuyên môn.', 'IELTS 7.5 còn hạn (BẮT BUỘC)
Tốt nghiệp Đại học (hoặc đã hoàn thành chương trình học, có giấy xác nhận/bảng điểm hợp lệ).
Ưu tiên ứng viên có chuyên ngành Sư phạm/ Ngôn ngữ Anh.
Nắm vững ngữ pháp tiếng Anh và kỹ năng đọc hiểu và các dạng trong đề thi Tiếng Anh THPT.
Kỹ năng trình bày nội dung rõ ràng, mạch lạc.
Cẩn thận, tỉ mỉ, có tinh thần trách nhiệm cao.
Khả năng làm việc độc lập và đảm bảo tiến độ công việc.

                            Kiến thức ngành

                            Giáo dục / Đào tạo', 'Hồ Chí Minh', 18000000, NULL, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:47:42.673Z', '["IELTS","Tiếng Anh","Giải đề","Giáo dục"]', '2026-12-05T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:47:42.673Z', 'Giáo dục / Đào tạo', 'Mức lương Từ 18 triệu ++ (Full time),  thỏa thuận theo năng lực và kinh nghiệm.
Được đào tạo và nâng cao trình độ chuyên môn, tiếng Anh.
Môi trường làm việc chuyên nghiệp, năng động và thân thiện.
Tham gia các hoạt động nội bộ: Team building, du lịch, sự kiện công ty.
Hưởng đầy đủ chế độ phúc lợi theo quy định của công ty.

            Quyền lợi bổ sung

                                Phúc lợi

                                Bảo hiểm xã hội, Thưởng tháng 13, Thưởng hiệu quả làm việc, Team building', 'Đại Học trở lên', '1 năm', 'Nhân viên', 2, 'Làm việc tại văn phòng / Onsite'),
('fa714da0-7131-4462-8500-3ffb0c1342b7', '0eac2303-5b85-4378-a4fa-7db6ca8686e3', 'Nhân Viên Concept & Diễn Họa', '1. Trách nhiệm:

Phụ trách triển khai phương án Concept và kiểm soát chất lượng diễn họa nội - ngoại thất, đảm bảo hình ảnh thiết kế đạt tiêu chuẩn thẩm mỹ, đồng bộ với concept dự án

Nghiên cứu xu hướng thiết kế, phong cách kiến trúc, thu thập tài liệu tham khảo, xây dựng và hỗ trợ phát triển ý tưởng.

Tham gia xây dựng nhiệm vụ thiết kế, đề cương và định hướng triển khai dự án concept

Triển khai dựng hình 3D, phối cảnh, diễn họa nội – ngoại thất phục vụ công tác thiết kế, trình duyệt và truyền thông dự án.

Kiểm soát chất lượng hình ảnh, phối cảnh và đề xuất chỉnh sửa, bổ sung khi hồ sơ chưa phù hợp hoặc chưa đạt yêu cầu.

Phối hợp với các Phòng/Ban liên quan trong quá trình triển khai Concept

Thực hiện các công việc khác theo sự phân công của cấp trên.

2. Quyền hạn:

Đề xuất, và kiến nghị những vấn đề vướng mắc thuộc trách nhiệm của mình.

3. Mối liên hệ công tác:

Trực thuộc Phòng Quản lý Thiết kế Công ty: nhận sự chỉ đạo, phân công, điều hành trực tiếp của Trưởng phòng Quản lý Thiết kế, Phó phòng QLTK, Trưởng nhóm Concept

Quan hệ với các Đơn vị nội bộ thuộc Công ty trong phạm vi trách nhiệm của mình đảm nhiệm.', 'Tốt nghiệp đại học chuyên ngành kiến trúc, thiết kế nội thất

Có kinh nghiệm trên 03 năm thiết kế hoặc quản lý thiết kế. Ưu tiên ứng viên từng làm chung cư cao cấp, biệt thự, các khu dịch vụ cao cấp, nghỉ dưỡng từ 4 sao,...

Hiểu rõ các văn bản pháp lí, tiêu chuẩn, quy chuẩn liên quan đến nội dung công việc mình quản lý.

Có khả năng sử dụng các phần mềm: Sketchup, 3ds Max, Corona/Vray, photoshopcác phần mềm văn phòng khác.

Tinh thần trách nhiệm và khả năng chịu áp lực cao, bao quát tốt trong các lĩnh vực.

                            Kiến thức ngành

                            Thiết kế / Kiến trúc, Xây dựng', 'Hà Nội', 15000000, 25000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:51:31.722Z', '["Concept","Diễn họa","Thiết kế","Adobe"]', '2026-12-05T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:51:31.722Z', 'Thiết kế / Sáng tạo', '- Được hưởng mức thu nhập cạnh tranh trên thị trường
- Mức lương: 15 - 25 triệu (thỏa thuận, tùy vào năng lực ứng viên, trao đổi khi phỏng vấn)

- Được tham gia BHYT – BHXH – BHTN đầy đủ theo quy định

- Được làm việc trong môi trường chuyên nghiệp, có cơ hội phát triển bản thân

- Được đào tạo, bồi dưỡng về nghiệp vụ trong quá trình làm việc', 'Đại Học trở lên', '3 năm', 'Nhân viên', 1, 'Làm việc tại văn phòng / Onsite'),
('5dc4c792-0371-46e9-9ee7-2e539cc90af3', '4cbb33f0-6d77-4cca-8c62-468aefe193e0', 'Chuyên Viên Kinh Doanh/Tư Vấn Tuyển Sinh - Có Sẵn DATA (Thu Nhập Từ 20 - 50 Triệu/Tháng), Phụ Cấp Ăn Trưa, Hỗ Trợ Máy Tính, Đóng BHXH Ngay Sau Thử Việc', 'Gọi điện tư vấn, giới thiệu và mời học thử khóa học tiếng Anh cho khách hàng tiềm năng từ nguồn data được cung cấp ổn định hàng tháng theo phân bổ.
Khai thác tìm hiểu nhu cầu và chăm sóc khách hàng qua điện thoại, zalo,....
Xây dựng mối quan hệ thân thiết, gắn kết và thuyết phục khách hàng sử dụng sản phẩm.
Hỗ trợ khách hàng trong việc lập tài khoản học, sắp xếp, đăng ký, nhắc lịch học với khách hàng.
Data tới từ nhiều nguồn khác nhau: FB ads, KOC, đặc biệt là nguồn data khách hàng người Việt Nam nhưng sinh sống ở nước ngoài có nhu cầu cho con học Tiếng Anh với tỉ lệ chốt thành công rất cao,...', 'Độ tuổi từ 24 - 30 tuổi (1996 -2003), tốt nghiệp từ Cao đẳng trở lên
Giới tính: Nữ
Ưu tiên ứng viên có kinh nghiệm telesales/tư vấn tuyển sinh
Được hỗ trợ, đào tạo theo quy trình
Nói được giọng phổ thông, không bị khàn, không nói ngọng, không nói lắp, dễ nghe.
Tinh thần thái độ cầu tiến, chăm chỉ, chịu được áp lực.
Có hiểu biết cơ bản về lĩnh vực giáo dục công nghệ và cập nhật các xu hướng, thông tin mới trong ngành là một lợi thế.

                            Kiến thức ngành

                            Giáo dục / Đào tạo', 'Hà Nội', 20000000, 50000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:51:55.106Z', '["Tuyển sinh","Tư vấn","Sales","Data"]', '2026-12-05T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:51:55.106Z', 'Giáo dục / Đào tạo', 'Thu nhập gồm: Lương cứng 8,000,000 -18,500,000đ/tháng + Hoa hồng trên doanh số + Thưởng nóng theo hợp đồng + Thưởng nóng theo doanh số khi vượt KPI +phụ cấp ăn trưa 660.000/tháng.
Thu nhập trung bình: 20,000,000 – 50,000,000đ/ tháng đến không giới hạn với nhân viên xuất sắc
2 tháng thử việc được hưởng 100% Lương cứng + Thưởng KPI và các trợ cấp khác.
Thưởng KPI, thưởng nóng theo tháng
Đánh giá điều chỉnh tăng lương 3 tháng/lần.
Công ty cung cấp thiết bị làm việc.
Làm việc trong môi trường công ty đa quốc gia. Văn phòng rộng rãi, đẹp, tiện nghi.
Các chế độ Lễ, Tết, nghỉ phép, BHXH theo quy định của Luật Lao động
Có nhiều cơ hội thăng tiến, chế độ tăng lương linh hoạt dựa trên khả năng đóng góp và cống hiến của nhân viên trong công việc.
Được cấp Tai nghe, Máy tính
Bảo hiểm xã hội, Du lịch hàng năm, Bảo hiểm sức khỏe, Thưởng tháng 13, Phụ cấp thâm niên, Team building, Thưởng hiệu quả làm việc', 'Cao Đẳng trở lên', '1 năm', 'Nhân viên', 1, 'Làm việc tại văn phòng / Onsite'),
('956beaa5-3d61-4509-869b-ae573158360a', '47b42ae3-102d-48c2-b77a-43e320aafa0e', 'Nhân Viên Kinh Doanh/ Dược Sĩ Tư Vấn Sản Phẩm Chăm Sóc Sức Khỏe - Có Hỗ Trợ Data Nóng Từ MKT, Thu Nhập 15 - 50 Triệu', 'Tiếp nhận khách hàng từ hoạt động Marketing.
Tư vấn, chăm sóc và chốt đơn qua Facebook, Zalo, TikTok (làm việc qua Pancake).
Hỗ trợ, giải đáp thắc mắc khách hàng trong quá trình sử dụng sản phẩm.
Tư vấn hỗ trợ các cặp vợ chồng mang thai tự nhiên.
Phối hợp với team Marketing xây dựng tài liệu hữu ích cho khách hàng.', 'Tốt nghiệp từ Cao đẳng.
Yêu cầu nữ từ 25 tuổi trở lên.
Có ít nhất 2 năm kinh nghiệm với vị trí nhân viên kinh doanh, ưu tiên ứng viên đã có kinh nghiệm tư vấn trong mảng dược phẩm, TPCN, các thực phẩm bổ trợ sức khoẻ.
Khả năng làm được nhiều việc, nhanh nhẹn, giao tiếp tốt trên nền tảng xã hội.
Khả năng làm việc nhóm tốt. Không ngại giao tiếp.
Trực chat khách buổi tối và cuối tuần (thay phiên nhau - theo ca)
Mong muốn kiếm tiền và quyết liệt trong công việc.

                            Kiến thức ngành

                            Y tế / Dược phẩm, Chăm sóc sức khỏe / Làm đẹp

                            Kỹ năng cần có

                            Kỹ Năng Giao Tiếp Và Đàm Phán, Xây Dựng Và Duy Trì Mối Quan Hệ Khách Hàng, Quản Lý Thời Gian Và Công Việc Hiệu Quả, Kỹ Năng Thuyết Phục Và Chốt Sale, Hiểu Biết Về Thị Trường Và Sản Phẩm

                            Kỹ năng nên có

                            Bán Hàng, Giao tiếp tốt', 'Hà Nội', 15000000, 50000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:52:42.861Z', '["Dược sĩ","Tư vấn","Sales","Chăm sóc sức khỏe"]', '2026-12-31T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:52:42.861Z', 'Y tế / Dược phẩm', 'Thu nhập từ 12 - 50 triệu/ tháng tuỳ năng lực chốt đơn.
Lương cứng 12 - 15 triệu (Đánh giá theo năng lực)
Đầy đủ các chế độ theo luật lao động hiện hành: BHXH, BHYT, Nghỉ lễ, Nghỉ phép...
Chế độ Công đoàn:
- Team building, du lịch ít nhất 2 lần/năm.
- Chế độ đi muộn về sớm với nhân viên Nữ trong thời gian chăm con nhỏ sau sinh.
- Chế độ ốm đau, hiếu hỷ với nhân viên và tứ thân phụ mẫu, vợ/chồng, con cái.
- Ăn sáng miễn phí thứ 2 hàng tuần.
- Chế độ Thẻ taxi phục vụ di chuyển cho nhân viên.

Cơ hội đào tạo, phát triển: Tham gia các hội thảo, khoá học... trong và ngoài nước nhằm nâng cao kỹ năng và kiến thức chuyên môn từ các chuyên gia hàng đầu trong nước và quốc tế.
Môi trường làm việc chuẩn quốc tế: Quy trình hoá - Chuyên môn hoá.
Lộ trình thăng tiến Minh bạch - Rõ ràng, Đánh giá dựa trên năng lực và KPI.
Không gian văn phòng làm việc hiện đại, mở rộng, sắp xếp khoa học kết hợp cây xanh tạo môi trường làm việc thoải mái, trẻ trung, khơi nguồn cảm hứng, mang lại năng lượng tích cực.
Được làm việc trong môi trường quốc tế, chuyên nghiệp: Là đối tác của các tập đoàn lớn về Y tế tại Mỹ, Israel, Úc, Đài Loan... cơ hội học hỏi giao tiếp trong môi trường quốc tế.

            Quyền lợi bổ sung

                                Phúc lợi

                                Bảo hiểm xã hội, Bảo hiểm sức khỏe, Team building, Du lịch hàng năm, Thưởng tháng 13, Thưởng hiệu quả làm việc

                                Phụ cấp

                                Cước điện thoại', 'Cao Đẳng trở lên', '2 năm', 'Nhân viên', 2, 'Làm việc tại văn phòng / Onsite'),
('c6e7f21a-d914-4bef-b7b6-d51fc9356834', 'f27c14f4-2ccd-43e8-bc74-b80176646c8b', 'Kế Toán Trưởng - Thu Nhập 15 - 25 Triệu - Phường Cầu Giấy, Hà Nội', '1.  Điều hành và quản lý toàn bộ hoạt động của phòng Kế toán;
2.  Giám sát, kiểm tra và đảm bảo tính chính xác, hợp pháp của hệ thống sổ sách kế toán và báo cáo tài chính.
3.  Kiểm soát quy trình hạch toán kế toán, lập hồ sơ chứng từ, kiểm kê tài sản, lập báo cáo tài chính định kỳ.
4.  Thực hiện và rà soát các tờ khai thuế hàng quý, báo cáo quyết toán thuế năm.
5.  Phân tích, dự báo tài chính và tham mưu chiến lược dòng tiền cho Ban Giám đốc.
6.  Quản lý các giao dịch ngân hàng, lập kế hoạch tài chính, theo dõi và đôn đốc công nợ khách hàng.
7.  Xây dựng, cải tiến các quy trình và biểu mẫu liên quan đến công tác kế toán, tài chính.
8.  Tham mưu cho Ban Giám đốc trong việc hoàn thiện hệ thống quản lý tài chính – kế toán của công ty.
9.  Hỗ trợ các công việc khác theo yêu cầu từ Ban lãnh đạo.', '1.  Tốt nghiệp Đại học chuyên ngành Kế toán, Tài chính, Kiểm toán.
2.  Có ít nhất 03 năm kinh nghiệm ở vị trí tương đương.
3.  Có Chứng chỉ Kế toán trưởng.
4.  Thành thạo phần mềm kế toán và tin học văn phòng (Excel, Word...).
5.  Có khả năng giao tiếp tiếng Anh là một lợi thế.
6.  Tinh thần trách nhiệm cao, trung thực, cẩn trọng và mong muốn gắn bó lâu dài.

                            Kiến thức ngành

                            Kế toán

                            Kỹ năng cần có

                            Phân Tích Báo Cáo Tài Chính, Kiểm Soát Chi Phí, Kiến Thức Kế Toán Toàn Diện, Thành Thạo Phần Mềm Kế Toán, Kinh Nghiệm Quản Lý Đội Ngũ Kế Toán

                            Kỹ năng nên có

                            Đàm phán, Kiến Thức Về Thuế, Lập Báo Cáo Quản Lý', 'Hà Nội', 15000000, 25000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:53:21.549Z', '["Kế toán trưởng","Thuế","Báo cáo tài chính","Quản lý"]', '2026-12-05T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:53:21.549Z', 'Kế toán / Tài chính', '1.  Mức lương: Từ 15-25 triệu/tháng, thỏa thuận theo năng lực và kinh nghiệm.
2.  Được tham gia đầy đủ các chế độ BHXH, BHYT, BHTN theo quy định của Nhà nước.
3.  Xét tăng lương định kỳ hằng năm.
4.  Làm việc trong môi trường chuyên nghiệp, cơ hội thăng tiến rõ ràng.', 'Đại Học trở lên', '3 năm', 'Trưởng/Phó phòng', 1, 'Làm việc tại văn phòng / Onsite'),
('8ea8608e-a080-49f4-84a0-fcd5f28c97a0', '39eaffcf-2d38-4bb5-bee3-edd659274ba3', 'An Toàn Lao Động Công Trình (HSE)', '- Quản lý, giám sát về mặt chuyên môn HSE đối với các đội thi công
- Đào tạo cho cán bộ, công nhân tại công trường về an toàn vệ sinh lao động theo định kỳ hàng tuần; Hướng dẫn các đội thi công tổ chức công tác thi công theo đúng quy định an toàn.
- Hướng dẫn các đội thi công cung cấp các hồ sơ phù hợp với yêu cầu của HSE
- Hướng dẫn các quy định HSE ở công trình.
- Phối hợp với các kỹ sư, CHT đưa ra các biện pháp thực hiện HSE hiệu quả; Đánh giá, cảnh báo và có biện pháp đảm bảo an toàn cho các công tác thi công có rủi ro cao.
- Lập nhật ký công trình và làm báo cáo về HSE đột xuất hoặc định kỳ.
- Đưa ra các biện pháp xử lý khi công nhân vi phạm quy định về HSE.
- Cùng với CHT làm việc với chủ đầu tư, quản lý dự án, giám sát CĐT giải quyết các vấn đề phát sinh ở công trình, về mặt HSE.', '- Bằng cấp chuyên môn: Đại học hoặc cao đẳng ngành bảo hộ lao động hoặc chuyên ngành xây dựng.
- Chứng chỉ: Huấn luyện ATVSLĐ nhóm 2 còn hiệu lực.
- Kinh nghiệm: Có từ 02 năm kinh nghiệm trở lên làm việc tại vị trí cán bộ giám sát an toàn lao động tại các công trình thi công nhà công nghiệp, kho logistics.
- Am hiểu các quy định của Pháp luật về HSE trong lĩnh vực thi công xây dựng.
- Năng động, nhiệt tình, gắn bó với công ty.
- Sử dụng thành thạo tin học văn phòng.

                            Kiến thức ngành

                            Xây dựng, Điện / Điện tử / Điện lạnh, Cơ khí / Tự động hóa

                            Kỹ năng cần có

                            Đánh giá rủi ro, Kiểm Tra An Toàn, Xây Dựng Quy Trình An Toàn, Huấn Luyện An Toàn, Điều Tra Sự Cố, Phân Tích An Toàn Công Việc (jsa)

                            Kỹ năng nên có

                            Làm việc nhóm, Giải quyết vấn đề, Am Hiểu Luật Pháp Về An Toàn Lao Động', 'Thái Nguyên và 3 nơi khác', 18000000, 30000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:54:01.182Z', '["HSE","An toàn lao động","ISO","Xây dựng"]', '2026-12-05T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:54:01.182Z', 'Xây dựng / Kiến trúc', '- Mức lương: 18-30 triệu/ Thỏa thuận theo năng lực, mức độ phù hợp với vị trí
- Trả lương hàng tháng.
- Môi trường làm việc hiện đại, chuyên nghiệp, có cơ hội thăng tiến và ổn định lâu dài.
- Thưởng các ngày lễ lớn trong năm; các chế độ phúc lợi khác: ốm đau, thai sản, hiếu hỉ, sinh nhật…
- Đóng bảo hiểm khi ký HĐLĐ chính thức…', 'Cao Đẳng trở lên', '2 năm', 'Nhân viên', 4, 'Làm việc tại văn phòng / Onsite'),
('cc87501a-42f5-4870-a19f-6e20e4362b95', '13224e5b-f16d-49f6-ab29-501352ef5e54', 'Nhân Viên Kinh Doanh Nội Thất Văn Phòng - Thu Nhập Hấp Dẫn, Phúc Lợi Tốt - Đi Làm Ngay - Tại HCM, HN', '1. Tư vấn & bán hàng
Chủ động đón tiếp, tư vấn và giới thiệu sản phẩm phù hợp với nhu cầu, sở thích và ngân sách của khách hàng.
Cập nhật thông tin sản phẩm, mẫu mới và chương trình bán hàng để tư vấn chính xác cho khách.
Tiếp nhận và xử lý đơn hàng: báo giá, lập đơn hàng, xác nhận thông tin và theo dõi đến khi hoàn tất.
Phối hợp với các bộ phận liên quan để đảm bảo sản phẩm được chuẩn bị, xuất kho và giao đến khách hàng đúng kế hoạch.

2. Chăm sóc & phát triển khách hàng
Duy trì mối quan hệ với khách hàng hiện tại, chủ động chăm sóc và cập nhật sản phẩm, chương trình phù hợp.
Tìm kiếm và phát triển khách hàng mới, khai thác các cơ hội bán hàng tiềm năng.
Tiếp nhận, hỗ trợ và xử lý các nhu cầu của khách hàng trong quá trình mua hàng và sau bán hàng.
Chủ động xây dựng mối quan hệ lâu dài, tạo trải nghiệm tốt để tăng khả năng khách hàng quay lại và giới thiệu khách hàng mới.

3. Theo dõi doanh số & công nợ
Theo dõi tình hình bán hàng, đơn hàng và doanh số của khách hàng phụ trách.
Theo dõi công nợ, phối hợp với Kế toán trong việc đối chiếu và thu hồi công nợ theo quy định.
Cập nhật tình trạng đơn hàng và kịp thời phối hợp xử lý các vấn đề phát sinh.

4. Nắm bắt thị trường & phát triển kinh doanh
Chủ động cập nhật thông tin về nhu cầu khách hàng, xu hướng thị trường và hoạt động của đối thủ cạnh tranh.
Đề xuất ý tưởng về sản phẩm, chương trình bán hàng và các phương án phát triển doanh số.
Tham gia đóng góp ý kiến xây dựng, cải tiến chính sách và quy trình bán hàng.

5. Quản lý hình ảnh & trải nghiệm tại cửa hàng
Sắp xếp, trưng bày sản phẩm khoa học, đẹp mắt và phù hợp với định hướng của Công ty.
Chủ động cập nhật, thay đổi khu vực trưng bày để giới thiệu sản phẩm mới và tạo sự thu hút đối với khách hàng.
Triển khai hình ảnh, thông tin các chương trình khuyến mãi và hoạt động bán hàng tại cửa hàng.
Góp phần duy trì không gian bán hàng chuyên nghiệp, sạch đẹp và tạo trải nghiệm tốt cho khách hàng.

6. Báo cáo & phối hợp công việc
Báo cáo tình hình bán hàng, khách hàng, doanh số và thông tin thị trường cho cấp quản lý.
Tham gia các chương trình đào tạo về sản phẩm, kỹ năng bán hàng và nghiệp vụ chuyên môn.
Thực hiện các công việc khác theo phân công của cấp quản lý nhằm hỗ trợ hoạt động kinh doanh và mục tiêu chung của Công ty.', 'Học vấn
Tốt nghiệp Cao Đẳng, Đại học ngành kinh tế, quản trị kinh doanh, thương mại hoặc marketing trở lên

Kinh nghiệm
Ưu tiên 01 năm kinh nghiệm, đặc biệt trong lĩnh vực nội thất.
Lập kế hoạch: để quản lý, tấn công & chăm sóc khách hàng
Kỹ năng giao tiếp: hiểu biết về ngôn ngữ hình thể, đọc tâm lý khách hàng,
Kỹ năng bán hàng: nắm bắt tâm lý, nhu cầu, đặc điểm khách hàng, tư vấn đầy đủ, chăm sóc chu đáo với khách hàng, chốt đơn hàng.
Kỹ năng văn phòng: soạn thảo văn bản, sắp xếp tổ chức dữ liệu công việc.
Kỹ năng vi tính: thành thạo Word, Excel, Powerpoint
Kỹ năng làm việc độc lập: chủ động trong công việc, chịu áp lực cao, bình tĩnh xử lý vấn đề, chủ động đề xuất trong công việc.
Kỹ năng làm việc nhóm: phối hợp tương tác cùng các thành viên trong nhóm, triển khai các dự án ngắn hạn nhằm thực hiện các chiến dịch kinh doanh.
Trung thực & chính trực.

Độ tuổi: Dưới 30 tuổi
Khác
Ngoại hình ưa nhìn, phong cách hiện đại, khéo léo trong giao tiếp, thích giao lưu qua các hoạt động xã hội.
Sức khỏe tốt, chịu được áp lực cao, thường xuyên đi công tác.

                            Kiến thức ngành

                            Bán lẻ - Hàng tiêu dùng - FMCG', 'Hồ Chí Minh, Hà Nội', 15000000, NULL, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:55:04.599Z', '["Sales","Nội thất","B2B","CSKH"]', '2026-12-05T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:55:04.599Z', 'Kinh doanh / Bán hàng', 'Thu nhập
Lương cố định + hoa hồng theo doanh thu bán hàng
Chế độ thu nhập tương xứng với vị trí công việc, năng lực và kết quả thực hiện công việc
Chế độ lương tháng 13 + thưởng theo kết quả kinh doanh

Phúc lợi
Chế độ khám sức khỏe định kỳ hàng năm + bảo hiểm xã hội.
Chế độ nghỉ mát hàng năm cùng cán bộ nhân viên toàn Công ty.
Chế độ hiếu hỉ, sinh nhật...

Cơ hội phát triển: Được hướng dẫn đào tạo về nghiệp vụ, kỹ năng và cơ hội thăng tiến trong nghề nghiệp.', 'Cao Đẳng trở lên', '1 năm', 'Nhân viên', 3, 'Làm việc tại văn phòng / Onsite'),
('314bb6ad-a01f-421e-b22e-02a5d4b08083', '30a3fdce-6b17-4680-90ce-2cfdbc5372b4', 'Chuyên Viên Kiểm Soát Chi Phí', 'Lập suất đầu tư, đơn giá thi công tham chiếu từ các dự án tương tự phục vụ công tác dự toán và kiểm soát chi phí.
Xây dựng ngân sách dự án, theo dõi và kiểm soát tình hình thực hiện ngân sách trong suốt vòng đời dự án.
Tổng hợp, phân tích chi phí, sản lượng, dự chi định kỳ; đánh giá chênh lệch giữa thực tế và kế hoạch ngân sách.
Phối hợp với các phòng ban liên quan thực hiện phân bổ chi phí (costing), đảm bảo số liệu chính xác và kịp thời.
Tiếp nhận BOQ, thực hiện áp giá, lập giá dự thầu, thương thảo và hoàn thiện hợp đồng với Chủ đầu tư.
Thực hiện tìm kiếm, đánh giá, thương thảo đơn giá và điều khoản hợp đồng với nhà thầu phụ.
Lập, theo dõi và quản lý các hợp đồng với Chủ đầu tư, nhà thầu phụ và nhà cung cấp.
Theo dõi, cập nhật và quản lý hệ thống đơn giá định mức, đơn giá nhân công, thầu phụ phục vụ công tác kiểm soát chi phí.
Kiểm soát hồ sơ thanh toán, quyết toán, hồ sơ khối lượng và các phát sinh hợp đồng.
Kiểm tra tính tuân thủ về thuế, chứng từ, hồ sơ thanh quyết toán theo quy định của pháp luật và Công ty.
Thực hiện các báo cáo phân tích chi phí, hiệu quả dự án và các công việc khác theo yêu cầu của cấp quản lý.', 'Tốt nghiệp Đại học/Cao đẳng các ngành: Kinh tế xây dựng, Xây dựng, Quản lý xây dựng hoặc các ngành liên quan.
Có kinh nghiệm kiểm soát chi phí, hợp đồng, dự toán hoặc đấu thầu trong lĩnh vực xây dựng.
Am hiểu BOQ, dự toán, quản lý hợp đồng và thanh quyết toán.
Thành thạo Excel và các phần mềm chuyên ngành là một lợi thế.
Kỹ năng phân tích số liệu, đàm phán và quản lý công việc tốt.

                            Kỹ năng cần có

                            Kiểm Soát Chi Phí, Lập và quản lý ngân sách', 'Hưng Yên', 30000000, 45000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:56:17.977Z', '["Kiểm soát chi phí","Dự toán","Excel","Xây dựng"]', '2026-12-05T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:56:17.977Z', 'Xây dựng / Kiến trúc', 'Thu nhập cạnh tranh, tương xứng với năng lực và kinh nghiệm.
Thưởng tháng 13, thưởng hiệu quả công việc và các chế độ thưởng khác theo quy định.
Tham gia đầy đủ BHXH, BHYT, BHTN theo quy định của Nhà nước.
Hưởng chương trình Bảo hiểm sức khỏe dành cho CBNV.
Chính sách phúc lợi toàn diện: khám sức khỏe định kỳ, nghỉ mát, teambuilding, quà tặng các dịp lễ, Tết.
Hưởng các chương trình ưu đãi dành cho CBNV khi sử dụng sản phẩm, dịch vụ trong hệ sinh thái Vingroup (Vinmec, Vinpearl, Vinschool, VinFast...)
Môi trường làm việc chuyên nghiệp, năng động và cơ hội phát triển nghề nghiệp rõ ràng.
Được tham gia các chương trình đào tạo nâng cao chuyên môn và kỹ năng quản lý.', 'Cao Đẳng trở lên', '2 năm', 'Nhân viên', 1, 'Làm việc tại văn phòng / Onsite'),
('d182c59c-9197-427b-bc15-b8e0554ce75d', '1e457cc6-6bd1-424a-a67f-337b0aaf5015', 'Kế Toán Tổng Hợp', '1.  Khóa sổ kế toán hàng tháng và cuối năm
- Kiểm tra, đối chiếu Nhật ký chung và các nghiệp vụ kế toán nhằm đảm bảo tính chính xác và đầy đủ.
- Đối chiếu số dư các khoản phải thu (AR) và các khoản phải trả (AP) giữa Sổ cái (GL) và các sổ chi tiết.
- Theo dõi, đối chiếu Sổ tài sản cố định và đảm bảo việc ghi nhận chi phí khấu hao chính xác.
- Kiểm tra và hạch toán các khoản trích trước, chi phí trả trước và các khoản phân bổ/hoãn lại theo quy định.
- Thực hiện đối chiếu các giao dịch và công nợ nội bộ giữa các công ty có liên quan, đồng thời xử lý các chênh lệch phát sinh.
2. Báo cáo tài chính, dự báo và các báo cáo định kỳ
- Hỗ trợ lập và kiểm tra Bảng cân đối kế toán (BS) và Báo cáo kết quả hoạt động kinh doanh (P&L).
- Hỗ trợ lập dự báo kết quả hoạt động kinh doanh và dòng tiền.
- Phân tích số liệu kế toán và phát hiện các biến động hoặc chênh lệch bất thường.
3. Tuân thủ thuế
- Thực hiện các công việc kế toán và tuân thủ thuế theo quy định pháp luật Việt Nam.
- Lập và kiểm tra tờ khai thuế GTGT (VAT) và thuế nhà thầu nước ngoài (FCT) theo tháng/quý.
- Thực hiện hồ sơ và thủ tục hoàn thuế GTGT.
- Đảm bảo hồ sơ khai thuế, chứng từ và sổ sách kế toán chính xác, đầy đủ và đúng thời hạn.
4. Công nợ phải thu và phải trả
- Kiểm tra, đối chiếu và quản lý công nợ phải thu (AR) và công nợ phải trả (AP).
- Theo dõi các khoản công nợ còn tồn đọng và phối hợp với các bộ phận liên quan để xử lý chênh lệch và công nợ quá hạn.
5 . Hàng tồn kho
- Thực hiện và kiểm soát công tác tính giá thành sản phẩm, bao gồm thành phẩm và sản phẩm dở dang (WIP).
- Theo dõi tình hình nhập kho, xuất kho và trạng thái hàng tồn kho.
- Thực hiện và kiểm soát việc phân bổ chi phí sản xuất chung theo phương pháp tính giá thành của Công ty và các quy định áp dụng.
6. Các công việc khác theo sự phân công của Ban Giám đốc', '- Tốt nghiệp Đại học chuyên ngành Kế toán, Kiểm toán, Tài chính hoặc các chuyên ngành liên quan.
- Có Chứng chỉ Kế toán trưởng và có chứng chỉ nghiệp vụ thuế là một lợi thế.
- Tối thiểu 3 năm kinh nghiệm ở vị trí Kế toán Tổng hợp, trong đó có 2 năm kinh nghiệm nghiệp vụ Thuế.
- Ưu tiên ứng viên có kinh nghiệm trong lĩnh FMCG, bán lẻ, bán sỉ,...
- Có khả năng giao tiếp bằng tiếng Anh là một lợi thế.
- Cẩn thận, tỉ mỉ, chính xác, đảm bảo tiến độ và chú trọng đến tính chính xác của thông tin kế toán.
- Có khả năng học hỏi nhanh và giải quyết vấn đề tốt.

                            Kiến thức ngành

                            Bán lẻ - Hàng tiêu dùng - FMCG, Kế toán, Thuế

                            Kỹ năng cần có

                            Kế Toán Tổng Hợp, Quản Lý Công Nợ, Lập Báo Cáo Thuế, Sử Dụng Phần Mềm Kế Toán, Kê Khai Thuế, Kiểm Tra Đối Chiếu Số Liệu

                            Kỹ năng nên có

                            kế toán quản trị, Tiếng Anh Chuyên Ngành Kế Toán, Hiểu Biết Luật Doanh Nghiệp Và Luật Thuế', 'Hồ Chí Minh', 30000000, 40000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:57:09.772Z', '["Kế toán tổng hợp","Thuế","Báo cáo tài chính","Excel"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:57:09.772Z', 'Kế toán / Tài chính', '- Bảo hiểm xã hội, bảo hiểm sức khỏe Bảo Việt
- Lương tháng 13
- Teambuilding du lịch hàng năm
- Thưởng Lê, Tết, Sinh nhật, quà Kết hôn, nhân viên Xuất sắc, con em có thành tích học tập xuất sắc, chế độ nằm viện, thai sản, 20.10, 08.03,...

            Quyền lợi bổ sung

                                Phúc lợi

                                Bảo hiểm xã hội, Bảo hiểm sức khỏe, Team building, Thưởng tháng 13, Thưởng hiệu quả làm việc', 'Đại Học trở lên', '3 năm', 'Nhân viên', 1, 'Làm việc tại văn phòng / Onsite'),
('299fe4f9-9827-442b-8e7f-d00fcb845002', '515376be-e065-4ee8-b791-61013b0bbcfa', 'Hotel Sales & Revenue Manager', 'Responsible for driving hotel sales, revenue growth, distribution channel development, and social media-driven customer acquisition. The role focuses on maximizing occupancy, room rates, RevPAR, and overall business revenue through effective sales strategies, pricing, OTA management, and digital marketing initiatives.
Key Responsibilities
A. Sales & Revenue Management
Develop and execute sales strategies to achieve revenue and occupancy targets across hotels.
Manage OTA platforms, direct sales channels, corporate accounts, group bookings, and business partnerships.
Develop pricing strategies, promotional packages, and distribution plans to optimize revenue.
Monitor sales performance, booking trends, ADR, and RevPAR.
B. Social Media & Customer Acquisition
Manage social media channels, including TikTok, Facebook, Instagram, Douyin, WeChat Channels, and Xiaohongshu.
Coordinate with the influencer marketing team on KOL campaigns, hotel reviews, and promotional activities.
Convert social media inquiries and potential customer leads into actual bookings through effective coordination with sales and customer service teams.
Track content performance, booking conversion, and customer acquisition costs.
C. Reporting & Team Coordination
Prepare regular sales and revenue performance reports and propose improvement plans.
Coordinate with hotel operations, front desk, finance, and marketing teams to ensure effective execution of sales activities.
Support new hotel launches, including pricing, OTA setup, and initial sales strategies.', 'Requirements
Minimum 5 years of experience in hotel sales, OTA operations, or revenue management.
Experience in hotel chains, multi-property operations, boutique hotels, or serviced apartments is preferred.
Proven ability to develop corporate accounts, sales channels, and business partnerships.
Hands-on experience in social media operations, content planning, and digital customer acquisition.
Strong analytical, commercial, communication, and coordination skills.
Ability to translate marketing activities into measurable bookings and revenue.
Key Performance Indicators (KPIs)
Business Performance: Sales target achievement, occupancy rate, ADR, RevPAR, and profitability.
Channel Efficiency: OTA and direct booking revenue, conversion rate, customer acquisition cost, and repeat bookings.
Management & Execution: Revenue forecast accuracy, reporting quality, and execution of key business initiatives.

                            Kiến thức ngành

                            Nhà hàng / Khách sạn

                            Kỹ năng cần có

                            Analytical Skills, commercial skills, Sales & Revenue Management, OTA operations, Social media operations

                            Kỹ năng nên có

                            Boutique Hotels, Serviced Apartments, Hotel chains, Multi-property operations', 'Hồ Chí Minh', 50000000, 90000000, 'FULL_TIME', 'ACTIVE', '2026-11-07T06:58:02.714Z', '["Hotel Sales","Revenue Management","OTA","Tiếng Anh"]', '2026-12-06T16:59:59.000Z', FALSE, 'VND', '2026-11-07T06:58:02.714Z', 'Du lịch / Nhà hàng / Khách sạn', 'Salary & Benefits
Basic Salary: 50M VND + KPI 40M VND
Benefits:
Competitive salary package and attractive employee benefits.
Flexible working schedule.
Work with a young, dynamic team under a modern management model.
Opportunity to work in a multinational company with exposure to a diverse cultural and multilingual environment.
Public holidays and leave entitlements in accordance with Vietnamese Labor Law.', 'Đại Học trở lên', '5 năm', 'Quản lý / Giám sát', 1, 'Làm việc tại văn phòng / Onsite')
ON CONFLICT DO NOTHING;

-- Table: public.seeker_profiles (5 rows)
INSERT INTO public.seeker_profiles ("id", "user_id", "full_name", "phone", "title", "bio", "resume_url", "skills", "created_at", "updated_at") VALUES
('40567873-2d5a-4bab-9dfe-f198aad40262', '5cec9d1a-51bc-45fd-8cf8-ae69481710a2', 'Nguyen Van Test Senior', '0987654321', 'Senior Java Developer', '5 years of experience in Spring Boot & React', 'https://iruomuoqayiqtwygswzx.supabase.co/storage/v1/object/public/resumes/cv.pdf', '["Java","Spring Boot","PostgreSQL","Docker"]', '2026-11-02T09:51:46.195Z', '2026-11-02T09:51:46.195Z'),
('26f82152-3779-4641-8a0f-da27037fd5c6', '2b1e4e71-6975-4b4e-98ea-a61d9fd1e1c2', 'Phước Nguyễn', '0328354320', 'Backend Developer', '', 'https://iruomuoqayiqtwygswzx.supabase.co/storage/v1/object/public/findwork-uploads/resumes/cf40f477-b118-48bb-b1ea-7ec96a346097.pdf', '["Java Spring Boot"]', '2026-11-04T09:07:07.140Z', '2026-11-04T09:07:07.140Z'),
('4d78316d-eb2b-48ce-8b0b-b0e57f5b034f', '7f818179-768b-419c-8cd4-3e8fffca014d', 'Nguyen Van A', '0912345678', 'Senior Java Developer', '5 năm kinh nghiệm làm việc với Spring Boot và PostgreSQL.', 'https://iruomuoqayiqtwygswzx.supabase.co/storage/v1/object/public/findwork-uploads/resumes/032c7db3-f786-430a-a3b1-16196bfe39a1.pdf', '["Java","Spring Boot","PostgreSQL","Docker"]', '2026-11-02T12:39:21.248Z', '2026-11-06T03:34:12.317Z'),
('15b978b7-030c-4320-b2d9-64461276e590', 'a60f5da1-2b45-4fb5-88c6-dd9c5d3923c8', 'Test Ung Vien', '0901234567', NULL, NULL, NULL, '[]', '2026-11-06T04:00:14.768Z', '2026-11-06T04:00:14.768Z'),
('189cb67b-38f4-413d-81e8-f2c3741ff2be', '5af882d5-8b64-47bf-a942-18822da9e823', 'Kiem Tra CreatedAt', '0901112222', NULL, NULL, 'https://iruomuoqayiqtwygswzx.supabase.co/storage/v1/object/public/findwork-uploads/resumes/e905e5fd-a45d-4795-997e-dd194ed60b4e.pdf', '[]', '2026-11-07T03:15:57.119Z', '2026-11-07T15:43:27.845Z')
ON CONFLICT DO NOTHING;

-- Table: public.users (39 rows)
INSERT INTO public.users ("id", "email", "password_hash", "role", "created_at", "avatar_url", "full_name", "phone", "status", "updated_at") VALUES
('5cec9d1a-51bc-45fd-8cf8-ae69481710a2', 'candidate_final@example.com', '$2a$10$Ml5KUReWRj74lkDEe4yMCes3DYdZB0Hf98V.bvaAzv4uqoe8j3O4S', 'ROLE_ADMIN', '2026-10-27T03:57:17.455Z', NULL, 'Nguyen Van Test', '0987654321', 'ACTIVE', '2026-10-27T03:57:17.455Z'),
('c554028d-43be-4abf-8805-88a642a098cb', 'recruiter@example.com', '$2a$10$sdtiaGls8nb5MUi5vOswH.nzwR34CuIY14B43kN.n8je/t45BQ55i', 'ROLE_RECRUITER', '2026-11-02T19:41:12.958Z', NULL, 'Nguyễn Phước', '0328354320', 'ACTIVE', '2026-11-02T19:41:12.958Z'),
('69a1e975-2848-4395-bc54-091b42e4fb62', 'hr.2352008@findwork.vn', '$2a$10$Uv13jsMJmJuRJ8jxP4BrjulirgPrRs9qZ0c.wAMLDFqm1sgwZM9QC', 'ROLE_RECRUITER', '2026-11-07T06:46:37.780Z', NULL, 'HR CÔNG TY TNHH CÔNG NGHỆ PHẦN MỀM NASANI', '092352008', 'ACTIVE', '2026-11-07T06:46:37.780Z'),
('6cb0d9cc-1bca-4429-8583-101ac7d54586', 'hr_manager@fpt.com', '$2a$10$6/xOBR7zlTEPdKi8ZdR19.PGQp1HVlJVAzKJsaGQyvsWrL8JVrl/K', 'ROLE_RECRUITER', '2026-11-02T09:31:36.530Z', 'https://iruomuoqayiqtwygswzx.supabase.co/storage/v1/object/public/findwork-uploads/avatars/fac8e13e-8af6-4249-8a80-1b30d55bca83.png', 'Nguyen Van B', '0912345678', 'ACTIVE', '2026-11-09T07:03:25.889Z'),
('cb9be94c-e159-421c-a24c-1e46c05db44c', 'hr.2352093@findwork.vn', '$2a$10$ShXO14qS5cbUENibYjfDMOSvojhOCizdRT9.6BCdI..jS90rw1.1y', 'ROLE_RECRUITER', '2026-11-07T06:47:40.435Z', NULL, 'HR CÔNG TY CỔ PHẦN Ô TÔ TRƯỜNG CHINH', '092352093', 'ACTIVE', '2026-11-07T06:47:40.435Z'),
('2b1e4e71-6975-4b4e-98ea-a61d9fd1e1c2', 'thanhphuochaya@gmail.com', '$2a$10$EachTcvio6vtINzhEJ0STuZ774eEF/6ErctAL2g6zwTL/GtEnJL32', 'ROLE_CANDIDATE', '2026-11-02T19:40:21.985Z', NULL, 'Phước Nguyễn', '0328354320', 'ACTIVE', '2026-11-06T03:39:16.241Z'),
('e47d3b76-ac73-4201-a0f6-4cbb85feb329', 'hr.2350549@findwork.vn', '$2a$10$VhG//uuVSD..p09HypG/i.L2YMnqollDNrZeYUpl/4qSZNKTlRwGO', 'ROLE_RECRUITER', '2026-11-07T06:47:41.769Z', NULL, 'HR CÔNG TY TNHH TIẾNG ANH CÔ MAI PHƯƠNG', '092350549', 'ACTIVE', '2026-11-07T06:47:41.769Z'),
('a60f5da1-2b45-4fb5-88c6-dd9c5d3923c8', 'test_candidate_1106@example.com', '$2a$10$HwB5W2fYpMQ1MYL9tUVQzOCdE3dS6TjEX6MSy4lXyeFSVY9fncBuC', 'ROLE_CANDIDATE', '2026-11-06T04:00:13.824Z', NULL, 'Test Ung Vien', '0901234567', 'ACTIVE', '2026-11-06T04:09:09.982Z'),
('fbcc942f-0398-40e1-84cf-4fbf2f4b876b', 'hr.2352474@findwork.vn', '$2a$10$q2QFrAOXVj/hgsnZc.AMyurXyFTskguFLqRCkKWoIjva4zf7Dk2au', 'ROLE_RECRUITER', '2026-11-07T06:37:52.451Z', NULL, 'HR Công Ty Cổ Phần Tập Đoàn Công Nghiệp Việt', '092352474', 'ACTIVE', '2026-11-07T06:37:52.451Z'),
('4cbbc293-4c1d-4884-a026-30a59211124c', 'hr.2352483@findwork.vn', '$2a$10$JHKiM0YgQFzl9UHAWyFfWO8K7Jz8UUQhzte6UhOtxIZdg1eGJxy5e', 'ROLE_RECRUITER', '2026-11-07T06:38:45.366Z', NULL, 'HR Công ty Cổ phần Tập đoàn OSB', '092352483', 'ACTIVE', '2026-11-07T06:38:45.366Z'),
('2980d0b4-b5c5-4d43-9005-eb341de9dc1d', 'hr.2352323@findwork.vn', '$2a$10$ZGN0TwVIPb4SatXtPcyyfe8/E2kjDKlZQys3qd3HC23sSSm7IAPkq', 'ROLE_RECRUITER', '2026-11-07T06:38:47.544Z', NULL, 'HR Công ty TNHH TM&ĐT LA.MA.SON', '092352323', 'ACTIVE', '2026-11-07T06:38:47.544Z'),
('fe434cd8-e233-4da2-885a-7f7f81a74c52', 'hr.2352186@findwork.vn', '$2a$10$ZY7nPrzMtMnTMHrfVyk2hO3RfX9ENYzO7utaEsudVP7RTiYbBEDtu', 'ROLE_RECRUITER', '2026-11-07T06:38:49.210Z', NULL, 'HR CÔNG TY TNHH FOXSCORE', '092352186', 'ACTIVE', '2026-11-07T06:38:49.210Z'),
('f578811a-4e6e-40d4-ac3c-9a4797519650', 'hr.2351332@findwork.vn', '$2a$10$Oryf4.Oxhzbfo/R7TbC3jegWHkDSPS8LWSRiSm8Y050JV8RjI0Pou', 'ROLE_RECRUITER', '2026-11-07T06:38:50.847Z', NULL, 'HR CÔNG TY TRÁCH NHIỆM HỮU HẠN R.P', '092351332', 'ACTIVE', '2026-11-07T06:38:50.847Z'),
('157321c3-816d-44ba-b923-feb328d90e14', 'hr.1288609@findwork.vn', '$2a$10$gmnxXafAeMdllbV5XCFfD.JRfCZzVeEkrIyENQ7Appdxv6EaqYGi.', 'ROLE_RECRUITER', '2026-11-07T06:39:55.284Z', NULL, 'HR CÔNG TY CỔ PHẦN KIẾN TRÚC VÀ NỘI THẤT ĐỒNG GIAO', '091288609', 'ACTIVE', '2026-11-07T06:39:55.284Z'),
('727f8443-7a92-4bf4-b1ed-c636528f1f03', 'hr.2226414@findwork.vn', '$2a$10$gH6JNLjL3iyiAlqyIlN1t.PzZGe.0QLCDYOYCeLryfvPY/sNpU75a', 'ROLE_RECRUITER', '2026-11-07T06:39:57.344Z', NULL, 'HR Công Ty TNHH Bảo Hiểm Nhân Thọ AIA (Việt Nam)', '092226414', 'ACTIVE', '2026-11-07T06:39:57.344Z'),
('fed1136b-e06b-4197-ad5f-fd046193abda', 'hr.2349731@findwork.vn', '$2a$10$0EvV5eoZS.BINmjXYeq3WOVQq31XjTjOx6Qo6pmslb56bAshvU7cu', 'ROLE_RECRUITER', '2026-11-07T06:39:58.957Z', NULL, 'HR CÔNG TY TNHH TƯ VẤN DU HỌC SHARING TAIWAN', '092349731', 'ACTIVE', '2026-11-07T06:39:58.957Z'),
('f88c5ac6-67d8-4c57-a63f-2767fdcc5d06', 'hr.2350748@findwork.vn', '$2a$10$OrJa6QnhSo7kwtMrOyAf3OjRWzc4cshlPWMzm.yRcUCo1247s0Qd6', 'ROLE_RECRUITER', '2026-11-07T06:40:00.538Z', NULL, 'HR Công Ty TNHH Đầu Tư Xây Dựng Hưng Nghiệp Phú', '092350748', 'ACTIVE', '2026-11-07T06:40:00.538Z'),
('3d69dbd7-cc6a-428f-bc09-3a6dda8f5999', 'hr.2351300@findwork.vn', '$2a$10$qdm82ZrPCvWzr7uDtTo15egfRdV50/YTq.JKll6dzv6jAMs47VXte', 'ROLE_RECRUITER', '2026-11-07T06:40:24.139Z', NULL, 'HR CÔNG TY CỔ PHẦN BẤT ĐỘNG SẢN BCONS PS', '092351300', 'ACTIVE', '2026-11-07T06:40:24.139Z'),
('acd76f37-3d08-4fe0-9735-9879c114eee3', 'hr.2351303@findwork.vn', '$2a$10$y4BN/kW7W9iYxcdA.smIEO7m62XWNja/hY2LlFd1aWOQRsY1MZ/mG', 'ROLE_RECRUITER', '2026-11-07T06:40:25.878Z', NULL, 'HR Công ty Cổ phần Đầu tư Xây dựng NHS', '092351303', 'ACTIVE', '2026-11-07T06:40:25.878Z'),
('2251edc7-d500-4586-90ed-1e1f40fe6e6b', 'hr.2351305@findwork.vn', '$2a$10$SjAQxhEOvv6uSviOG2P2J.vCzUvrFVXBB/74TdpOP6g2OclZ9Gwsy', 'ROLE_RECRUITER', '2026-11-07T06:40:27.170Z', NULL, 'HR CÔNG TY CỔ PHẦN BPO MẮT BÃO', '092351305', 'ACTIVE', '2026-11-07T06:40:27.170Z'),
('fa593491-d68f-4a4c-8a14-4ae78cd42be7', 'hr.2351352@findwork.vn', '$2a$10$fZf/VmG4jdC5Sdc9b0dMQOq40kdesgU40l/dIVUFh83YNjUXF9yWS', 'ROLE_RECRUITER', '2026-11-07T06:40:28.434Z', NULL, 'HR Công Ty TNHH Công Nghệ Index', '092351352', 'ACTIVE', '2026-11-07T06:40:28.434Z'),
('c63fb05e-88fa-4ae5-827d-033f40db0d5f', 'hr.2351461@findwork.vn', '$2a$10$ra54HlKTZwfhMyZZAPU2H.K6oZlMRYQzbDApPeh0Uy0sNZ6T.U9g.', 'ROLE_RECRUITER', '2026-11-07T06:40:50.847Z', NULL, 'HR CÔNG TY TNHH DỊCH VỤ LỮ HÀNH QUỐC TẾ YING YING', '092351461', 'ACTIVE', '2026-11-07T06:40:50.847Z'),
('2f9fa782-c036-40b7-955a-bcb755b4ebb5', 'hr.2351464@findwork.vn', '$2a$10$/XTnky1A2M7jXTi.DH9xruaqYo5de8lHs.DmIBxtK.3E7mWYS74fa', 'ROLE_RECRUITER', '2026-11-07T06:40:51.886Z', NULL, 'HR CÔNG TY TNHH TM DV DU LỊCH SÀI GÒN LUXURY', '092351464', 'ACTIVE', '2026-11-07T06:40:51.886Z'),
('68c01330-8b8f-4cdb-99f0-8f87e69e0830', 'hr.2351790@findwork.vn', '$2a$10$4SsY7s3on9NUpqIFXwhvIOpKWTwKkUUq4thB6TwLp4NdYxCQCecCy', 'ROLE_RECRUITER', '2026-11-07T06:40:53.237Z', NULL, 'HR CÔNG TY TNHH THƯƠNG MẠI XÂY DỰNG S-LINK', '092351790', 'ACTIVE', '2026-11-07T06:40:53.237Z'),
('5a7ee3f3-4a24-4d7b-ba41-649afb332f93', 'hr.2351866@findwork.vn', '$2a$10$.8.MeLhIe0n1khIFU72RnuuDbRanlyPgdTdJnfFdY/PVvgyMzt90y', 'ROLE_RECRUITER', '2026-11-07T06:40:54.584Z', NULL, 'HR CÔNG TY TNHH HUY PHONG MIỀN NAM', '092351866', 'ACTIVE', '2026-11-07T06:40:54.584Z'),
('b2dd9518-821b-49b2-9cae-e43ae58fd0f5', 'hr.2351900@findwork.vn', '$2a$10$dIoTAXQtZVR8IUAX/9Eag.p9D3MVGIefns3BXhB8lrPy2uD.10aXq', 'ROLE_RECRUITER', '2026-11-07T06:45:27.109Z', NULL, 'HR CÔNG TY CỔ PHẦN EUROWINDOW', '092351900', 'ACTIVE', '2026-11-07T06:45:27.109Z'),
('098879c9-fc52-4901-be41-d40635b7f359', 'hr.2351939@findwork.vn', '$2a$10$c0UCy2PoJ2P4affGq8wpG.nmCwDVhIJ5aMKHTcAHRk.TvTkG3i1bC', 'ROLE_RECRUITER', '2026-11-07T06:46:36.398Z', NULL, 'HR CÔNG TY TNHH MICHAEL PAGE INTERNATIONAL (VIỆT NAM)', '092351939', 'ACTIVE', '2026-11-07T06:46:36.398Z'),
('ddbf7515-b3f8-49a5-943c-55c8242ef3ac', 'hr.2350422@findwork.vn', '$2a$10$nqEIbqrCpwwjGn8dqoYVceL28480/O0ddNuvlUZe3KeecTRUs059e', 'ROLE_RECRUITER', '2026-11-07T06:48:09.269Z', NULL, 'HR', '092350422', 'ACTIVE', '2026-11-07T06:48:09.269Z'),
('9ebeeb7c-303f-4d53-af50-b84b90066fb3', 'hr.2350369@findwork.vn', '$2a$10$8tkYOvoDwwEvHWHFuNVO3uN5Abg0NWzkLUnznM/A6ZRbp1kDoenNS', 'ROLE_RECRUITER', '2026-11-07T06:48:10.001Z', NULL, 'HR', '092350369', 'ACTIVE', '2026-11-07T06:48:10.001Z'),
('e14aafc9-b9bb-425a-8c42-61820dd53d83', 'hr.1694173@findwork.vn', '$2a$10$55/DSTW30BkJsZf3Uw129OUakHeOgGyG1yUmEdO3ik708f3C/DNP6', 'ROLE_RECRUITER', '2026-11-07T06:52:41.925Z', NULL, 'HR CÔNG TY TNHH DƯỢC PHẨM E&S VIỆT NAM', '091694173', 'ACTIVE', '2026-11-07T06:52:41.925Z'),
('248316d0-1111-4579-bc9e-c65a90cc6c39', 'hr.1793976@findwork.vn', '$2a$10$eY3I4qoYGQ3MoGwM3EqvvuazbNFo1OeymuzVOF.LHpLpBBP0MDUvi', 'ROLE_RECRUITER', '2026-11-07T06:53:20.608Z', NULL, 'HR CÔNG TY TNHH KIỂM TOÁN IMMANUEL', '091793976', 'ACTIVE', '2026-11-07T06:53:20.608Z'),
('f232cb54-0685-476d-816f-8dd2aa02c43d', 'hr.2119861@findwork.vn', '$2a$10$/J6CSN96PBFYUTGhUtWwwez7oPWW5al5a/1Ku7P58sRVZVoiQhcy2', 'ROLE_RECRUITER', '2026-11-07T06:54:00.248Z', NULL, 'HR Công ty cổ phần xây dựng Megaspace', '092119861', 'ACTIVE', '2026-11-07T06:54:00.248Z'),
('d965f0b8-d7ef-4c0f-ba1a-7851a121cd2c', 'hr.2280678@findwork.vn', '$2a$10$Blsq3kRpWLEilh3CySLQQOk6XQFKbBhrgn9OmitnZb1XNraGSSSWy', 'ROLE_RECRUITER', '2026-11-07T06:55:03.519Z', NULL, 'HR DFURNI JSC', '092280678', 'ACTIVE', '2026-11-07T06:55:03.519Z'),
('f0bcc08f-a090-472a-9448-208f2ff3cea6', 'hr.2350228@findwork.vn', '$2a$10$94AuaLsr6RvRhIPUPrrIb.nFxZGSc9qRhYQuYw3YZNLu9UjyniVVe', 'ROLE_RECRUITER', '2026-11-07T06:56:17.025Z', NULL, 'HR CÔNG TY CỔ PHẦN ĐẦU TƯ VÀ THI CÔNG HẠ TẦNG VINALPHA', '092350228', 'ACTIVE', '2026-11-07T06:56:17.025Z'),
('6d39a347-3548-4d7b-95f3-4bbec9fe948a', 'hr.2351744@findwork.vn', '$2a$10$m9Le4WYLS/dv5wz8fs0bPOh9TI/gdSuRuVKQ6099CdrXIUtpO4.ha', 'ROLE_RECRUITER', '2026-11-07T06:57:08.822Z', NULL, 'HR CÔNG TY TNHH MẮT VIỆT GROUP', '092351744', 'ACTIVE', '2026-11-07T06:57:08.822Z'),
('5af882d5-8b64-47bf-a942-18822da9e823', 'createdat_check_1106@example.com', '$2a$10$mT9KCYj6eI6Xth1va8IB6uP.I6IEDbtwMZ/iGJBuYw.Os4LQFzZoW', 'ROLE_CANDIDATE', '2026-11-06T04:05:13.352Z', NULL, 'Kiem Tra CreatedAt', '0901112222', 'ACTIVE', '2026-11-08T05:26:37.610Z'),
('7f818179-768b-419c-8cd4-3e8fffca014d', 'candidate1@example.com', '$2a$10$DuBX5uGOGFnA8.1dKjuzL.jDangvUOU0P7kALVH3ZI/0MSnJnUGjC', 'ROLE_CANDIDATE', '2026-10-28T09:10:24.902Z', 'https://iruomuoqayiqtwygswzx.supabase.co/storage/v1/object/public/findwork-uploads/avatars/28665d39-38e2-47b6-be63-5da68ef3c96a.jpg', 'Nguyen Van A', '0912345678', 'ACTIVE', '2026-11-09T03:52:04.093Z'),
('e6e57d8c-5aa8-4af3-b4d4-62b97a320923', 'qa.assistant@findwork.test', '$2a$10$xkycN0rMKvLUCs06u2GwEOhIjPR5ere65pds7cjabBtpB3H40.0Jy', 'ROLE_CANDIDATE', '2026-11-09T04:07:08.321Z', NULL, 'QA Assistant', NULL, 'ACTIVE', '2026-11-09T04:07:08.321Z'),
('3982af72-e137-4d0a-b3c5-c59ba81a88be', 'qa.recruiter@findwork.test', '$2a$10$03dKvSuPXGtwQh9e484uAuBz/4n6NEhhfGpD5lEXwzfwRjBKaRPjy', 'ROLE_RECRUITER', '2026-11-09T04:08:58.739Z', NULL, 'QA Recruiter', NULL, 'ACTIVE', '2026-11-09T04:08:58.739Z')
ON CONFLICT DO NOTHING;

-- Re-enable foreign key constraints
SET session_replication_role = 'origin';

-- Constraints & Indexes

ALTER TABLE public.cv_templates DROP CONSTRAINT IF EXISTS "uki7csvo111dh2pqj7vcjxs1uvn";
ALTER TABLE public.cv_templates ADD CONSTRAINT "uki7csvo111dh2pqj7vcjxs1uvn" UNIQUE (code);

ALTER TABLE public.applications DROP CONSTRAINT IF EXISTS "uq_job_candidate";
ALTER TABLE public.applications ADD CONSTRAINT "uq_job_candidate" UNIQUE (job_id, user_id);

ALTER TABLE public.seeker_profiles DROP CONSTRAINT IF EXISTS "seeker_profiles_user_id_key";
ALTER TABLE public.seeker_profiles ADD CONSTRAINT "seeker_profiles_user_id_key" UNIQUE (user_id);

ALTER TABLE public.applications DROP CONSTRAINT IF EXISTS "unique_job_user_apply";
ALTER TABLE public.applications ADD CONSTRAINT "unique_job_user_apply" UNIQUE (job_id, user_id);

ALTER TABLE public.users DROP CONSTRAINT IF EXISTS "users_email_key";
ALTER TABLE public.users ADD CONSTRAINT "users_email_key" UNIQUE (email);

ALTER TABLE public.cv_personal_info DROP CONSTRAINT IF EXISTS "ukom4pkm3p9vldev2h5i3pfgh71";
ALTER TABLE public.cv_personal_info ADD CONSTRAINT "ukom4pkm3p9vldev2h5i3pfgh71" UNIQUE (cv_id);

ALTER TABLE public.jobs DROP CONSTRAINT IF EXISTS "jobs_pkey";
ALTER TABLE public.jobs ADD CONSTRAINT "jobs_pkey" PRIMARY KEY (id);

ALTER TABLE public.companies DROP CONSTRAINT IF EXISTS "companies_pkey";
ALTER TABLE public.companies ADD CONSTRAINT "companies_pkey" PRIMARY KEY (id);

ALTER TABLE public.seeker_profiles DROP CONSTRAINT IF EXISTS "seeker_profiles_pkey";
ALTER TABLE public.seeker_profiles ADD CONSTRAINT "seeker_profiles_pkey" PRIMARY KEY (id);

ALTER TABLE public.users DROP CONSTRAINT IF EXISTS "users_pkey";
ALTER TABLE public.users ADD CONSTRAINT "users_pkey" PRIMARY KEY (id);

ALTER TABLE public.applications DROP CONSTRAINT IF EXISTS "applications_pkey";
ALTER TABLE public.applications ADD CONSTRAINT "applications_pkey" PRIMARY KEY (id);

ALTER TABLE public.job_alerts DROP CONSTRAINT IF EXISTS "job_alerts_pkey";
ALTER TABLE public.job_alerts ADD CONSTRAINT "job_alerts_pkey" PRIMARY KEY (id);

ALTER TABLE public.cv_educations DROP CONSTRAINT IF EXISTS "cv_educations_pkey";
ALTER TABLE public.cv_educations ADD CONSTRAINT "cv_educations_pkey" PRIMARY KEY (id);

ALTER TABLE public.cv_experiences DROP CONSTRAINT IF EXISTS "cv_experiences_pkey";
ALTER TABLE public.cv_experiences ADD CONSTRAINT "cv_experiences_pkey" PRIMARY KEY (id);

ALTER TABLE public.cv_personal_info DROP CONSTRAINT IF EXISTS "cv_personal_info_pkey";
ALTER TABLE public.cv_personal_info ADD CONSTRAINT "cv_personal_info_pkey" PRIMARY KEY (id);

ALTER TABLE public.cv_projects DROP CONSTRAINT IF EXISTS "cv_projects_pkey";
ALTER TABLE public.cv_projects ADD CONSTRAINT "cv_projects_pkey" PRIMARY KEY (id);

ALTER TABLE public.cv_skills DROP CONSTRAINT IF EXISTS "cv_skills_pkey";
ALTER TABLE public.cv_skills ADD CONSTRAINT "cv_skills_pkey" PRIMARY KEY (id);

ALTER TABLE public.cv_templates DROP CONSTRAINT IF EXISTS "cv_templates_pkey";
ALTER TABLE public.cv_templates ADD CONSTRAINT "cv_templates_pkey" PRIMARY KEY (id);

ALTER TABLE public.cv_versions DROP CONSTRAINT IF EXISTS "cv_versions_pkey";
ALTER TABLE public.cv_versions ADD CONSTRAINT "cv_versions_pkey" PRIMARY KEY (id);

ALTER TABLE public.cvs DROP CONSTRAINT IF EXISTS "cvs_pkey";
ALTER TABLE public.cvs ADD CONSTRAINT "cvs_pkey" PRIMARY KEY (id);

ALTER TABLE public.ai_tool_results DROP CONSTRAINT IF EXISTS "ai_tool_results_pkey";
ALTER TABLE public.ai_tool_results ADD CONSTRAINT "ai_tool_results_pkey" PRIMARY KEY (id);

ALTER TABLE public.ai_conversations DROP CONSTRAINT IF EXISTS "ai_conversations_pkey";
ALTER TABLE public.ai_conversations ADD CONSTRAINT "ai_conversations_pkey" PRIMARY KEY (id);

ALTER TABLE public.ai_messages DROP CONSTRAINT IF EXISTS "ai_messages_pkey";
ALTER TABLE public.ai_messages ADD CONSTRAINT "ai_messages_pkey" PRIMARY KEY (id);

ALTER TABLE public.cover_letters DROP CONSTRAINT IF EXISTS "cover_letters_pkey";
ALTER TABLE public.cover_letters ADD CONSTRAINT "cover_letters_pkey" PRIMARY KEY (id);

ALTER TABLE public.interviews DROP CONSTRAINT IF EXISTS "interviews_pkey";
ALTER TABLE public.interviews ADD CONSTRAINT "interviews_pkey" PRIMARY KEY (id);

ALTER TABLE public.companies DROP CONSTRAINT IF EXISTS "companies_user_id_fkey";
ALTER TABLE public.companies ADD CONSTRAINT "companies_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE public.cv_educations DROP CONSTRAINT IF EXISTS "fknst3i9y62jieveqnxdjtdsje9";
ALTER TABLE public.cv_educations ADD CONSTRAINT "fknst3i9y62jieveqnxdjtdsje9" FOREIGN KEY (cv_id) REFERENCES cvs(id);

ALTER TABLE public.cv_experiences DROP CONSTRAINT IF EXISTS "fk76v671iv1g1ja7sef2u7p24dm";
ALTER TABLE public.cv_experiences ADD CONSTRAINT "fk76v671iv1g1ja7sef2u7p24dm" FOREIGN KEY (cv_id) REFERENCES cvs(id);

ALTER TABLE public.cv_personal_info DROP CONSTRAINT IF EXISTS "fkb8t08wpy6yasi8hdxlbd9v5bs";
ALTER TABLE public.cv_personal_info ADD CONSTRAINT "fkb8t08wpy6yasi8hdxlbd9v5bs" FOREIGN KEY (cv_id) REFERENCES cvs(id);

ALTER TABLE public.cv_projects DROP CONSTRAINT IF EXISTS "fk7xudwk0urh3x89lys29b5hrrv";
ALTER TABLE public.cv_projects ADD CONSTRAINT "fk7xudwk0urh3x89lys29b5hrrv" FOREIGN KEY (cv_id) REFERENCES cvs(id);

ALTER TABLE public.cv_skills DROP CONSTRAINT IF EXISTS "fkdlywrwi9o5bi68xfk2ctkmp98";
ALTER TABLE public.cv_skills ADD CONSTRAINT "fkdlywrwi9o5bi68xfk2ctkmp98" FOREIGN KEY (cv_id) REFERENCES cvs(id);

ALTER TABLE public.cv_versions DROP CONSTRAINT IF EXISTS "fkmkjmb4kae78x01gtiqv2ra2td";
ALTER TABLE public.cv_versions ADD CONSTRAINT "fkmkjmb4kae78x01gtiqv2ra2td" FOREIGN KEY (cv_id) REFERENCES cvs(id);

ALTER TABLE public.cvs DROP CONSTRAINT IF EXISTS "fk8dmd6n9rd1bjnsae495lknrwj";
ALTER TABLE public.cvs ADD CONSTRAINT "fk8dmd6n9rd1bjnsae495lknrwj" FOREIGN KEY (user_id) REFERENCES users(id);

ALTER TABLE public.ai_conversations DROP CONSTRAINT IF EXISTS "fk1uq0peq5ttjvbxb52g4a4pmhx";
ALTER TABLE public.ai_conversations ADD CONSTRAINT "fk1uq0peq5ttjvbxb52g4a4pmhx" FOREIGN KEY (user_id) REFERENCES users(id);

ALTER TABLE public.ai_messages DROP CONSTRAINT IF EXISTS "fktq1w3mm8r0ioqoyvvxjs765jf";
ALTER TABLE public.ai_messages ADD CONSTRAINT "fktq1w3mm8r0ioqoyvvxjs765jf" FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id);

ALTER TABLE public.interviews DROP CONSTRAINT IF EXISTS "fkok2bail5ls3jjbjgl5c6nt620";
ALTER TABLE public.interviews ADD CONSTRAINT "fkok2bail5ls3jjbjgl5c6nt620" FOREIGN KEY (application_id) REFERENCES applications(id);

ALTER TABLE public.cover_letters DROP CONSTRAINT IF EXISTS "fkpsqc0vkh6rfdxr1yd2992jgxd";
ALTER TABLE public.cover_letters ADD CONSTRAINT "fkpsqc0vkh6rfdxr1yd2992jgxd" FOREIGN KEY (job_id) REFERENCES jobs(id);

ALTER TABLE public.seeker_profiles DROP CONSTRAINT IF EXISTS "seeker_profiles_user_id_fkey";
ALTER TABLE public.seeker_profiles ADD CONSTRAINT "seeker_profiles_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE public.applications DROP CONSTRAINT IF EXISTS "applications_user_id_fkey";
ALTER TABLE public.applications ADD CONSTRAINT "applications_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE public.applications DROP CONSTRAINT IF EXISTS "applications_job_id_fkey";
ALTER TABLE public.applications ADD CONSTRAINT "applications_job_id_fkey" FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE;

ALTER TABLE public.jobs DROP CONSTRAINT IF EXISTS "jobs_company_id_fkey";
ALTER TABLE public.jobs ADD CONSTRAINT "jobs_company_id_fkey" FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE;

ALTER TABLE public.ai_tool_results DROP CONSTRAINT IF EXISTS "fkqem0ynhhwout2qu28pygqepbw";
ALTER TABLE public.ai_tool_results ADD CONSTRAINT "fkqem0ynhhwout2qu28pygqepbw" FOREIGN KEY (user_id) REFERENCES users(id);

ALTER TABLE public.interviews DROP CONSTRAINT IF EXISTS "fkl1cp967qv3idukrolv7lvglmd";
ALTER TABLE public.interviews ADD CONSTRAINT "fkl1cp967qv3idukrolv7lvglmd" FOREIGN KEY (recruiter_id) REFERENCES users(id);

ALTER TABLE public.interviews DROP CONSTRAINT IF EXISTS "interviews_result_check";
ALTER TABLE public.interviews ADD CONSTRAINT "interviews_result_check" CHECK (((result)::text = ANY ((ARRAY['PENDING'::character varying, 'PASS'::character varying, 'FAIL'::character varying])::text[])));

ALTER TABLE public.cover_letters DROP CONSTRAINT IF EXISTS "cover_letters_status_check";
ALTER TABLE public.cover_letters ADD CONSTRAINT "cover_letters_status_check" CHECK (((status)::text = ANY ((ARRAY['DRAFT'::character varying, 'FINAL'::character varying])::text[])));

ALTER TABLE public.interviews DROP CONSTRAINT IF EXISTS "interviews_status_check";
ALTER TABLE public.interviews ADD CONSTRAINT "interviews_status_check" CHECK (((status)::text = ANY ((ARRAY['SCHEDULED'::character varying, 'COMPLETED'::character varying, 'CANCELLED'::character varying])::text[])));

ALTER TABLE public.users DROP CONSTRAINT IF EXISTS "users_status_check";
ALTER TABLE public.users ADD CONSTRAINT "users_status_check" CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'INACTIVE'::character varying, 'BANNED'::character varying])::text[])));

ALTER TABLE public.interviews DROP CONSTRAINT IF EXISTS "interviews_mode_check";
ALTER TABLE public.interviews ADD CONSTRAINT "interviews_mode_check" CHECK (((mode)::text = ANY ((ARRAY['ONSITE'::character varying, 'ONLINE'::character varying, 'PHONE'::character varying])::text[])));

CREATE INDEX ix_cv_versions_cv ON public.cv_versions USING btree (cv_id);
CREATE INDEX idx_cover_letters_user_id ON public.cover_letters USING btree (user_id);
CREATE INDEX idx_cover_letters_job_id ON public.cover_letters USING btree (job_id);
CREATE INDEX ix_cvs_user ON public.cvs USING btree (user_id);
CREATE INDEX ix_cvs_updated ON public.cvs USING btree (updated_at);
CREATE INDEX ix_ai_tool_user ON public.ai_tool_results USING btree (user_id);
CREATE INDEX ix_ai_tool_tool ON public.ai_tool_results USING btree (tool);
CREATE INDEX ix_ai_tool_created ON public.ai_tool_results USING btree (created_at);
CREATE INDEX ix_ai_conv_user ON public.ai_conversations USING btree (user_id);
CREATE INDEX ix_ai_conv_updated ON public.ai_conversations USING btree (updated_at);
CREATE INDEX ix_ai_msg_conv ON public.ai_messages USING btree (conversation_id);
CREATE INDEX ix_ai_msg_created ON public.ai_messages USING btree (created_at);
CREATE INDEX ix_cv_projects_cv ON public.cv_projects USING btree (cv_id);
CREATE INDEX ix_cv_skills_cv ON public.cv_skills USING btree (cv_id);
CREATE INDEX idx_users_email ON public.users USING btree (email);
CREATE INDEX ix_cv_experiences_cv ON public.cv_experiences USING btree (cv_id);
CREATE INDEX ix_cv_educations_cv ON public.cv_educations USING btree (cv_id);
CREATE INDEX idx_jobs_skills ON public.jobs USING gin (skills);
CREATE INDEX idx_jobs_location ON public.jobs USING btree (location);
CREATE INDEX idx_jobs_status ON public.jobs USING btree (status);
