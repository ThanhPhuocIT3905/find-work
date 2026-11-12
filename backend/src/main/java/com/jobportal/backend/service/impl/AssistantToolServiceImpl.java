package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.assistant.AssistantDtos;
import com.jobportal.backend.dto.response.*;
import com.jobportal.backend.entity.*;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.SeekerProfileRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.text.Normalizer;
import java.text.NumberFormat;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class AssistantToolServiceImpl implements AssistantToolService {

    private static final int MAX_JOBS = 6;
    private static final DateTimeFormatter DATE_FORMAT =
            DateTimeFormatter.ofPattern("dd/MM/yyyy").withZone(ZoneId.of("Asia/Ho_Chi_Minh"));

    private static final Pattern SALARY_PATTERN = Pattern.compile(
            "(\\d{1,3}(?:[.,]\\d{1,2})?)\\s*(triệu|tr|m)\\b", Pattern.CASE_INSENSITIVE);
    private static final Pattern TOKEN_SPLIT = Pattern.compile("[^\\p{L}\\p{N}+#.]+");

    private static final List<Map.Entry<String, String[]>> LOCATIONS = List.of(
            Map.entry("Hồ Chí Minh", new String[]{"hồ chí minh", "ho chi minh", "hcm", "tphcm", "sài gòn", "sai gon"}),
            Map.entry("Hà Nội", new String[]{"hà nội", "ha noi", "hanoi"}),
            Map.entry("Đà Nẵng", new String[]{"đà nẵng", "da nang", "danang"}),
            Map.entry("Hải Phòng", new String[]{"hải phòng", "hai phong"}),
            Map.entry("Cần Thơ", new String[]{"cần thơ", "can tho"}),
            Map.entry("Bình Dương", new String[]{"bình dương", "binh duong"}),
            Map.entry("Đồng Nai", new String[]{"đồng nai", "dong nai"}),
            Map.entry("Khánh Hòa", new String[]{"khánh hòa", "khanh hoa", "nha trang"}),
            Map.entry("Hưng Yên", new String[]{"hưng yên", "hung yen"}),
            Map.entry("Thái Nguyên", new String[]{"thái nguyên", "thai nguyen"}),
            Map.entry("Bắc Ninh", new String[]{"bắc ninh", "bac ninh"}),
            Map.entry("Quảng Ninh", new String[]{"quảng ninh", "quang ninh"}),
            Map.entry("Thanh Hóa", new String[]{"thanh hóa", "thanh hoa"}),
            Map.entry("Nghệ An", new String[]{"nghệ an", "nghe an"}),
            Map.entry("Huế", new String[]{"huế", "hue", "thừa thiên huế"})
    );

    private static final Set<String> STOPWORDS = Set.copyOf(List.of(
            "tôi", "toi", "mình", "minh", "em", "anh", "chi", "chị", "ban", "bạn",
            "tìm", "tim", "giúp", "giup", "hộ", "ho", "với", "voi", "cho", "của", "cua",
            "việc", "viec", "làm", "lam", "công", "cong", "tuyển", "tuyen", "dụng", "dung",
            "vị", "vi", "trí", "tri", "có", "co", "không", "khong", "yêu", "yeu", "cầu", "cau",
            "kinh", "nghiệm", "nghiem", "lương", "luong", "từ", "tu", "trên", "tren",
            "tại", "tai", "ở", "o", "và", "va", "hoặc", "hoac", "muốn", "muon", "cần", "can",
            "nên", "nen", "ứng", "ung", "hồ", "sơ", "so", "nào", "nao", "gì", "gi",
            "những", "nhung", "các", "cac", "một", "mot", "về", "ve", "được", "duoc",
            "phù", "phu", "hợp", "hop", "mới", "moi", "nhất", "nhat", "hiện", "hien",
            "giờ", "gio", "nay", "đây", "day", "hãy", "hay", "vui", "lòng", "long",
            "thời", "thoi", "gian", "bán", "ban", "thực", "thuc", "tập", "tap",
            "remote", "hybrid", "fulltime", "full", "time", "parttime", "part",
            "triệu", "trieu", "tr", "vnd", "đồng", "dong", "tháng", "thang",
            "đang", "dang", "sẽ", "se", "đã", "da", "rồi", "roi", "thì", "thi", "mà", "ma",
            "ra", "vào", "vao", "lên", "len", "xuống", "xuong", "rất", "rat", "quá", "qua"
    ));

    private final JobService jobService;
    private final ApplicationService applicationService;
    private final CvService cvService;
    private final AdminService adminService;
    private final SeekerProfileRepository seekerProfileRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;

    // =====================================================================
    // Capability
    // =====================================================================

    @Override
    public Capability capability(User user, String normalizedMessage) {
        if (!looksLikeCapabilityQuestion(normalizedMessage)) {
            return new Capability(false, "", List.of(), List.of());
        }
        return switch (user.getRole()) {
            case ROLE_CANDIDATE -> new Capability(true, """
                    Mình là trợ lý của FindWork, tập trung vào việc giúp bạn **hoàn thành việc làm hồ sơ và tìm việc**:

                    - **Tìm việc**: lọc theo vị trí, địa điểm, mức lương — kết quả lấy từ tin đang tuyển thật.
                    - **CV**: đọc CV hiện tại, gợi ý nội dung, đánh giá chuẩn ATS và so khớp với JD.
                    - **Ứng tuyển**: tra cứu trạng thái đơn và giải thích bước tiếp theo.
                    - **Phỏng vấn & nghề nghiệp**: luyện câu hỏi, gợi ý kỹ năng còn thiếu và lộ trình học.

                    Bạn muốn bắt đầu từ việc nào?
                    """, candidateActions(), candidateSuggestions());
            case ROLE_RECRUITER -> new Capability(true, """
                    Mình hỗ trợ nhà tuyển dụng **ra quyết định và xử lý công việc tuyển dụng**:

                    - **Tạo JD**: soạn mô tả, yêu cầu và quyền lợi cho vị trí mới.
                    - **Ứng viên**: xem số lượng, trạng thái và gợi ý sàng lọc hồ sơ phù hợp.
                    - **Thống kê**: tin nào nhiều ứng viên, tin nào chưa có hồ sơ, hồ sơ mới trong 7 ngày.
                    - **Phỏng vấn**: tạo bộ câu hỏi theo vị trí và cấp bậc.

                    Bạn cần hỗ trợ phần nào trước?
                    """, recruiterActions(), recruiterSuggestions());
            case ROLE_ADMIN -> new Capability(true, """
                    Mình hỗ trợ quản trị viên **tra cứu và tổng hợp dữ liệu được phân quyền**:

                    - **Thống kê tuyển dụng**: tin đang tuyển, tin đã đóng, đơn ứng tuyển, hồ sơ chờ xử lý.
                    - **Người dùng & doanh nghiệp**: số ứng viên, nhà tuyển dụng, tài khoản bị khóa.
                    - **Ngành nghề**: nhóm ngành có nhu cầu tuyển dụng cao nhất.
                    - **Kiểm tra**: tin sắp hết hạn hoặc cần rà soát.

                    Mình không tự khóa tài khoản hay xóa tin — các thao tác đó cần bạn xác nhận trong trang quản trị.
                    """, adminActions(), adminSuggestions());
        };
    }

    private boolean looksLikeCapabilityQuestion(String normalized) {
        return normalized.contains("co the lam gi") || normalized.contains("giup duoc gi")
                || normalized.contains("giup gi") || normalized.contains("ho tro gi")
                || normalized.contains("lam duoc gi") || normalized.contains("chuc nang")
                || normalized.contains("tinh nang") || normalized.contains("ban la ai")
                || normalized.contains("gioi thieu ve ban") || normalized.contains("huong dan su dung")
                || normalized.equals("help") || normalized.contains("help toi");
    }

    // =====================================================================
    // Collect
    // =====================================================================

    @Override
    public ToolContext collect(User user, Principal principal, String message, String normalizedMessage) {
        return switch (user.getRole()) {
            case ROLE_CANDIDATE -> candidateContext(user, principal, message, normalizedMessage);
            case ROLE_RECRUITER -> recruiterContext(principal, normalizedMessage);
            case ROLE_ADMIN -> adminContext(normalizedMessage);
        };
    }

    private ToolContext candidateContext(User user, Principal principal, String message, String normalized) {
        StringBuilder facts = new StringBuilder();
        List<AssistantDtos.JobCard> cards = new ArrayList<>();
        List<AssistantDtos.ActionLink> actions = new ArrayList<>();
        List<String> suggestions = new ArrayList<>(candidateSuggestions());

        SeekerProfile profile = seekerProfileRepository.findByUserId(user.getId()).orElse(null);
        List<CvSummaryResponse> cvSummaries = List.of();
        CvResponse cv = null;
        try {
            cvSummaries = cvService.list(principal);
            if (!cvSummaries.isEmpty()) {
                cv = cvService.get(cvSummaries.get(0).id(), principal);
            }
        } catch (Exception ex) {
            log.warn("Assistant không đọc được CV: {}", ex.getMessage());
        }

        facts.append("\n## Hồ sơ ứng viên\n")
                .append("- Họ tên: ").append(user.getFullName()).append("\n")
                .append("- Tiêu đề hồ sơ: ").append(text(profile != null ? profile.getTitle() : "")).append("\n")
                .append("- Giới thiệu: ").append(truncate(text(profile != null ? profile.getBio() : ""), 600)).append("\n")
                .append("- Kỹ năng hồ sơ: ").append(joinSkills(profile != null ? profile.getSkills() : null)).append("\n")
                .append("- Số CV: ").append(cvSummaries.size()).append("\n");
        if (cv != null) {
            facts.append("- CV gần nhất: ").append(text(cv.name()));
            if (StringUtils.hasText(cv.targetPosition())) {
                facts.append(" | vị trí mong muốn: ").append(cv.targetPosition());
            }
            facts.append("\n- Kỹ năng trong CV: ").append(cvSkills(cv)).append("\n");
            if (cv.personalInfo() != null && StringUtils.hasText(cv.personalInfo().summary())) {
                facts.append("- Tóm tắt trong CV: ").append(truncate(cv.personalInfo().summary(), 800)).append("\n");
            }
        }

        try {
            Page<ApplicationResponse> page = applicationService.getMyApplications(
                    principal, null, PageRequest.of(0, 6, Sort.by(Sort.Direction.DESC, "appliedAt")));
            facts.append("\n## Đơn ứng tuyển (").append(page.getTotalElements()).append(" tổng cộng)\n");
            if (page.getContent().isEmpty()) {
                facts.append("- Người dùng chưa ứng tuyển việc nào.\n");
            } else {
                for (ApplicationResponse application : page.getContent()) {
                    facts.append("- ").append(text(application.jobTitle()))
                            .append(" @ ").append(text(application.companyName()))
                            .append(" | trạng thái: ").append(statusLabel(application.status()))
                            .append(" | nộp: ").append(formatDate(application.appliedAt()))
                            .append("\n");
                }
            }
        } catch (Exception ex) {
            log.warn("Assistant không đọc được đơn ứng tuyển: {}", ex.getMessage());
        }

        boolean wantsJobs = looksLikeJobSearch(normalized);
        if (wantsJobs) {
            JobSearch result = searchJobs(message);
            facts.append("\n## Kết quả tìm việc thật từ FindWork");
            if (result.relaxed()) {
                facts.append(" (đã nới lỏng điều kiện vì kết quả ban đầu quá ít)");
            }
            facts.append("\n");
            if (result.jobs().isEmpty()) {
                facts.append("- Không tìm thấy tin đang tuyển phù hợp.\n");
            } else {
                for (JobResponse job : result.jobs()) {
                    facts.append(jobLine(job));
                    if (result.keywords().isEmpty()
                            || result.keywords().stream().anyMatch(keyword -> titleHasWord(job.title(), keyword))) {
                        cards.add(toCard(job));
                    }
                }
                facts.append("- Tổng số tin khớp bộ lọc: ").append(result.total()).append("\n");
            }
            actions.add(new AssistantDtos.ActionLink(
                    "Xem tất cả việc làm", result.browseUrl(), "primary"));
        }

        if (looksLikeCvRequest(normalized) && cv != null) {
            facts.append("\n## Nội dung CV gần nhất (chỉ đọc, không tự sửa)\n")
                    .append(truncate(cvToText(cv), 2500)).append("\n");
            actions.add(new AssistantDtos.ActionLink("Mở CV của tôi", "/cv", "secondary"));
        }
        if (looksLikeAtsRequest(normalized)) {
            actions.add(new AssistantDtos.ActionLink("Kiểm tra CV chuẩn ATS", "/tools/ats-check", "primary"));
        }
        if (looksLikeMatchingRequest(normalized)) {
            actions.add(new AssistantDtos.ActionLink("So khớp CV với việc làm", "/tools/cv-matching", "primary"));
        }
        if (looksLikeApplicationRequest(normalized)) {
            actions.add(new AssistantDtos.ActionLink(
                    "Theo dõi đơn ứng tuyển", "/candidate/applications", "primary"));
        }
        if (looksLikeInterviewRequest(normalized)) {
            actions.add(new AssistantDtos.ActionLink(
                    "Luyện phỏng vấn với AI", "/tools/interview-coach", "primary"));
        }
        if (looksLikeSkillRequest(normalized)) {
            actions.add(new AssistantDtos.ActionLink(
                    "Phân tích kỹ năng còn thiếu", "/tools/skill-gap", "primary"));
        }
        if (looksLikeCareerRequest(normalized)) {
            actions.add(new AssistantDtos.ActionLink(
                    "Tư vấn hướng nghiệp", "/tools/career-advisor", "secondary"));
        }
        if (actions.isEmpty()) {
            actions.add(new AssistantDtos.ActionLink("Tìm việc làm", "/jobs", "primary"));
            actions.add(new AssistantDtos.ActionLink("CV của tôi", "/cv", "secondary"));
        }

        // Gợi ý việc làm theo kỹ năng thật khi người dùng không chủ động tìm việc.
        if (!wantsJobs) {
            List<JobResponse> suggested = recommendBySkills(cv, profile, 3);
            if (!suggested.isEmpty()) {
                facts.append("\n## Việc làm đang tuyển phù hợp với kỹ năng của ứng viên\n");
                suggested.forEach(job -> facts.append(jobLine(job)));
            }
        }

        if (cv == null) {
            suggestions.set(0, "Tôi chưa có CV, nên bắt đầu thế nào?");
            actions.add(new AssistantDtos.ActionLink("Tạo CV mới", "/cv", "secondary"));
        }
        return new ToolContext(facts.toString(), cards, limit(actions, 4), limit(suggestions, 4));
    }

    private ToolContext recruiterContext(Principal principal, String normalized) {
        // Đọc trực tiếp để tránh ném lỗi "chưa có công ty" làm hỏng transaction của chat.
        // Các dữ liệu còn lại (tin, ứng viên) vẫn lấy qua JobService/ApplicationService.
        StringBuilder facts = new StringBuilder();
        List<AssistantDtos.ActionLink> actions = new ArrayList<>();
        List<String> suggestions = new ArrayList<>(recruiterSuggestions());

        Company company = principal == null ? null : currentCompany(principal);
        facts.append("\n## Doanh nghiệp\n");
        if (company == null) {
            facts.append("- Chưa tạo hồ sơ công ty.\n");
            actions.add(new AssistantDtos.ActionLink("Tạo hồ sơ công ty", "/recruiter/company", "primary"));
        } else {
            facts.append("- ").append(text(company.getName()));
            if (StringUtils.hasText(company.getIndustry())) {
                facts.append(" | ngành: ").append(company.getIndustry());
            }
            if (StringUtils.hasText(company.getLocation())) {
                facts.append(" | địa điểm: ").append(company.getLocation());
            }
            facts.append("\n");
        }

        List<JobResponse> jobs = List.of();
        if (company != null) {
            try {
                jobs = jobService.getMyCompanyJobs(principal, null, null,
                        PageRequest.of(0, 30, Sort.by(Sort.Direction.DESC, "createdAt"))).getContent();
            } catch (Exception ex) {
                log.warn("Assistant không đọc được tin tuyển dụng: {}", ex.getMessage());
            }
        }
        facts.append("\n## Tin tuyển dụng của bạn (").append(jobs.size()).append(")\n");
        if (jobs.isEmpty()) {
            facts.append("- Chưa có tin tuyển dụng nào.\n");
        } else {
            long totalApplications = jobs.stream()
                    .mapToLong(job -> job.applicationCount() == null ? 0 : job.applicationCount())
                    .sum();
            for (JobResponse job : jobs) {
                facts.append("- ").append(text(job.title()))
                        .append(" | trạng thái: ").append(job.status())
                        .append(" | ứng viên: ").append(job.applicationCount() == null ? 0 : job.applicationCount())
                        .append(" | hạn: ").append(job.deadline() == null ? "không giới hạn" : formatDate(job.deadline()))
                        .append("\n");
            }
            facts.append("- Tổng đơn ứng tuyển: ").append(totalApplications).append("\n");
        }

        // Hồ sơ gần đây: lấy qua ApplicationService cho các tin có ứng viên (tối đa 4 tin).
        List<JobResponse> withApplications = jobs.stream()
                .filter(job -> job.applicationCount() != null && job.applicationCount() > 0)
                .limit(4)
                .toList();
        List<ApplicationResponse> recent = new ArrayList<>();
        for (JobResponse job : withApplications) {
            try {
                Page<ApplicationResponse> page = applicationService.getJobApplications(
                        job.id(), null, null, principal, PageRequest.of(0, 5));
                recent.addAll(page.getContent());
            } catch (Exception ex) {
                log.warn("Assistant không đọc được ứng viên của tin {}: {}", job.title(), ex.getMessage());
            }
        }
        recent.sort(Comparator.comparing(ApplicationResponse::appliedAt,
                Comparator.nullsLast(Comparator.reverseOrder())));
        facts.append("\n## Hồ sơ ứng tuyển gần đây\n");
        if (recent.isEmpty()) {
            facts.append("- Chưa có hồ sơ ứng tuyển nào.\n");
        } else {
            recent.stream().limit(8).forEach(application -> facts.append("- ")
                    .append(text(application.candidateName()))
                    .append(" → ").append(text(application.jobTitle()))
                    .append(" | ").append(statusLabel(application.status()))
                    .append(" | ").append(formatDate(application.appliedAt()))
                    .append("\n"));
        }

        if (looksLikeJdRequest(normalized)) {
            actions.add(new AssistantDtos.ActionLink(
                    "Tạo JD bằng AI", "/recruiter/tools/ai-job-description", "primary"));
        }
        if (looksLikeTalentRequest(normalized)) {
            actions.add(new AssistantDtos.ActionLink(
                    "Tìm ứng viên phù hợp", "/recruiter/tools/talent-search", "primary"));
        }
        if (looksLikeScreeningRequest(normalized)) {
            actions.add(new AssistantDtos.ActionLink(
                    "Sàng lọc CV ứng viên", "/recruiter/tools/candidate-screening", "primary"));
        }
        if (looksLikeInterviewRequest(normalized)) {
            actions.add(new AssistantDtos.ActionLink(
                    "Tạo câu hỏi phỏng vấn", "/recruiter/tools/interview-generator", "primary"));
        }
        if (company == null) {
            actions.add(new AssistantDtos.ActionLink("Đăng tin tuyển dụng", "/recruiter/jobs/create", "secondary"));
        } else {
            actions.add(new AssistantDtos.ActionLink("Quản lý tin tuyển dụng", "/recruiter/jobs", "primary"));
            actions.add(new AssistantDtos.ActionLink("Đăng tin mới", "/recruiter/jobs/create", "secondary"));
        }
        return new ToolContext(facts.toString(), List.of(), limit(actions, 4), limit(suggestions, 4));
    }

    private ToolContext adminContext(String normalized) {
        StringBuilder facts = new StringBuilder();
        List<AssistantDtos.ActionLink> actions = new ArrayList<>(adminActions());
        List<String> suggestions = new ArrayList<>(adminSuggestions());

        try {
            AdminDashboardStats stats = adminService.getDashboardStats();
            facts.append("\n## Thống kê hệ thống\n")
                    .append("- Người dùng: ").append(stats.totalUsers())
                    .append(" (ứng viên ").append(stats.totalCandidates())
                    .append(", nhà tuyển dụng ").append(stats.totalRecruiters())
                    .append(", bị khóa ").append(stats.totalBannedUsers()).append(")\n")
                    .append("- Doanh nghiệp: ").append(stats.totalCompanies()).append("\n")
                    .append("- Tin tuyển dụng: ").append(stats.totalJobs())
                    .append(" | đang tuyển: ").append(stats.totalActiveJobs())
                    .append(" | đã đóng: ").append(stats.totalClosedJobs()).append("\n")
                    .append("- Đơn ứng tuyển: ").append(stats.totalApplications())
                    .append(" | chờ xử lý: ").append(stats.totalPendingApplications()).append("\n");
        } catch (Exception ex) {
            log.warn("Assistant không đọc được thống kê admin: {}", ex.getMessage());
            facts.append("\n## Thống kê hệ thống\n- Chưa lấy được số liệu lúc này.\n");
        }

        try {
            List<CategoryResponse> categories = jobService.getCategories().stream()
                    .sorted((a, b) -> Long.compare(b.jobCount(), a.jobCount()))
                    .limit(5)
                    .toList();
            if (!categories.isEmpty()) {
                facts.append("- Ngành có nhiều tin đang tuyển: ")
                        .append(String.join(", ", categories.stream()
                                .map(item -> item.name() + " (" + item.jobCount() + ")")
                                .toList()))
                        .append("\n");
            }
        } catch (Exception ex) {
            log.warn("Assistant không đọc được ngành nghề: {}", ex.getMessage());
        }

        if (normalized.contains("het han") || normalized.contains("sap het")
                || normalized.contains("deadline")) {
            try {
                Page<JobResponse> page = adminService.getAllJobs(null, JobStatus.ACTIVE, null,
                        PageRequest.of(0, 8, Sort.by(Sort.Direction.ASC, "deadline")));
                facts.append("\n## Tin đang tuyển gần hạn\n");
                if (page.getContent().isEmpty()) {
                    facts.append("- Không có tin nào.\n");
                } else {
                    page.getContent().stream()
                            .filter(job -> job.deadline() != null && job.deadline().isAfter(Instant.now()))
                            .limit(5)
                            .forEach(job -> facts.append("- ").append(text(job.title()))
                                    .append(" | ").append(text(job.company() != null ? job.company().name() : ""))
                                    .append(" | hạn: ").append(formatDate(job.deadline())).append("\n"));
                }
                actions.add(0, new AssistantDtos.ActionLink("Xem tin tuyển dụng", "/admin/jobs", "primary"));
            } catch (Exception ex) {
                log.warn("Assistant không đọc được tin sắp hết hạn: {}", ex.getMessage());
            }
        }
        return new ToolContext(facts.toString(), List.of(), limit(actions, 4), limit(suggestions, 4));
    }

    // =====================================================================
    // Tìm việc qua JobService
    // =====================================================================

    private JobSearch searchJobs(String message) {
        String normalized = normalize(message);
        String location = detectLocation(normalized);
        JobType jobType = detectJobType(normalized);
        Integer minSalary = detectMinSalary(message, normalized);
        List<String> keywords = extractKeywords(message);

        boolean relaxed = false;
        Page<JobResponse> page = queryJobs(keywords, location, jobType, minSalary);
        if (page.getContent().isEmpty() && (jobType != null || minSalary != null)) {
            page = queryJobs(keywords, location, null, null);
            relaxed = !page.getContent().isEmpty();
        }
        if (page.getContent().isEmpty() && !keywords.isEmpty()) {
            page = queryJobs(List.of(), location, null, null);
            relaxed = !page.getContent().isEmpty() || relaxed;
        }
        if (page.getContent().isEmpty()) {
            page = queryJobs(List.of(), null, null, null);
            relaxed = true;
        }
        return new JobSearch(page.getContent(), relaxed, page.getTotalElements(), keywords,
                browseUrl(keywords, location, jobType, minSalary));
    }

    private Page<JobResponse> queryJobs(List<String> keywords, String location,
                                        JobType jobType, Integer minSalary) {
        PageRequest pageable = PageRequest.of(0, MAX_JOBS, Sort.by(Sort.Direction.DESC, "createdAt"));
        if (keywords.isEmpty()) {
            return jobService.searchJobs(null, location, null, jobType, minSalary, null, null, pageable);
        }
        // Gọi JobService cho từng từ khóa rồi hợp nhất để giữ hành vi OR như tìm kiếm công khai.
        Map<UUID, JobResponse> merged = new LinkedHashMap<>();
        long total = 0;
        for (String keyword : keywords.stream().limit(2).toList()) {
            Page<JobResponse> page = jobService.searchJobs(
                    keyword, location, null, jobType, minSalary, null, null, pageable);
            total = Math.max(total, page.getTotalElements());
            page.getContent().forEach(job -> merged.putIfAbsent(job.id(), job));
        }
        List<JobResponse> content = merged.values().stream()
                .sorted(Comparator.comparing(JobResponse::createdAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(MAX_JOBS)
                .toList();
        return new org.springframework.data.domain.PageImpl<>(content, pageable, total);
    }

    private List<JobResponse> recommendBySkills(CvResponse cv, SeekerProfile profile, int limit) {
        Set<String> skills = new LinkedHashSet<>();
        if (cv != null && cv.skills() != null) {
            cv.skills().stream().map(CvResponse.CvSkillResponse::name)
                    .filter(StringUtils::hasText).map(String::trim).forEach(skills::add);
        }
        if (profile != null && profile.getSkills() != null) {
            profile.getSkills().stream().filter(StringUtils::hasText).map(String::trim).forEach(skills::add);
        }
        if (skills.isEmpty()) {
            return List.of();
        }
        Page<JobResponse> page = jobService.searchJobs(null, null, null, null, null, null, null,
                PageRequest.of(0, 60, Sort.by(Sort.Direction.DESC, "createdAt")));
        record Scored(JobResponse job, int score) {
        }
        String target = cv != null ? text(cv.targetPosition()) : "";
        return page.getContent().stream()
                .map(job -> {
                    String haystack = normalize(text(job.title()) + " " + text(job.category()) + " "
                            + joinSkills(job.skills()));
                    int score = (int) skills.stream()
                            .filter(skill -> haystack.contains(normalize(skill)))
                            .count();
                    if (StringUtils.hasText(target) && haystack.contains(normalize(target))) {
                        score += 2;
                    }
                    return new Scored(job, score);
                })
                .filter(item -> item.score() > 0)
                .sorted((a, b) -> Integer.compare(b.score(), a.score()))
                .limit(limit)
                .map(Scored::job)
                .toList();
    }

    // =====================================================================
    // Actions & suggestions
    // =====================================================================

    private List<AssistantDtos.ActionLink> candidateActions() {
        return List.of(
                new AssistantDtos.ActionLink("Tìm việc làm", "/jobs", "primary"),
                new AssistantDtos.ActionLink("CV & ATS", "/tools/ats-check", "secondary"),
                new AssistantDtos.ActionLink("Đơn ứng tuyển", "/candidate/applications", "secondary"),
                new AssistantDtos.ActionLink("Luyện phỏng vấn", "/tools/interview-coach", "secondary")
        );
    }

    private List<AssistantDtos.ActionLink> recruiterActions() {
        return List.of(
                new AssistantDtos.ActionLink("Quản lý tin tuyển dụng", "/recruiter/jobs", "primary"),
                new AssistantDtos.ActionLink("Tạo JD bằng AI", "/recruiter/tools/ai-job-description", "secondary"),
                new AssistantDtos.ActionLink("Sàng lọc ứng viên", "/recruiter/tools/candidate-screening", "secondary"),
                new AssistantDtos.ActionLink("Tạo câu hỏi phỏng vấn", "/recruiter/tools/interview-generator", "secondary")
        );
    }

    private List<AssistantDtos.ActionLink> adminActions() {
        return List.of(
                new AssistantDtos.ActionLink("Bảng điều khiển", "/admin/dashboard", "primary"),
                new AssistantDtos.ActionLink("Quản lý tin tuyển dụng", "/admin/jobs", "secondary"),
                new AssistantDtos.ActionLink("Quản lý người dùng", "/admin/users", "secondary"),
                new AssistantDtos.ActionLink("Quản lý doanh nghiệp", "/admin/companies", "secondary")
        );
    }

    private List<String> candidateSuggestions() {
        return List.of(
                "Tìm việc phù hợp với kỹ năng của tôi",
                "CV của tôi đã chuẩn ATS chưa?",
                "Đơn ứng tuyển gần đây của tôi thế nào?",
                "Luyện phỏng vấn cho vị trí tôi đang ứng tuyển"
        );
    }

    private List<String> recruiterSuggestions() {
        return List.of(
                "Tin nào của tôi có nhiều ứng viên nhất?",
                "Tạo JD cho vị trí Backend Developer",
                "Có bao nhiêu hồ sơ mới trong 7 ngày qua?",
                "Tạo 5 câu hỏi phỏng vấn cho vị trí Java"
        );
    }

    private List<String> adminSuggestions() {
        return List.of(
                "Thống kê tuyển dụng hiện nay",
                "Ngành nào đang tuyển nhiều nhất?",
                "Có bao nhiêu tin sắp hết hạn?",
                "Số lượng ứng viên và nhà tuyển dụng"
        );
    }

    // =====================================================================
    // Intent detection
    // =====================================================================

    private boolean looksLikeJobSearch(String normalized) {
        return normalized.contains("tim viec") || normalized.contains("viec lam")
                || normalized.contains("tuyen dung") || normalized.contains("vi tri")
                || normalized.contains("co viec") || normalized.contains("job")
                || (normalized.contains("luong") && normalized.contains("trieu"));
    }

    private boolean looksLikeCvRequest(String normalized) {
        return normalized.contains("cv") || normalized.contains("so yeu ly lich")
                || normalized.contains("gioi thieu ban than");
    }

    private boolean looksLikeAtsRequest(String normalized) {
        return normalized.contains("ats") || normalized.contains("chuan hoa cv");
    }

    private boolean looksLikeMatchingRequest(String normalized) {
        return normalized.contains("matching") || normalized.contains("so khop")
                || normalized.contains("phu hop voi cong viec") || normalized.contains("do phu hop");
    }

    private boolean looksLikeApplicationRequest(String normalized) {
        return normalized.contains("ung tuyen") || normalized.contains("trang thai")
                || normalized.contains("da nop") || normalized.contains("don cua toi");
    }

    private boolean looksLikeInterviewRequest(String normalized) {
        return normalized.contains("phong van") || normalized.contains("interview");
    }

    private boolean looksLikeSkillRequest(String normalized) {
        return normalized.contains("ky nang") || normalized.contains("skill")
                || normalized.contains("nen hoc gi") || normalized.contains("lo trinh");
    }

    private boolean looksLikeCareerRequest(String normalized) {
        return normalized.contains("nghe nghiep") || normalized.contains("huong nghiep")
                || normalized.contains("chuyen nganh") || normalized.contains("nen lam nghe");
    }

    private boolean looksLikeJdRequest(String normalized) {
        return normalized.contains("jd") || normalized.contains("mo ta cong viec")
                || normalized.contains("viet tin") || normalized.contains("dang tin");
    }

    private boolean looksLikeTalentRequest(String normalized) {
        return normalized.contains("tim ung vien") || normalized.contains("talent");
    }

    private boolean looksLikeScreeningRequest(String normalized) {
        return normalized.contains("sang loc") || normalized.contains("danh gia cv")
                || normalized.contains("loc ho so");
    }

    private Company currentCompany(Principal principal) {
        return companyRepository.findByUserId(currentUserId(principal)).orElse(null);
    }

    private UUID currentUserId(Principal principal) {
        if (principal == null || !StringUtils.hasText(principal.getName())) {
            throw new IllegalStateException("Không xác định được người dùng");
        }
        return userRepository.findByEmail(principal.getName())
                .map(User::getId)
                .orElseThrow(() -> new IllegalStateException("Không tìm thấy người dùng"));
    }

    // =====================================================================
    // Formatting
    // =====================================================================

    private AssistantDtos.JobCard toCard(JobResponse job) {
        return new AssistantDtos.JobCard(
                job.id(),
                job.title(),
                job.company() != null ? job.company().name() : "",
                text(job.location()),
                salaryLabel(job),
                jobTypeLabel(job.jobType()),
                "/jobs/" + job.id()
        );
    }

    private String jobLine(JobResponse job) {
        return "- " + text(job.title()) + " | "
                + (job.company() != null ? text(job.company().name()) : "") + " | "
                + text(job.location()) + " | " + salaryLabel(job) + " | "
                + jobTypeLabel(job.jobType()) + " | kỹ năng: " + joinSkills(job.skills()) + "\n";
    }

    private String salaryLabel(JobResponse job) {
        if (Boolean.TRUE.equals(job.isNegotiable())
                || (job.salaryMin() == null && job.salaryMax() == null)) {
            return "Thỏa thuận";
        }
        NumberFormat format = NumberFormat.getInstance(new Locale("vi", "VN"));
        if (job.salaryMin() != null && job.salaryMax() != null) {
            return format.format(job.salaryMin()) + " – " + format.format(job.salaryMax()) + " VNĐ";
        }
        Integer value = job.salaryMin() != null ? job.salaryMin() : job.salaryMax();
        return format.format(value) + " VNĐ";
    }

    private String jobTypeLabel(JobType jobType) {
        if (jobType == null) {
            return "Không xác định";
        }
        return switch (jobType) {
            case FULL_TIME -> "Toàn thời gian";
            case PART_TIME -> "Bán thời gian";
            case REMOTE -> "Làm từ xa";
            case HYBRID -> "Hybrid";
            case INTERNSHIP -> "Thực tập";
        };
    }

    private String statusLabel(ApplicationStatus status) {
        return switch (status) {
            case APPLIED -> "Đã nộp";
            case REVIEWING -> "Đang xem xét";
            case SHORTLISTED -> "Vào danh sách ngắn";
            case ACCEPTED -> "Đã chấp nhận";
            case REJECTED -> "Từ chối";
        };
    }

    private String detectLocation(String normalized) {
        for (Map.Entry<String, String[]> entry : LOCATIONS) {
            for (String alias : entry.getValue()) {
                if (normalized.contains(alias)) {
                    return entry.getKey();
                }
            }
        }
        return null;
    }

    private JobType detectJobType(String normalized) {
        if (normalized.contains("remote") || normalized.contains("tu xa")) {
            return JobType.REMOTE;
        }
        if (normalized.contains("part time") || normalized.contains("parttime")
                || normalized.contains("ban thoi gian")) {
            return JobType.PART_TIME;
        }
        if (normalized.contains("thuc tap") || normalized.contains("intern")) {
            return JobType.INTERNSHIP;
        }
        if (normalized.contains("hybrid")) {
            return JobType.HYBRID;
        }
        if (normalized.contains("toan thoi gian") || normalized.contains("full time")) {
            return JobType.FULL_TIME;
        }
        return null;
    }

    private Integer detectMinSalary(String message, String normalized) {
        if (normalized.contains("duoi") || normalized.contains("toi da") || normalized.contains("max")) {
            return null;
        }
        Matcher matcher = SALARY_PATTERN.matcher(message.toLowerCase(Locale.ROOT));
        if (!matcher.find()) {
            return null;
        }
        try {
            double millions = Double.parseDouble(matcher.group(1).replace(',', '.'));
            int value = (int) Math.round(millions * 1_000_000d);
            return value > 0 && value <= 1_000_000_000 ? value : null;
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private List<String> extractKeywords(String message) {
        String cleaned = message;
        for (Map.Entry<String, String[]> entry : LOCATIONS) {
            for (String alias : entry.getValue()) {
                cleaned = cleaned.replaceAll("(?iu)" + Pattern.quote(alias), " ");
            }
        }
        cleaned = SALARY_PATTERN.matcher(cleaned).replaceAll(" ");
        cleaned = cleaned.replaceAll(
                "(?iu)(remote|hybrid|full\\s*time|part\\s*time|thực tập|intern|toàn thời gian|bán thời gian|làm từ xa)",
                " ");
        List<String> tokens = new ArrayList<>();
        for (String token : TOKEN_SPLIT.split(cleaned)) {
            String lower = token.toLowerCase(Locale.ROOT);
            if (lower.length() < 2 || STOPWORDS.contains(lower) || STOPWORDS.contains(normalize(lower))) {
                continue;
            }
            if (lower.chars().allMatch(Character::isDigit) || tokens.contains(lower)) {
                continue;
            }
            tokens.add(lower);
            if (tokens.size() >= 4) {
                break;
            }
        }
        return tokens;
    }

    private String browseUrl(List<String> keywords, String location, JobType jobType, Integer minSalary) {
        List<String> params = new ArrayList<>();
        if (!keywords.isEmpty()) {
            params.add("keyword=" + urlEncode(String.join(" ", keywords)));
        }
        if (StringUtils.hasText(location)) {
            params.add("location=" + urlEncode(location));
        }
        if (jobType != null) {
            params.add("jobType=" + jobType.name());
        }
        if (minSalary != null) {
            params.add("minSalary=" + minSalary);
        }
        return params.isEmpty() ? "/jobs" : "/jobs?" + String.join("&", params);
    }

    private String cvToText(CvResponse cv) {
        StringBuilder sb = new StringBuilder();
        if (cv.personalInfo() != null) {
            sb.append("Họ tên: ").append(text(cv.personalInfo().fullName())).append("\n")
                    .append("Vị trí mong muốn: ").append(text(cv.personalInfo().desiredPosition())).append("\n")
                    .append("Giới thiệu: ").append(text(cv.personalInfo().summary())).append("\n");
        }
        if (cv.experiences() != null) {
            cv.experiences().forEach(item -> sb.append("- ")
                    .append(text(item.position())).append(" tại ").append(text(item.company()))
                    .append(": ").append(truncate(text(item.description()), 300)).append("\n"));
        }
        if (cv.educations() != null) {
            cv.educations().forEach(item -> sb.append("- Học vấn: ")
                    .append(text(item.school())).append(" - ").append(text(item.degree()))
                    .append(" ").append(text(item.major())).append("\n"));
        }
        if (cv.projects() != null) {
            cv.projects().forEach(item -> sb.append("- Dự án: ")
                    .append(text(item.name())).append(" - ").append(text(item.role()))
                    .append(": ").append(truncate(text(item.description()), 250)).append("\n"));
        }
        sb.append("Kỹ năng: ").append(cvSkills(cv)).append("\n");
        return sb.toString();
    }

    private String cvSkills(CvResponse cv) {
        if (cv.skills() == null || cv.skills().isEmpty()) {
            return "chưa có";
        }
        return cv.skills().stream().map(CvResponse.CvSkillResponse::name)
                .filter(StringUtils::hasText).limit(20)
                .reduce((a, b) -> a + ", " + b).orElse("chưa có");
    }

    private String joinSkills(List<String> skills) {
        if (skills == null || skills.isEmpty()) {
            return "chưa có";
        }
        return String.join(", ", skills.stream().filter(StringUtils::hasText).limit(20).toList());
    }

    private String formatDate(Instant value) {
        return value == null ? "không rõ" : DATE_FORMAT.format(value);
    }

    private boolean titleHasWord(String title, String keyword) {
        String normalizedKeyword = normalize(keyword);
        if (normalizedKeyword.length() < 2) {
            return false;
        }
        for (String word : normalize(title).split("[^\\p{L}\\p{N}+#.]+")) {
            if (word.equals(normalizedKeyword)
                    || (normalizedKeyword.length() >= 3 && word.startsWith(normalizedKeyword))) {
                return true;
            }
        }
        return false;
    }

    private String text(String value) {
        return value == null ? "" : value;
    }

    private String truncate(String value, int max) {
        if (value == null) {
            return "";
        }
        return value.length() <= max ? value : value.substring(0, max) + "…";
    }

    private <T> List<T> limit(List<T> values, int max) {
        return values.size() <= max ? values : values.subList(0, max);
    }

    private String normalize(String value) {
        if (value == null) {
            return "";
        }
        String noMarks = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .replace('đ', 'd').replace('Đ', 'D');
        return noMarks.toLowerCase(Locale.ROOT);
    }

    private String urlEncode(String value) {
        return java.net.URLEncoder.encode(value, java.nio.charset.StandardCharsets.UTF_8);
    }

    private record JobSearch(List<JobResponse> jobs, boolean relaxed, long total,
                             List<String> keywords, String browseUrl) {
    }
}
