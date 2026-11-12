package com.jobportal.backend.service.impl;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import com.jobportal.backend.dto.request.*;
import com.jobportal.backend.dto.response.*;
import com.jobportal.backend.entity.*;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.CvRepository;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.AiClient;
import com.jobportal.backend.service.CvAiService;
import com.jobportal.backend.service.WebScraperService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class CvAiServiceImpl implements CvAiService {

    private static final String SYSTEM_PROMPT = """
            Bạn là chuyên gia viết CV và tư vấn tuyển dụng tại Việt Nam.
            Hãy viết bằng tiếng Việt, giọng văn chuyên nghiệp, ngắn gọn, rõ ràng, có số liệu khi có thể.
            QUAN TRỌNG: Không bịa ra kinh nghiệm làm việc, kỹ năng, bằng cấp, chứng chỉ hoặc thành tích nào mà người dùng không cung cấp trong CV. Chỉ sử dụng thông tin thực tế có trong hồ sơ.
            Nếu CV trống hoặc ít thông tin, hãy viết thư dựa trên vị trí ứng tuyển và mô tả công việc, không giả mạo chi tiết cá nhân.
            Chỉ trả về nội dung người dùng cần, không thêm lời chào hay giải thích dài dòng.
            """;

    private static final String JSON_SYSTEM_PROMPT = """
            Bạn là chuyên gia phân tích CV và tuyển dụng tại Việt Nam.
            Chỉ trả về MỘT đối tượng JSON hợp lệ, không bọc trong markdown, không thêm chữ nào ngoài JSON.
            Toàn bộ nội dung bằng tiếng Việt.
            """;

    private final AiClient aiClient;
    private final CvRepository cvRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final WebScraperService webScraperService;
    private final TransactionTemplate transactionTemplate;
    private final ObjectMapper objectMapper;

    @Override
    public AiStatusResponse status() {
        return new AiStatusResponse(
                aiClient.isConfigured(),
                aiClient.primaryModel(),
                aiClient.lightModel()
        );
    }

    @Override
    public AiTextResponse generate(AiGenerateRequest request) {
        String prompt = buildGeneratePrompt(request);
        AiClient.AiResult result = aiClient.complete(SYSTEM_PROMPT, prompt, false);
        return new AiTextResponse(result.content(), result.provider());
    }

    @Override
    public AiTextResponse improve(AiImproveRequest request) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("Hãy viết lại nội dung CV sau chuyên nghiệp hơn, sửa lỗi chính tả và ngữ pháp, ")
                .append("giữ nguyên ý nghĩa, làm nổi bật kết quả và trách nhiệm. Trả về duy nhất nội dung đã cải thiện.\n");
        if (StringUtils.hasText(request.targetPosition())) {
            prompt.append("Vị trí ứng tuyển: ").append(request.targetPosition()).append("\n");
        }
        if (StringUtils.hasText(request.field())) {
            prompt.append("Phần CV: ").append(request.field()).append("\n");
        }
        prompt.append("\nNội dung gốc:\n").append(request.content());
        if (StringUtils.hasText(request.jobDescription())) {
            prompt.append("\n\nMô tả công việc tham khảo:\n").append(truncate(request.jobDescription(), 4000));
        }
        AiClient.AiResult result = aiClient.complete(SYSTEM_PROMPT, prompt.toString(), true);
        return new AiTextResponse(result.content(), result.provider());
    }

    @Override
    public CvAiAnalysisResponse analyze(AiAnalyzeRequest request, Principal principal) {
        CvText cv = transactionTemplate.execute(
                status -> resolveCv(request.cvId(), request.cvText(), request.targetPosition(), principal));
        String jobDescription = resolveJobDescription(request.jobDescription(), request.jobId(), request.jobUrl());

        String prompt = """
                Phân tích CV dưới đây theo chuẩn ATS và mức độ phù hợp với vị trí ứng tuyển.
                Trả về JSON với cấu trúc:
                {
                  "score": <số nguyên 0-100>,
                  "strengths": ["điểm mạnh"],
                  "missingKeywords": ["từ khóa còn thiếu so với JD"],
                  "suggestions": ["gợi ý cải thiện cụ thể"],
                  "summary": "nhận xét tổng quan 2-3 câu"
                }
                Nếu không có JD, hãy đánh giá CV theo vị trí mục tiêu của CV.

                Vị trí mục tiêu: %s

                Nội dung CV:
                %s
                """.formatted(
                cv.targetPosition(),
                cv.text());

        if (StringUtils.hasText(jobDescription)) {
            prompt += "\nMô tả công việc:\n" + truncate(jobDescription, 5000);
        }

        AiClient.AiResult result = aiClient.complete(JSON_SYSTEM_PROMPT, prompt, true);
        try {
            JsonNode json = parseJson(result.content());
            return new CvAiAnalysisResponse(
                    clampScore(json.path("score").asInt(0)),
                    stringList(json, "strengths"),
                    stringList(json, "missingKeywords"),
                    stringList(json, "suggestions"),
                    json.path("summary").asText(""),
                    result.provider()
            );
        } catch (Exception e) {
            log.warn("Không phân tích được JSON từ AI: {}", e.getMessage());
            return new CvAiAnalysisResponse(
                    null,
                    List.of(),
                    List.of(),
                    List.of(),
                    result.content(),
                    result.provider()
            );
        }
    }

    @Override
    @Transactional(readOnly = true)
    public CvAiMatchResponse match(AiMatchRequest request, Principal principal) {
        CvText cv = resolveCv(request.cvId(), request.cvText(), request.targetPosition(), principal);
        Job job = jobRepository.findById(request.jobId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tuyển dụng"));

        String prompt = """
                So sánh CV với mô tả công việc dưới đây và đánh giá mức độ phù hợp.
                Trả về JSON với cấu trúc:
                {
                  "score": <số nguyên 0-100>,
                  "matchedSkills": ["kỹ năng đáp ứng"],
                  "missingSkills": ["kỹ năng còn thiếu"],
                  "summary": "nhận xét tổng quan 2-3 câu"
                }

                Tin tuyển dụng: %s tại %s
                Mô tả công việc:
                %s
                Yêu cầu:
                %s
                Kỹ năng yêu cầu: %s

                Nội dung CV:
                %s
                """.formatted(
                text(job.getTitle()),
                text(job.getCompany() != null ? job.getCompany().getName() : ""),
                truncate(text(job.getDescription()), 5000),
                truncate(text(job.getRequirements()), 3000),
                job.getSkills() == null ? "" : String.join(", ", job.getSkills()),
                cv.text());

        AiClient.AiResult result = aiClient.complete(JSON_SYSTEM_PROMPT, prompt, true);
        try {
            JsonNode json = parseJson(result.content());
            return new CvAiMatchResponse(
                    clampScore(json.path("score").asInt(0)),
                    stringList(json, "matchedSkills"),
                    stringList(json, "missingSkills"),
                    json.path("summary").asText(""),
                    result.provider()
            );
        } catch (Exception e) {
            log.warn("Không phân tích được JSON matching từ AI: {}", e.getMessage());
            return new CvAiMatchResponse(
                    null,
                    List.of(),
                    List.of(),
                    result.content(),
                    result.provider()
            );
        }
    }

    @Override
    public AiTextResponse coverLetter(AiCoverLetterRequest request, Principal principal) {
        CvText cv = transactionTemplate.execute(
                status -> resolveCv(request.cvId(), request.cvText(), request.targetPosition(), principal));
        String jobDescription = resolveJobDescription(request.jobDescription(), request.jobId(), request.jobUrl());
        String companyName = request.companyName();
        if (!StringUtils.hasText(companyName) && request.jobId() != null) {
            companyName = transactionTemplate.execute(status -> jobRepository.findById(request.jobId())
                    .map(job -> job.getCompany() != null ? job.getCompany().getName() : null)
                    .orElse(null));
        }

        String cvSection = StringUtils.hasText(cv.text())
                ? """
                        Nội dung CV:
                        %s
                        """.formatted(cv.text())
                : """
                        (Ứng viên chưa cung cấp hồ sơ CV. Vui lòng viết thư dựa trên vị trí ứng tuyển và mô tả công việc bên dưới, không bịa ra kinh nghiệm hay bằng cấp.)
                        """;

        String prompt = """
                Viết một thư xin việc (cover letter) bằng tiếng Việt, độ dài 200-280 từ, giọng chuyên nghiệp,
                dựa trên CV và mô tả công việc dưới đây. Nêu bật kinh nghiệm, kỹ năng phù hợp và lý do muốn gia nhập công ty.
                Trả về duy nhất nội dung thư, không thêm tiêu đề hay giải thích.

                Công ty: %s
                Vị trí: %s

                %s
                """.formatted(
                text(companyName),
                cv.targetPosition(),
                cvSection);

        if (StringUtils.hasText(jobDescription)) {
            prompt += "\nMô tả công việc:\n" + truncate(jobDescription, 5000);
        }

        AiClient.AiResult result = aiClient.complete(SYSTEM_PROMPT, prompt, false);
        return new AiTextResponse(result.content(), result.provider());
    }

    private String buildGeneratePrompt(AiGenerateRequest request) {
        String field = request.field() == null ? "" : request.field().trim().toLowerCase();
        String targetPosition = text(request.targetPosition());
        String context = text(request.context());
        String jobDescription = truncate(text(request.jobDescription()), 4000);

        StringBuilder prompt = new StringBuilder();
        switch (field) {
            case "summary", "bio", "about", "introduction" -> prompt.append(
                    "Viết phần \"Giới thiệu bản thân\" cho CV, độ dài 3-4 câu, nêu bật thế mạnh và định hướng nghề nghiệp.");
            case "experience", "experience_description", "work" -> prompt.append(
                    "Viết mô tả kinh nghiệm làm việc cho CV dưới dạng 3-5 gạch đầu dòng, ")
                    .append("mỗi dòng bắt đầu bằng động từ mạnh và nêu trách nhiệm/kết quả cụ thể.");
            case "project", "project_description" -> prompt.append(
                    "Viết mô tả dự án cho CV dưới dạng 3-4 gạch đầu dòng, nêu vai trò, công nghệ và kết quả đạt được.");
            case "skills", "skill_suggestions" -> prompt.append(
                    "Đề xuất 8-12 kỹ năng (cả chuyên môn và mềm) phù hợp với vị trí ứng tuyển, ")
                    .append("mỗi kỹ năng cách nhau bằng dấu phẩy, không đánh số.");
            case "certifications", "certificate" -> prompt.append(
                    "Gợi ý 3-5 chứng chỉ chuyên môn và ngoại ngữ uy tín, thực tế, phù hợp với vị trí ứng tuyển tại Việt Nam, ")
                    .append("mỗi mục trên 1 dòng theo định dạng: Tên chứng chỉ | Tổ chức cấp & Năm.");
            case "awards", "award" -> prompt.append(
                    "Viết 2-3 gợi ý giải thưởng hoặc thành tích cá nhân chuyên nghiệp phù hợp với vị trí ứng tuyển, ")
                    .append("mỗi mục trên 1 dòng theo định dạng: Tên giải thưởng / danh hiệu | Đơn vị trao & Năm.");
            case "activities", "activity" -> prompt.append(
                    "Viết 2-3 hoạt động ngoại khóa / cộng đồng giúp làm nổi bật kỹ năng lãnh đạo và làm việc nhóm, ")
                    .append("mỗi mục trên 1 dòng theo định dạng: Tên hoạt động - Vai trò | Thời gian & Kết quả.");
            case "cover_letter" -> prompt.append(
                    "Viết một thư xin việc ngắn gọn 200-250 từ dựa trên thông tin được cung cấp.");
            default -> prompt.append("Viết nội dung chuyên nghiệp cho CV dựa trên thông tin được cung cấp.");
        }

        if (StringUtils.hasText(targetPosition)) {
            prompt.append("\nVị trí ứng tuyển: ").append(targetPosition);
        }
        if (StringUtils.hasText(context)) {
            prompt.append("\nThông tin người dùng cung cấp:\n").append(context);
        }
        if (StringUtils.hasText(jobDescription)) {
            prompt.append("\nMô tả công việc tham khảo:\n").append(jobDescription);
        }
        prompt.append("\nChỉ trả về nội dung, không thêm lời chào hay giải thích.");
        return prompt.toString();
    }

    private String resolveJobDescription(String provided, UUID jobId, String jobUrl) {
        if (StringUtils.hasText(provided)) {
            return provided;
        }
        if (StringUtils.hasText(jobUrl)) {
            // Ứng viên dán link JD từ bên ngoài: đọc nội dung sạch bằng WaterCrawl.
            return webScraperService.scrape(jobUrl).toPromptText();
        }
        if (jobId == null) {
            return null;
        }
        return transactionTemplate.execute(status -> jobRepository.findById(jobId)
                .map(job -> {
                    StringBuilder sb = new StringBuilder();
                    if (StringUtils.hasText(job.getTitle())) {
                        sb.append("Vị trí: ").append(job.getTitle()).append("\n");
                    }
                    if (job.getCompany() != null && StringUtils.hasText(job.getCompany().getName())) {
                        sb.append("Công ty: ").append(job.getCompany().getName()).append("\n");
                    }
                    if (StringUtils.hasText(job.getDescription())) {
                        sb.append(job.getDescription()).append("\n");
                    }
                    if (StringUtils.hasText(job.getRequirements())) {
                        sb.append("Yêu cầu: ").append(job.getRequirements()).append("\n");
                    }
                    if (job.getSkills() != null && !job.getSkills().isEmpty()) {
                        sb.append("Kỹ năng: ").append(String.join(", ", job.getSkills()));
                    }
                    return sb.toString();
                })
                .orElse(null));
    }

    /**
     * Lấy nội dung CV từ CV đã lưu hoặc từ file người dùng tải lên.
     * Bắt buộc phải có một trong hai nguồn.
     */
    private CvText resolveCv(UUID cvId, String cvText, String targetPosition, Principal principal) {
        if (cvId != null) {
            Cv cv = ownedCv(cvId, principal);
            String text = cvToText(cv);
            if (!StringUtils.hasText(text)) {
                throw new IllegalArgumentException("CV đã lưu chưa có nội dung để phân tích.");
            }
            return new CvText(text, text(cv.getTargetPosition()));
        }
        if (StringUtils.hasText(cvText)) {
            return new CvText(truncate(cvText, 60000), text(targetPosition));
        }
        // Cho phép tạo thư không cần CV: trả về CV trống, AI sẽ viết dựa trên vị trí + JD
        return new CvText("", text(targetPosition));
    }

    private Cv ownedCv(UUID cvId, Principal principal) {
        if (principal == null) {
            throw new ResourceNotFoundException("Không tìm thấy CV");
        }
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
        return cvRepository.findByIdAndUserId(cvId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy CV"));
    }

    private String cvToText(Cv cv) {
        StringBuilder sb = new StringBuilder();
        CvPersonalInfo info = cv.getPersonalInfo();
        if (info != null) {
            sb.append("Họ tên: ").append(text(info.getFullName())).append("\n");
            sb.append("Vị trí mong muốn: ").append(text(info.getDesiredPosition())).append("\n");
            sb.append("Email: ").append(text(info.getEmail())).append("\n");
            sb.append("Điện thoại: ").append(text(info.getPhone())).append("\n");
            sb.append("Địa chỉ: ").append(text(info.getAddress())).append("\n");
            if (StringUtils.hasText(info.getSummary())) {
                sb.append("Giới thiệu: ").append(info.getSummary()).append("\n");
            }
        }

        if (!cv.getExperiences().isEmpty()) {
            sb.append("\nKINH NGHIỆM LÀM VIỆC:\n");
            for (CvExperience item : cv.getExperiences()) {
                sb.append("- ").append(text(item.getPosition()));
                if (StringUtils.hasText(item.getCompany())) {
                    sb.append(" tại ").append(item.getCompany());
                }
                sb.append(" (").append(text(item.getStartDate())).append(" - ")
                        .append(Boolean.TRUE.equals(item.getCurrent()) ? "Hiện tại" : text(item.getEndDate()))
                        .append(")\n");
                if (StringUtils.hasText(item.getDescription())) {
                    sb.append(item.getDescription()).append("\n");
                }
            }
        }

        if (!cv.getEducations().isEmpty()) {
            sb.append("\nHỌC VẤN:\n");
            for (CvEducation item : cv.getEducations()) {
                sb.append("- ").append(text(item.getSchool()));
                if (StringUtils.hasText(item.getDegree())) {
                    sb.append(" - ").append(item.getDegree());
                }
                if (StringUtils.hasText(item.getMajor())) {
                    sb.append(" - ").append(item.getMajor());
                }
                sb.append(" (").append(text(item.getStartDate())).append(" - ").append(text(item.getEndDate())).append(")\n");
                if (StringUtils.hasText(item.getDescription())) {
                    sb.append(item.getDescription()).append("\n");
                }
            }
        }

        if (!cv.getProjects().isEmpty()) {
            sb.append("\nDỰ ÁN:\n");
            for (CvProject item : cv.getProjects()) {
                sb.append("- ").append(text(item.getName()));
                if (StringUtils.hasText(item.getRole())) {
                    sb.append(" (").append(item.getRole()).append(")");
                }
                sb.append("\n");
                if (StringUtils.hasText(item.getTechnologies())) {
                    sb.append("Công nghệ: ").append(item.getTechnologies()).append("\n");
                }
                if (StringUtils.hasText(item.getDescription())) {
                    sb.append(item.getDescription()).append("\n");
                }
            }
        }

        if (!cv.getSkills().isEmpty()) {
            List<String> skillNames = new ArrayList<>();
            List<String> certs = new ArrayList<>();
            List<String> awards = new ArrayList<>();
            List<String> activities = new ArrayList<>();
            for (CvSkill skill : cv.getSkills()) {
                String cat = skill.getCategory() == null ? "technical" : skill.getCategory().trim().toLowerCase();
                String itemText = StringUtils.hasText(skill.getLevel())
                        ? skill.getName() + " (" + skill.getLevel() + ")"
                        : skill.getName();
                switch (cat) {
                    case "certificate", "language" -> certs.add(itemText);
                    case "award" -> awards.add(itemText);
                    case "activity" -> activities.add(itemText);
                    case "interest", "reference" -> {
                        // Bỏ qua khi chấm điểm ATS chuyên môn
                    }
                    default -> skillNames.add(skill.getName());
                }
            }
            if (!skillNames.isEmpty()) {
                sb.append("\nKỸ NĂNG:\n").append(String.join(", ", skillNames)).append("\n");
            }
            if (!certs.isEmpty()) {
                sb.append("\nCHỨNG CHỈ & NGOẠI NGỮ:\n- ").append(String.join("\n- ", certs)).append("\n");
            }
            if (!awards.isEmpty()) {
                sb.append("\nGIẢI THƯỞNG & DANH HIỆU:\n- ").append(String.join("\n- ", awards)).append("\n");
            }
            if (!activities.isEmpty()) {
                sb.append("\nHOẠT ĐỘNG NGOẠI KHÓA:\n- ").append(String.join("\n- ", activities)).append("\n");
            }
        }

        return sb.toString();
    }

    private JsonNode parseJson(String content) throws Exception {
        String cleaned = content == null ? "" : content.trim();
        int start = cleaned.indexOf('{');
        int end = cleaned.lastIndexOf('}');
        if (start >= 0 && end > start) {
            cleaned = cleaned.substring(start, end + 1);
        }
        return objectMapper.readTree(cleaned);
    }

    private List<String> stringList(JsonNode node, String field) {
        JsonNode array = node.path(field);
        if (!array.isArray()) {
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

    private Integer clampScore(int score) {
        return Math.max(0, Math.min(100, score));
    }

    private String text(String value) {
        return value == null ? "" : value.trim();
    }

    private String truncate(String value, int max) {
        if (!StringUtils.hasText(value)) {
            return "";
        }
        String trimmed = value.trim();
        return trimmed.length() <= max ? trimmed : trimmed.substring(0, max);
    }

    /** Nội dung CV đã chuẩn hóa để đưa vào prompt AI. */
    private record CvText(String text, String targetPosition) {
    }
}
