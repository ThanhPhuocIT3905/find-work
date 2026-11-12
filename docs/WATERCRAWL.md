# Tích hợp WaterCrawl — đọc nội dung web cho các công cụ AI

Tài liệu này mô tả tính năng đọc nội dung trang web bằng
[WaterCrawl](https://github.com/watercrawl/watercrawl) đã được tích hợp vào FindWork.

## 1. WaterCrawl dùng để làm gì trong FindWork?

WaterCrawl nhận một đường dẫn, tải trang (kể cả trang render bằng JavaScript),
làm sạch HTML và trả về Markdown. FindWork dùng Markdown đó làm đầu vào cho AI:

| Tính năng | Người dùng | Cách hoạt động |
| --- | --- | --- |
| Chấm điểm CV theo link JD | Ứng viên | Dán link → đọc nội dung → điền vào ô JD → AI chấm điểm ATS |
| Viết cover letter theo link JD | Ứng viên | Dán link → đọc nội dung → AI viết thư sát vị trí |
| Phân tích khoảng cách kỹ năng | Ứng viên | Dán link → đọc nội dung → AI đối chiếu kỹ năng |
| Luyện phỏng vấn theo link JD | Ứng viên | Dán link → đọc nội dung → AI tạo câu hỏi sát tin tuyển dụng |
| Tạo bộ câu hỏi phỏng vấn | Nhà tuyển dụng | Dán link → đọc nội dung → AI tạo câu hỏi theo JD bên ngoài |
| Tự động điền hồ sơ công ty | Nhà tuyển dụng | Nhập website → đọc trang → AI trích xuất tên, địa chỉ, ngành, quy mô, mô tả… |
| Nhập tin tuyển dụng từ URL | Quản trị viên | Dán link → AI bóc tách thành bản nháp → admin kiểm tra → lưu vào hệ thống |

## 2. Kiến trúc

```
Trình duyệt
   │  POST /api/tools/scrape-job  (hoặc jobUrl trong request AI)
   ▼
Spring Boot  ──►  WaterCrawl Cloud API  ──►  Markdown sạch
   │                                          │
   └──────────────  Gemini / AI  ◄────────────┘
```

- Backend **không** tự tải HTML, không chạy trình duyệt ẩn.
- WaterCrawl Cloud xử lý toàn bộ việc tải trang, render JavaScript và chuyển Markdown.
- Vì vậy VPS 1 GB RAM hiện tại không cần chạy thêm Django/Celery/Redis/Playwright.

## 3. Cấu hình

Thêm vào `.env` (docker compose) hoặc `backend/.env` (chạy local):

```dotenv
WATERCRAWL_API_KEY=wc-xxxxxxxxxxxxxxxx
WATERCRAWL_BASE_URL=https://app.watercrawl.dev
WATERCRAWL_TIMEOUT_SECONDS=45
WATERCRAWL_MAX_CONTENT_CHARS=30000
```

Nếu dùng instance tự dựng, đổi `WATERCRAWL_BASE_URL` sang địa chỉ đó.
Để trống `WATERCRAWL_API_KEY` thì các nút “Đọc nội dung” sẽ báo chưa cấu hình,
các tính năng còn lại của FindWork vẫn hoạt động bình thường.

## 4. API mới

### 4.1. Đọc nội dung một link (ứng viên)

```http
POST /api/tools/scrape-job
Authorization: Bearer <candidate-token>
Content-Type: application/json

{ "url": "https://topcv.vn/tin-tuyen-dung/..." }
```

Phản hồi:

```json
{
  "url": "https://...",
  "title": "Tên tin tuyển dụng",
  "content": "Nội dung Markdown đã làm sạch...",
  "contentLength": 8421,
  "truncated": false
}
```

### 4.2. Dùng link trực tiếp trong công cụ AI

Các request sau nhận thêm trường `jobUrl` (không bắt buộc):

- `POST /api/cv/ai/analyze`
- `POST /api/cv/ai/cover-letter`
- `POST /api/tools/skill-gap`
- `POST /api/tools/interview-coach/start`
- `POST /api/recruiter/tools/interview-questions`

Thứ tự ưu tiên nội dung JD: `jobDescription` → `jobUrl` → `jobId`.

### 4.3. Tự động điền hồ sơ công ty (nhà tuyển dụng)

```http
POST /api/recruiter/company/autofill
Authorization: Bearer <recruiter-token>

{ "url": "https://cong-ty.vn/gioi-thieu" }
```

Trả về các trường `name`, `location`, `industry`, `companySize`,
`foundedYear`, `description`, `culture`, `benefits`, `phone`, `email`,
`logoUrl`, `website`, `sourceUrl`, `provider`.

- `logoUrl` ưu tiên ảnh logo do AI tìm thấy trong nội dung trang; nếu không có,
  backend tìm ảnh Markdown có chữ “logo”, cuối cùng dùng favicon của tên miền
  (`https://www.google.com/s2/favicons?domain=...&sz=128`).
- `description` là phần **Giới thiệu công ty**; `culture` và `benefits` là văn hóa
  và phúc lợi. Các trường này được gửi đầy đủ khi tạo hồ sơ công ty, không còn
  chỉ gửi `name`/`website`/`location` như trước.
- Admin dùng endpoint tương đương, không cần quyền recruiter:

```http
POST /api/admin/companies/autofill
Authorization: Bearer <admin-token>

{ "url": "https://cong-ty.vn" }
```

### 4.4. Nhập tin tuyển dụng từ URL (quản trị viên)

Bước 1 — bóc tách, chưa lưu:

```http
POST /api/admin/jobs/import-url
{ "url": "https://..." }
```

Bước 2 — admin kiểm tra, chọn công ty rồi lưu:

```http
POST /api/admin/jobs/import-url/confirm
{
  "title": "...",
  "description": "...",
  "companyId": "uuid-cua-cong-ty",
  "skills": ["Java", "Spring Boot"],
  ...
}
```

Nếu công ty trên trang gốc **chưa có trong hệ thống**, admin không cần rời
trang. Giao diện hiện cảnh báo, ô **Website công ty (không bắt buộc)**, nút
**“Lấy thông tin từ website”** và nút **“Tạo công ty mới”**.

- Nút **Lấy thông tin từ website** gọi `POST /api/admin/companies/autofill` và
  điền vào bản xem trước: logo, tên, lĩnh vực, địa điểm, quy mô, năm thành lập,
  điện thoại, email, giới thiệu, văn hóa, phúc lợi. Admin có thể sửa trực tiếp
  trước khi tạo.
- Nút **Tạo công ty mới** gửi đầy đủ các trường trên:

```http
POST /api/admin/companies
Authorization: Bearer <admin-token>

{
  "name": "GitLab",
  "website": "https://about.gitlab.com",
  "logoUrl": "https://.../logo.png",
  "description": "Giới thiệu công ty...",
  "location": "Remote",
  "industry": "Công nghệ thông tin",
  "companySize": "1001-5000 nhân viên",
  "foundedYear": 2014,
  "phone": "...",
  "email": "...",
  "culture": "...",
  "benefits": "..."
}
```

Công ty được tạo ở trạng thái **chưa có chủ sở hữu** (`companies.user_id = null`,
`is_verified = false`). Sau đó admin chọn công ty vừa tạo và lưu tin bình thường.
Nếu tên công ty đã tồn tại, API trả về hồ sơ cũ thay vì tạo bản ghi trùng.
Ô chọn công ty dùng **combobox có tìm kiếm** (tên, website, địa điểm) thay cho
dropdown dài.

### 4.5. Gán chủ sở hữu và nhận công ty (claim)

**Admin gán chủ sở hữu** tại `/admin/companies`: bảng có cột “Chủ sở hữu”, nút
“Gán nhà tuyển dụng”/“Đổi chủ sở hữu”. Modal nhập email (có gợi ý tài khoản
`ROLE_RECRUITER`):

```http
POST /api/admin/companies/{id}/owner
Authorization: Bearer <admin-token>

{ "email": "recruiter@congty.vn" }
```

**Nhà tuyển dụng nhận công ty chưa có chủ** tại `/recruiter/company`: chọn công
ty bằng combobox, nhập website (tự điền nếu có), bấm “Nhận công ty”.

```http
GET  /api/recruiter/company/claimable?limit=50
GET  /api/recruiter/company/claim
POST /api/recruiter/company/claim
Authorization: Bearer <recruiter-token>

{ "companyId": "uuid", "website": "https://congty.vn" }
```

Quy tắc xử lý:

- Nếu tên miền email nhà tuyển dụng khớp website công ty (hoặc email liên hệ của
  công ty) và không phải email cá nhân (`gmail.com`, `yahoo.com`, `outlook.com`…)
  thì **duyệt ngay**: gán `user_id`, đặt `is_verified = true`, trả `status = CLAIMED`.
- Ngược lại, yêu cầu được lưu tạm trong `companies.verification_note` với định
  dạng `[CLAIM_REQUEST]|userId|email|website|epochMillis`, trả `status = PENDING`.
- Mỗi tài khoản chỉ quản lý một công ty và chỉ có một yêu cầu chờ duyệt tại một
  thời điểm.
- Admin xem danh sách chờ duyệt, duyệt hoặc từ chối:

```http
GET    /api/admin/companies/claims
POST   /api/admin/companies/{id}/claim/approve
DELETE /api/admin/companies/{id}/claim
```

Không cần thêm bảng/cột mới; cột `verification_note` đã có sẵn.


### 4.6. Làm đẹp văn bản bằng AI

Dùng cho các ô dài trong form nhập tin: mô tả công việc, yêu cầu ứng viên,
phúc lợi và danh mục ngành nghề. AI **chỉ sửa cách trình bày** (khoảng cách,
xuống dòng, bỏ ký tự rác như `__`), không đổi nghĩa và không thêm/bớt thông tin.

```http
POST /api/tools/ai/format-text
Authorization: Bearer <candidate|recruiter|admin-token>

{ "text": "__ Kinh doanh\n\n__\n\nB2B sales...", "type": "category" }
```

`type` nhận một trong: `description`, `requirements`, `benefits`, `category`.
Phản hồi: `{ "formatted": "..." }`.

Giao diện: **Quản trị → Tuyển dụng → Nhập tin từ URL**
(`/admin/jobs/import`).

## 5. Bảo mật

- Chỉ chấp nhận `http://` và `https://`, tối đa 1000 ký tự.
- Chặn `localhost`, địa chỉ nội bộ, loopback, link-local, CGNAT và IPv6 `fc00::/7`
  để tránh lạm dụng SSRF.
- Chỉ cho phép cổng 80, 443, 8080, 8443.
- Nội dung trả về được cắt theo `WATERCRAWL_MAX_CONTENT_CHARS` trước khi đưa vào prompt.
- API key chỉ nằm trong biến môi trường, không commit vào git.
- Nên rotate key định kỳ và đặt hạn mức sử dụng trong trang quản trị WaterCrawl.

## 6. Hạn chế cần biết

- Trang có Cloudflare Turnstile, captcha hoặc yêu cầu đăng nhập (LinkedIn, một số
  trang việc làm lớn) có thể bị chặn. Khi đó người dùng cần dán JD thủ công.
- Thời gian đọc một trang thường 5–40 giây; giao diện đã đặt timeout 120 giây cho
  các request AI.
- WaterCrawl Cloud có hạn mức theo gói. Nếu cần cào số lượng lớn (job aggregator),
  nên dùng gói trả phí hoặc tự dựng instance riêng.
- Tính năng **thống kê lương theo thị trường** chưa triển khai; cần thêm cronjob
  thu thập dữ liệu và lưu vào bảng riêng trước khi tổng hợp.

## 7. Kiểm thử nhanh

```powershell
# 1. Chạy backend local
cd backend
mvn spring-boot:run

# 2. Đăng nhập ứng viên, lấy token rồi gọi thử
curl -X POST http://localhost:8080/api/tools/scrape-job `
  -H "Authorization: Bearer <token>" `
  -H "Content-Type: application/json" `
  -d '{"url":"https://example.com"}'
```

Kết quả mong đợi: JSON có `content` là Markdown của trang.

### 7.1. Kết quả kiểm thử thực tế (11/11/2026)

Môi trường: backend local + frontend `next dev`, database PostgreSQL 16 dựng tạm
trong Docker và phục hồi từ `findwork_supabase_backup.sql`.

| Luồng | Trang thử | Kết quả | Thời gian |
| --- | --- | --- | --- |
| `POST /api/tools/scrape-job` | `https://example.com` | 958 ký tự | ~16 s |
| `POST /api/tools/scrape-job` | `https://itviec.com/it-jobs` | 20.000 ký tự | ~22 s |
| `POST /api/recruiter/company/autofill` | `https://misa.vn/` | Điền tên, ngành, mô tả | ~26 s |
| `POST /api/admin/jobs/import-url` | Greenhouse (GitLab) | Đủ 12 trường, 6 kỹ năng | ~23 s |
| `POST /api/admin/jobs/import-url/confirm` | — | Tạo job thành công | < 1 s |
| `POST /api/cv/ai/analyze` (`jobUrl`) | Greenhouse (GitLab) | Điểm 15 + phân tích | ~77 s |

Kiểm thử giao diện: ô "Dán link tin tuyển dụng" ở `/tools/ats-check` điền được
16.910 ký tự JD và tự điền vị trí; trang `/admin/jobs/import` hiển thị form nháp
sau ~27 s; nút "Tự động điền từ website" ở `/recruiter/company` điền đúng hồ sơ
công ty sau ~33 s.

Trang bị chặn (trả về 0 tài liệu, hiển thị lỗi 502 thân thiện): topcv.vn,
vietnamworks.com, jobstreet.vn, careerbuilder.vn, glints.com và các trang chi tiết
của itviec.com. Các trang ATS như Greenhouse, Ashby, Workable đọc tốt.

### 7.2. Lỗi đã gặp và cách xử lý

| Hiện tượng | Nguyên nhân | Cách xử lý |
| --- | --- | --- |
| `AI trả về dữ liệu không đúng định dạng` | Model bọc JSON trong rào ` ```json ` | `stripCodeFence()` trong `WebEnrichmentServiceImpl` |
| UI báo `net::ERR_ABORTED` sau ~20 s | Axios mặc định timeout 20 s | Interceptor nâng lên 120 s cho `/recruiter/company/autofill` và `/admin/jobs/import-url` |
| WaterCrawl trả `0 documents` | Trang chặn bot/captcha | Báo lỗi rõ ràng, người dùng dán JD thủ công |
| Autofill thiếu số điện thoại/email | Thông tin nằm ở footer, bị cắt khỏi nội dung chính | Tắt `only_main_content`, giữ đầu + cuối trang (`headTail`) và crawl thêm trang `/lien-he` khi cần |
| Admin bấm **Tự động điền từ Website** báo “Không thể trích xuất thông tin từ website này” dù backend trả 200 | Axios mặc định timeout 20 giây, trong khi WaterCrawl + AI có lúc mất 20–50 giây | Thêm `/admin/companies/autofill` vào danh sách timeout 120 giây trong `frontend/src/lib/axios.ts`; bổ sung thông báo riêng khi quá thời gian chờ |
| Autofill thành công nhưng ô **Logo URL** vẫn trống | Hàm `onSuccess` của modal admin/recruiter không gán `logoUrl` | Gán `logoUrl` từ response cho cả form quản trị và form nhà tuyển dụng |

### 7.3. Kiểm thử luồng “công ty chưa có” và quyền sở hữu (12/11/2026)

| Bước | Kết quả |
| --- | --- |
| Bóc tách tin Greenhouse (GitLab) | Bản nháp có `companyName = GitLab`, chưa khớp công ty nào |
| Giao diện `/admin/jobs/import` | Hiện cảnh báo, ô website, nút **Lấy thông tin từ website**, bản xem trước hồ sơ và nút **Tạo công ty mới** |
| `POST /api/admin/companies` với đủ trường | Lưu đúng `logoUrl`, `description`, `location`, `industry`, `phone`, `email`, `companySize`, `foundedYear`, `culture`, `benefits`; `user_id = null`, `is_verified = false` |
| Gọi lại cùng tên | Trả về đúng `id` cũ (không tạo trùng) |
| `POST /api/admin/companies/{id}/owner` | Gán đúng tài khoản recruiter theo email, `verified = true`, trả `ownerEmail` |
| `GET /api/admin/companies` | Có cột `ownerEmail` cho màn hình quản trị |
| Claim khớp tên miền (`hr@acme-claim-test.vn` với `acme-claim-test.vn`) | `status = CLAIMED`, gán chủ và xác minh ngay |
| Claim không khớp (`claim.pending@gmail.com`) | `status = PENDING`, xuất hiện trong danh sách chờ duyệt với `domainMatched = false` |
| Admin từ chối claim | Xoá yêu cầu, công ty vẫn `user_id = null`, `verified = false` |
| Gửi lại + admin duyệt claim | Gán đúng chủ, `verified = true` |
| Recruiter đã có công ty claim công ty khác | Bị chặn đúng quy tắc “mỗi tài khoản một công ty” |
| Ô chọn công ty | Đã thay bằng combobox tìm kiếm theo tên/website/địa điểm; `tsc` và `eslint` sạch |
| UI `/admin/companies` với claim chờ duyệt | Hiện đúng tên công ty, người gửi, email, website, nhãn “Cần đối chiếu thủ công”; bấm **Duyệt** gán đúng chủ và chuyển sang “Đã xác minh” |
| UI modal **Gán nhà tuyển dụng** | Mở modal, nhập email recruiter, bấm **Gán chủ sở hữu**; cột chủ sở hữu cập nhật đúng email |
| UI `/admin/jobs/import` với JD GitLab | Bóc tách thành công; hiện cảnh báo “Chưa có công ty GitLab”, ô website, nút **Lấy thông tin từ website**, form xem trước và combobox |
| Bấm **Lấy thông tin từ website** với `https://example.com` | Điền `name = Example Domain`, `logoUrl` là favicon Google (`sz=128`); trang không có giới thiệu nên `description` để trống |
| Bấm **Tạo công ty mới** từ form xem trước | Tạo công ty có logo + website, `user_id = null`, `is_verified = false`; combobox tự chọn công ty vừa tạo |
| UI `/recruiter/company` | Hiện thẻ “Công ty của bạn đã có trên FindWork?”, combobox công ty chưa có chủ, ô website tự điền khi chọn công ty; bấm **Nhận công ty** hiện thông báo đang chờ admin duyệt |

Autofill trực tiếp đã chạy lại thành công sau khi quota Gemini hồi phục:

| Trang | Kết quả |
| --- | --- |
| `https://example.com` | `provider = gemini:gemini-3.5-flash-lite`, `logoUrl` là favicon Google |
| `https://misa.vn` | Đúng tên, địa chỉ, ngành, năm thành lập 1994, giới thiệu, văn hóa, phúc lợi, điện thoại `0904885833`, email `contact@misa.com.vn`, logo favicon |

Dữ liệu kiểm thử đã được xoá khỏi database Docker sau khi chạy xong; database trở
về 33 công ty, 39 tài khoản, 0 yêu cầu claim.

## 8. Mã nguồn chính

| Tệp | Vai trò |
| --- | --- |
| `backend/.../config/WaterCrawlProperties.java` | Đọc cấu hình `app.watercrawl.*` |
| `backend/.../service/WebScraperService.java` | Hợp đồng đọc nội dung trang |
| `backend/.../service/impl/WaterCrawlScraperServiceImpl.java` | Gọi WaterCrawl, kiểm tra URL, làm sạch Markdown |
| `backend/.../service/impl/WebEnrichmentServiceImpl.java` | AI trích xuất hồ sơ công ty / tin tuyển dụng |
| `backend/.../controller/WebScrapeController.java` | `POST /api/tools/scrape-job`, `POST /api/tools/ai/format-text` |
| `backend/.../controller/AdminJobImportController.java` | Nhập tin từ URL |
| `backend/.../controller/AdminController.java` | `POST /api/admin/companies`, autofill, gán chủ sở hữu, duyệt/từ chối claim |
| `backend/.../service/impl/CompanyServiceImpl.java` | Tạo hồ sơ công ty cho admin, chống trùng tên/website, gán chủ, claim |
| `backend/.../util/CompanyDomains.java` | Đối chiếu tên miền email với website công ty |
| `backend/.../util/CompanyClaimNotes.java` | Mã hoá/đọc yêu cầu claim trong `verification_note` |
| `backend/.../dto/request/CompanyOwnershipRequests.java` | Request gán chủ sở hữu / nhận công ty |
| `frontend/src/app/admin/jobs/import/page.tsx` | Giao diện nhập tin, autofill công ty, combobox tìm kiếm, làm đẹp bằng AI |
| `frontend/src/components/admin/CompaniesView.tsx` | Cột chủ sở hữu, modal gán recruiter, duyệt/từ chối claim |
| `frontend/src/app/recruiter/company/page.tsx` | Form hồ sơ công ty và khu vực “Nhận công ty đã có” |
| `frontend/src/components/ui/company-combobox.tsx` | Ô chọn công ty có tìm kiếm |
| `frontend/src/types/web-scrape.ts` | Kiểu dữ liệu dùng chung |
