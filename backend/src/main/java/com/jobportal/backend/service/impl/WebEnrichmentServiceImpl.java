package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.ai.WebScrapeDtos;
import com.jobportal.backend.entity.Company;
import com.jobportal.backend.entity.Job;
import com.jobportal.backend.entity.JobStatus;
import com.jobportal.backend.entity.JobType;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.service.AiClient;
import com.jobportal.backend.service.WebEnrichmentService;
import com.jobportal.backend.service.WebScraperService;
import com.jobportal.backend.util.CompanyDomains;
import com.jobportal.backend.util.JobCategories;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.net.URI;
import java.time.Duration;
import java.time.Instant;

/**
 * Trích xuất dữ liệu có cấu trúc từ nội dung web đã được WaterCrawl đọc sạch.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class WebEnrichmentServiceImpl implements WebEnrichmentService {

    private static final String JSON_SYSTEM_PROMPT = """
            Bạn là trợ lý dữ liệu tuyển dụng. Chỉ trả về MỘT đối tượng JSON hợp lệ,
            không bọc trong markdown, không thêm chữ nào ngoài JSON.
            Chỉ sử dụng thông tin có thật trong nội dung trang được cung cấp.
            Không bịa tên công ty, địa chỉ, số điện thoại, mức lương hoặc kỹ năng.
            Nếu một trường không có dữ liệu, trả về chuỗi rỗng hoặc null.
            """;

    private static final String TEXT_SYSTEM_PROMPT = """
            Bạn là biên tập viên nội dung tuyển dụng. Chỉ trả về văn bản thuần đã làm đẹp,
            không trả về JSON, không bọc trong markdown code fence, không thêm lời mở đầu hay kết luận.
            """;

    private static final int MAX_INPUT_CHARS = 30000;

    /** Lấy phần đầu và phần cuối của nội dung để bắt cả thông tin ở header (tên công ty)
     *  và footer (điện thoại, email, địa chỉ, thành lập) mà tránh bị cắt mất giữa chừng. */
    private static final int HEAD_TAIL_CHARS = 12000;

    private final WebScraperService webScraperService;
    private final AiClient aiClient;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final ObjectMapper objectMapper;

    /** Trang liên hệ phổ biến để tìm số điện thoại khi trang chủ không có footer. */
    private static final String[] CONTACT_PATHS = {
            "/lien-he", "/lien-he/", "/contact", "/contact/", "/gioi-thieu", "/about"
    };

    @Override
    public WebScrapeDtos.CompanyProfile extractCompanyProfile(String url) {
        WebScraperService.ScrapedPage page = webScraperService.scrape(url);

        String prompt = """
                Đọc nội dung website công ty dưới đây và trích xuất hồ sơ doanh nghiệp.
                Trả về JSON đúng cấu trúc:
                {
                  "name": "tên công ty đầy đủ",
                  "location": "địa chỉ trụ sở nếu có",
                  "industry": "lĩnh vực hoạt động",
                  "companySize": "quy mô nhân sự (ví dụ: 51-200 nhân viên)",
                  "foundedYear": 2015,
                  "description": "giới thiệu công ty 3-6 câu, chỉ dựa trên nội dung trang",
                  "culture": "văn hóa doanh nghiệp nếu có",
                  "benefits": "phúc lợi nổi bật nếu có",
                  "phone": "số điện thoại liên hệ nếu có",
                  "email": "email liên hệ nếu có",
                  "logoUrl": "URL ảnh logo công ty nếu tìm thấy trong nội dung trang, nếu không để rỗng"
                }
                Quy tắc:
                - Viết tiếng Việt, giữ nguyên tên riêng và thương hiệu.
                - foundedYear là số nguyên 4 chữ số hoặc null. Chỉ lấy nếu trang ghi rõ năm thành lập, không suy đoán.
                - companySize chỉ lấy nếu trang ghi rõ quy mô nhân sự, không suy đoán.
                - phone: tìm số điện thoại liên hệ (hotline, call center, liên hệ) thường ở chân trang/footer; ghi định dạng gốc.
                - email: tìm email liên hệ (thường ở chân trang/footer, dạng mailto:).
                - Không bịa tên công ty, địa chỉ, số điện thoại, mức lương hoặc kỹ năng.
                - Nếu một trường không có dữ liệu, trả về chuỗi rỗng hoặc null.

                URL: %s
                Tiêu đề trang: %s

                Nội dung trang:
                %s
                """.formatted(page.url(), page.title() == null ? "" : page.title(), headTail(page.content()));

        AiClient.AiResult result = aiClient.complete(JSON_SYSTEM_PROMPT, prompt, false);
        JsonNode json = parseJson(result.content());

        String name = text(json, "name");
        if (!StringUtils.hasText(name)) {
            name = StringUtils.hasText(page.title()) ? page.title().trim() : "";
        }

        String aiPhone = text(json, "phone");
        String resolvedPhone = fallback(aiPhone, extractPhone(page.content()));
        if (!StringUtils.hasText(resolvedPhone)) {
            resolvedPhone = tryExtractPhoneFromContactPages(url);
        }

        String rawEmail = fallback(text(json, "email"), extractEmail(page.content()));
        List<String> parsedEmails = CompanyDomains.extractEmails(rawEmail);
        String resolvedEmail = parsedEmails.isEmpty() ? rawEmail : String.join(", ", parsedEmails);

        return new WebScrapeDtos.CompanyProfile(
                name,
                page.url(),
                text(json, "location"),
                text(json, "industry"),
                text(json, "companySize"),
                nullableInt(json.path("foundedYear")),
                text(json, "description"),
                text(json, "culture"),
                text(json, "benefits"),
                resolvedPhone,
                resolvedEmail,
                resolveLogo(text(json, "logoUrl"), page.content(), page.url()),
                page.url(),
                result.provider()
        );
    }

    @Override
    public WebScrapeDtos.JobDraft extractJobDraft(String url) {
        WebScraperService.ScrapedPage page = webScraperService.scrape(url);

        String prompt = """
                Đọc nội dung tin tuyển dụng dưới đây và trích xuất thành dữ liệu có cấu trúc.
                Trả về JSON đúng cấu trúc:
                {
                  "title": "tên vị trí tuyển dụng",
                  "companyName": "tên công ty tuyển dụng",
                  "location": "địa điểm làm việc",
                  "workMode": "Toàn thời gian / Bán thời gian / Remote / Hybrid / Thực tập (ngắn gọn tối đa 50 ký tự)",
                  "level": "Intern / Fresher / Junior / Middle / Senior / Manager (ngắn gọn tối đa 50 ký tự)",
                  "experience": "yêu cầu kinh nghiệm ngắn gọn tối đa 50 ký tự, ví dụ: Không yêu cầu / 1 - 2 năm",
                  "education": "yêu cầu học vấn ngắn gọn tối đa 90 ký tự, ví dụ: Đại học / Cao đẳng chuyên ngành CNTT (chi tiết dài đưa vào requirements)",
                  "salaryMin": 15000000,
                  "salaryMax": 25000000,
                  "negotiable": false,
                  "skills": ["kỹ năng 1", "kỹ năng 2"],
                  "description": "mô tả công việc đầy đủ, giữ các ý chính",
                  "requirements": "yêu cầu ứng viên, mỗi ý một dòng",
                  "benefits": "phúc lợi, mỗi ý một dòng",
                  "category": "một trong các ngành: IT - Phần mềm, Kinh doanh / Bán hàng, Marketing / Truyền thông, Kế toán / Tài chính, Hành chính / Nhân sự, Chăm sóc khách hàng, Sản xuất / Kỹ thuật, Xây dựng / Kiến trúc, Du lịch / Nhà hàng / Khách sạn, Giáo dục / Đào tạo, Y tế / Dược phẩm, Logistics / Vận tải, Thiết kế / Sáng tạo, Bất động sản, Luật / Pháp lý, Khác"
                }
                Quy tắc:
                - Viết tiếng Việt; giữ nguyên tên riêng, công nghệ và thương hiệu.
                - salaryMin/salaryMax là số nguyên VND trên tháng; nếu chỉ có một mức thì điền cả hai bằng nhau.
                - Nếu không nêu lương, để null và đặt negotiable = true.
                - skills chỉ gồm kỹ năng chuyên môn/công cụ thực sự xuất hiện trong tin.
                - Không bịa thông tin không có trong trang.

                URL: %s
                Tiêu đề trang: %s

                Nội dung trang:
                %s
                """.formatted(page.url(), page.title() == null ? "" : page.title(), truncate(page.content(), MAX_INPUT_CHARS));

        AiClient.AiResult result = aiClient.complete(JSON_SYSTEM_PROMPT, prompt, false);
        JsonNode json = parseJson(result.content());

        Integer salaryMin = nullableInt(json.path("salaryMin"));
        Integer salaryMax = nullableInt(json.path("salaryMax"));
        boolean negotiable = json.path("negotiable").asBoolean(
                salaryMin == null && salaryMax == null);

        List<String> skills = stringList(json.path("skills"));
        String title = text(json, "title");
        if (!StringUtils.hasText(title)) {
            title = page.title() == null ? "" : page.title().trim();
        }
        String description = text(json, "description");
        if (!StringUtils.hasText(description)) {
            description = truncate(page.content(), 8000);
        }

        return new WebScrapeDtos.JobDraft(
                title,
                text(json, "companyName"),
                text(json, "location"),
                text(json, "workMode"),
                text(json, "level"),
                text(json, "experience"),
                text(json, "education"),
                negotiable ? null : salaryMin,
                negotiable ? null : salaryMax,
                negotiable,
                skills,
                description,
                text(json, "requirements"),
                text(json, "benefits"),
                text(json, "category"),
                page.url(),
                result.provider()
        );
    }

    /**
     * Làm đẹp văn bản bằng AI: chỉ sửa khoảng cách, xuống dòng, bỏ ký tự rác
     * (__ ...), không đổi nghĩa hay nội dung.
     *
     * @param type "description" | "requirements" | "benefits" | "category"
     */
    public String formatText(String text, String type) {
        if (!StringUtils.hasText(text)) {
            return "";
        }
        String fieldLabel = switch (type) {
            case "requirements" -> "yêu cầu ứng viên";
            case "benefits" -> "phúc lợi";
            case "category" -> "danh mục ngành nghề";
            default -> "mô tả công việc";
        };
        String prompt = """
                Bạn là biên tập viên nội dung tuyển dụng. Làm đẹp văn bản dưới đây
                để người đọc dễ hiểu, KHÔNG được đổi nghĩa, KHÔNG được thêm/bớt
                thông tin, KHÔNG được dịch sang tiếng khác.

                Trường: %s
                Yêu cầu:
                - Giữ nguyên tất cả ý chính, số liệu, tên công nghệ, tên vị trí.
                - Bỏ ký tự rác như "__", "…", "--" ở đầu dòng.
                - Sửa khoảng cách dư, xuống dòng bất thường.
                - Gom các dòng ngắn liên tiếp thành đoạn liền mạch.
                - Nếu là danh mục ngành nghề, hãy sắp xếp lại thành danh sách gạch
                  đầu dòng, mỗi ngành một dòng, có thể có các chuyên ngành con thụt
                  vào dưới.
                - Trả về TEXT thuần, không bọc markdown, không thêm giới thiệu hay
                  kết luận.

                Văn bản cần làm đẹp:
                %s
                """.formatted(fieldLabel, text);

        AiClient.AiResult result = aiClient.complete(TEXT_SYSTEM_PROMPT, prompt, true);
        String raw = stripCodeFence(result.content()).trim();
        // Một số mô hình vẫn trả JSON dù đã dặn: trích xuất giá trị và ghép lại thành text thuần.
        if (raw.startsWith("{")) {
            try {
                JsonNode node = objectMapper.readTree(raw);
                List<String> parts = new ArrayList<>();
                java.util.Iterator it = node.iterator();
                while (it.hasNext()) {
                    Map.Entry<String, JsonNode> entry = (Map.Entry<String, JsonNode>) it.next();
                    JsonNode v = entry.getValue();
                    if (v.isArray()) {
                        for (int i = 0; i < v.size(); i++) {
                            parts.add(v.get(i).asText());
                        }
                    } else {
                        parts.add(v.asText());
                    }
                }
                return String.join("\n", parts);
            } catch (Exception ignored) {
                return raw;
            }
        }
        return raw;
    }

    @Override
    @Transactional
    public WebScrapeDtos.JobImportResult saveJobDraft(WebScrapeDtos.JobImportRequest request) {
        if (!StringUtils.hasText(request.title())) {
            throw new IllegalArgumentException("Mục [Tiêu đề tin tuyển dụng]: Không được để trống.");
        }
        if (!StringUtils.hasText(request.description())) {
            throw new IllegalArgumentException("Mục [Mô tả công việc]: Không được để trống.");
        }
        boolean negotiable = Boolean.TRUE.equals(request.negotiable());
        if (!negotiable && request.salaryMin() != null && request.salaryMax() != null
                && request.salaryMin() > request.salaryMax()) {
            throw new IllegalArgumentException(
                    "Mục [Lương tối thiểu / tối đa]: Lương tối thiểu không được lớn hơn lương tối đa.");
        }

        Company company = resolveCompany(request.companyId(), request.companyName());

        String title = truncate(request.title().trim(), 200);
        String description = request.description().trim();

        // Chống tạo trùng khi admin bấm "Lưu" hai lần hoặc client gửi lại request:
        // nếu trong 10 phút đã có tin cùng công ty + tiêu đề + mô tả thì trả về tin cũ.
        Optional<Job> recentDuplicate = jobRepository
                .findFirstByCompanyIdAndTitleIgnoreCaseAndDescriptionAndCreatedAtAfter(
                        company.getId(),
                        title,
                        description,
                        Instant.now().minus(Duration.ofMinutes(10)));
        if (recentDuplicate.isPresent()) {
            Job existing = recentDuplicate.get();
            log.info("Bỏ qua yêu cầu tạo trùng: tin '{}' (id {}) đã tồn tại trong 10 phút gần đây.",
                    existing.getTitle(), existing.getId());
            return new WebScrapeDtos.JobImportResult(
                    existing.getId(), existing.getTitle(), company.getName(), request.sourceUrl());
        }

        List<String> skills = request.skills() == null
                ? List.of()
                : request.skills().stream()
                        .filter(StringUtils::hasText)
                        .map(String::trim)
                        .distinct()
                        .toList();

        String category = StringUtils.hasText(request.category())
                ? truncate(request.category().trim(), 100)
                : JobCategories.infer(title, skills, description);

        Job job = Job.builder()
                .company(company)
                .title(title)
                .description(description)
                .requirements(trimToNull(request.requirements()))
                .benefits(trimToNull(request.benefits()))
                .experience(clipToNull(request.experience(), 50))
                .level(clipToNull(request.level(), 50))
                .education(clipToNull(request.education(), 100))
                .quantity(1)
                .workMode(clipToNull(request.workMode(), 50))
                .location(StringUtils.hasText(request.location())
                        ? truncate(request.location().trim(), 150)
                        : truncate(company.getLocation(), 150))
                .category(category)
                .salaryMin(negotiable ? null : request.salaryMin())
                .salaryMax(negotiable ? null : request.salaryMax())
                .isNegotiable(negotiable)
                .currency("VND")
                .jobType(resolveJobType(request.workMode()))
                .status(JobStatus.ACTIVE)
                .sourceUrl(trimToNull(normalizeHttpUrl(request.sourceUrl())))
                .skills(skills.isEmpty() ? null : skills)
                .build();

        Job saved = jobRepository.save(job);
        log.info("Admin đã nhập tin '{}' từ {} vào công ty {}", saved.getTitle(), request.sourceUrl(), company.getName());
        return new WebScrapeDtos.JobImportResult(
                saved.getId(), saved.getTitle(), company.getName(), request.sourceUrl());
    }

    private Company resolveCompany(UUID companyId, String companyName) {
        if (companyId != null) {
            return companyRepository.findById(companyId)
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy công ty đã chọn."));
        }
        if (!StringUtils.hasText(companyName)) {
            throw new IllegalArgumentException("Vui lòng chọn công ty cho tin tuyển dụng nhập vào.");
        }
        String target = companyName.trim();
        Optional<Company> exact = companyRepository
                .searchCompanies(target, PageRequest.of(0, 10))
                .stream()
                .filter(item -> item.getName() != null
                        && item.getName().trim().equalsIgnoreCase(target))
                .findFirst();
        return exact.orElseThrow(() -> new IllegalArgumentException(
                "Chưa có công ty \"" + target + "\" trong hệ thống. "
                        + "Hãy tạo hồ sơ công ty trước rồi chọn lại."));
    }

    private JobType resolveJobType(String workMode) {
        if (!StringUtils.hasText(workMode)) {
            return JobType.FULL_TIME;
        }
        String value = workMode.toLowerCase(Locale.ROOT);
        if (value.contains("remote") || value.contains("từ xa")) {
            return JobType.REMOTE;
        }
        if (value.contains("hybrid") || value.contains("kết hợp")) {
            return JobType.HYBRID;
        }
        if (value.contains("part") || value.contains("bán thời gian")) {
            return JobType.PART_TIME;
        }
        if (value.contains("intern") || value.contains("thực tập")) {
            return JobType.INTERNSHIP;
        }
        return JobType.FULL_TIME;
    }

    private JsonNode parseJson(String content) {
        String cleaned = stripCodeFence(content);
        int start = cleaned.indexOf('{');
        int end = cleaned.lastIndexOf('}');
        if (start >= 0 && end > start) {
            cleaned = cleaned.substring(start, end + 1);
        }
        try {
            return objectMapper.readTree(cleaned);
        } catch (Exception e) {
            log.warn("AI trả về JSON không hợp lệ: {}", abbreviate(cleaned));
            throw new IllegalArgumentException(
                    "AI trả về dữ liệu không đúng định dạng. Vui lòng thử lại.");
        }
    }

    /** Bỏ rào ```json ... ``` mà một số mô hình vẫn thêm vào dù đã dặn. */
    private String stripCodeFence(String content) {
        if (content == null) {
            return "";
        }
        String value = content.trim();
        if (!value.startsWith("```")) {
            return value;
        }
        int firstNewline = value.indexOf('\n');
        if (firstNewline < 0) {
            return value;
        }
        String body = value.substring(firstNewline + 1);
        int closing = body.lastIndexOf("```");
        return (closing >= 0 ? body.substring(0, closing) : body).trim();
    }

    private String abbreviate(String value) {
        if (value == null) {
            return "";
        }
        return value.length() <= 800 ? value : value.substring(0, 800) + "...";
    }

    private String text(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return value.isMissingNode() || value.isNull() ? "" : value.asText("").trim();
    }

    private Integer nullableInt(JsonNode node) {
        if (node == null || node.isMissingNode() || node.isNull()) {
            return null;
        }
        if (node.isNumber()) {
            int value = node.asInt(0);
            return value > 0 ? value : null;
        }
        if (node.isTextual()) {
            String digits = node.asText("").replaceAll("[^0-9]", "");
            if (digits.isEmpty() || digits.length() > 9) {
                return null;
            }
            int value = Integer.parseInt(digits);
            return value > 0 ? value : null;
        }
        return null;
    }

    private List<String> stringList(JsonNode array) {
        if (array == null || !array.isArray()) {
            return List.of();
        }
        List<String> result = new ArrayList<>();
        for (JsonNode item : array) {
            if (item.isTextual() && StringUtils.hasText(item.asText())) {
                result.add(item.asText().trim());
            }
        }
        return result;
    }

    private String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    /** Cắt theo giới hạn cột DB rồi trả null nếu rỗng (experience/level/education/workMode). */
    private String clipToNull(String value, int max) {
        if (!StringUtils.hasText(value)) {
            return null;
        }
        return truncate(value, max);
    }

    private String truncate(String value, int max) {
        if (!StringUtils.hasText(value)) {
            return "";
        }
        String trimmed = value.trim();
        return trimmed.length() <= max ? trimmed : trimmed.substring(0, max);
    }

    /** Lấy phần đầu và phần cuối để bắt cả thông tin ở header (tên công ty, giới thiệu)
     *  và footer (điện thoại, email, địa chỉ, thành lập). Tránh bị cắt mất footer. */
    private String headTail(String value) {
        if (!StringUtils.hasText(value)) {
            return "";
        }
        String trimmed = value.trim();
        if (trimmed.length() <= HEAD_TAIL_CHARS * 2) {
            return trimmed;
        }
        String head = trimmed.substring(0, HEAD_TAIL_CHARS);
        String tail = trimmed.substring(trimmed.length() - HEAD_TAIL_CHARS);
        return head + "\n\n... [nội dung giữa bị bỏ qua] ...\n\n" + tail;
    }

    private String fallback(String primary, String backup) {
        if (StringUtils.hasText(primary)) {
            return primary.trim();
        }
        return StringUtils.hasText(backup) ? backup.trim() : "";
    }

    /** Trích xuất số điện thoại VN từ Markdown (liên kết tel:, chữ hotline, số 0xxxxxxxxx). */
    private String extractPhone(String markdown) {
        if (!StringUtils.hasText(markdown)) {
            return "";
        }
        // 1) tel:0904...
        Matcher m = Pattern.compile("tel:(?<num>[0-9][0-9 .\\-]{7,12}[0-9])", Pattern.CASE_INSENSITIVE).matcher(markdown);
        if (m.find()) {
            return normalizePhone(m.group("num"));
        }
        // 2) hotline/phone 0xxxxxxxxx (có thể cách bằng khoảng trắng / gạch ngang)
        m = Pattern.compile("(?:hotline|phone|điện thoại|liên hệ)[^\\n]{0,40}?([0-9][0-9 .\\-]{7,12}[0-9])", Pattern.CASE_INSENSITIVE).matcher(markdown);
        if (m.find()) {
            return normalizePhone(m.group(1));
        }
        // 3) standalone 0xxxxxxxxx (có thể cách bằng khoảng trắng / gạch ngang)
        m = Pattern.compile("\\b([0-9][0-9 .\\-]{7,12}[0-9])\\b").matcher(markdown);
        while (m.find()) {
            String normalized = normalizePhone(m.group(1));
            if (normalized.length() >= 9) {
                return normalized;
            }
        }
        return "";
    }

    /** Chuẩn hóa số điện thoại: chỉ giữ chữ số, bỏ dấu cách/gạch ngang/chấm. */
    private String normalizePhone(String raw) {
        if (!StringUtils.hasText(raw)) {
            return "";
        }
        return raw.replaceAll("[^0-9+]", "");
    }

    /** Trích xuất tối đa 3 email từ Markdown (mailto:, @domain) và chuẩn hóa ngăn cách bằng ", ". */
    private String extractEmail(String markdown) {
        if (!StringUtils.hasText(markdown)) {
            return "";
        }
        java.util.Set<String> emails = new java.util.LinkedHashSet<>();
        Matcher m = Pattern.compile("mailto:(?<addr>[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,})", Pattern.CASE_INSENSITIVE).matcher(markdown);
        while (m.find() && emails.size() < 3) {
            emails.add(m.group("addr").toLowerCase(Locale.ROOT));
        }
        m = Pattern.compile("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}").matcher(markdown);
        while (m.find() && emails.size() < 3) {
            String found = m.group().toLowerCase(Locale.ROOT);
            if (!found.endsWith(".png") && !found.endsWith(".jpg") && !found.endsWith(".webp") && !found.endsWith(".svg")) {
                emails.add(found);
            }
        }
        return String.join(", ", emails);
    }

    /** Ưu tiên logo do AI tìm được, sau đó ảnh có chữ "logo" trong Markdown,
     *  cuối cùng là favicon của tên miền để hồ sơ công ty luôn có ảnh đại diện. */
    private String resolveLogo(String aiLogo, String markdown, String pageUrl) {
        String candidate = normalizeHttpUrl(aiLogo);
        if (StringUtils.hasText(candidate)) {
            return candidate;
        }
        if (StringUtils.hasText(markdown)) {
            Matcher m = Pattern.compile(
                    "!\\[[^\\]]*logo[^\\]]*\\]\\((https?://[^)\\s]+)",
                    Pattern.CASE_INSENSITIVE).matcher(markdown);
            if (m.find()) {
                return normalizeHttpUrl(m.group(1));
            }
            m = Pattern.compile(
                    "!\\[[^\\]]*\\]\\((https?://[^)\\s]*logo[^)\\s]*)",
                    Pattern.CASE_INSENSITIVE).matcher(markdown);
            if (m.find()) {
                return normalizeHttpUrl(m.group(1));
            }
        }
        try {
            String host = URI.create(pageUrl).getHost();
            if (StringUtils.hasText(host)) {
                return "https://www.google.com/s2/favicons?domain=" + host + "&sz=128";
            }
        } catch (Exception ignored) {
            // URL không hợp lệ -> không có logo
        }
        return "";
    }

    private String normalizeHttpUrl(String value) {
        if (!StringUtils.hasText(value)) {
            return "";
        }
        String trimmed = value.trim();
        if (trimmed.startsWith("//")) {
            trimmed = "https:" + trimmed;
        }
        return trimmed.matches("(?i)^https?://.+") ? trimmed : "";
    }

    /** Nếu trang chủ không có số điện thoại, thử crawl thêm trang liên hệ phổ biến
     *  (/lien-he, /contact...) để lấy hotline từ footer. Chỉ gọi tối đa 1 trang để tránh timeout. */
    private String tryExtractPhoneFromContactPages(String baseUrl) {
        int tried = 0;
        for (String path : CONTACT_PATHS) {
            if (tried >= 1) {
                break;
            }
            try {
                URI contactUri = new URI(baseUrl).resolve(path);
                if (contactUri.toString().equalsIgnoreCase(baseUrl)) {
                    continue;
                }
                tried++;
                WebScraperService.ScrapedPage contact = webScraperService.scrape(contactUri.toString());
                String phone = extractPhone(contact.content());
                if (StringUtils.hasText(phone)) {
                    return phone;
                }
            } catch (Exception e) {
                // Trang liên hệ không tồn tại hoặc không đọc được -> bỏ qua
            }
        }
        return "";
    }
}
