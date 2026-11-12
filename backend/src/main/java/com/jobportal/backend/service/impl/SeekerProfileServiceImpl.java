package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.SeekerProfileRequest;
import com.jobportal.backend.dto.request.SeekerProfileRequest.ExperienceItem;
import com.jobportal.backend.dto.request.SeekerProfileRequest.LanguageItem;
import com.jobportal.backend.dto.request.SeekerProfileRequest.ProjectItem;
import com.jobportal.backend.dto.response.CvExtractResponse;
import com.jobportal.backend.dto.response.FileUploadResponse;
import com.jobportal.backend.dto.response.SeekerProfileResponse;
import com.jobportal.backend.entity.SeekerProfile;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.SeekerProfileRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.AiClient;
import com.jobportal.backend.service.CvTextExtractor;
import com.jobportal.backend.service.SeekerProfileService;
import com.jobportal.backend.service.StorageService;
import com.jobportal.backend.util.JobCategories;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.security.Principal;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class SeekerProfileServiceImpl implements SeekerProfileService {

    private static final String AUTOFILL_SYSTEM_PROMPT = """
            Bạn là trợ lý tuyển dụng AI. Chỉ trả về MỘT đối tượng JSON hợp lệ,
            không bọc trong markdown code fence, không thêm chữ nào ngoài JSON.
            Chỉ trích xuất thông tin có thật từ nội dung CV được cung cấp, không bịa đặt.
            """;

    private static final List<String> COMMON_SKILL_KEYWORDS = List.of(
            "Java", "Spring Boot", "Spring Security", "Hibernate", "JPA", "Python",
            "JavaScript", "TypeScript", "React", "Next.js", "Vue.js", "Angular",
            "Node.js", "NestJS", "Express", "C#", ".NET", "Go", "Golang", "PHP",
            "Laravel", "Flutter", "React Native", "Kotlin", "Swift", "SQL",
            "PostgreSQL", "MySQL", "MongoDB", "Redis", "Docker", "Kubernetes",
            "AWS", "GCP", "Azure", "Git", "CI/CD", "Linux", "REST API", "GraphQL",
            "HTML", "CSS", "Tailwind CSS", "Figma", "UI/UX", "Excel", "Power BI",
            "Tableau", "SEO", "Digital Marketing", "Scrum", "Agile"
    );

    private final SeekerProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final CvTextExtractor cvTextExtractor;
    private final StorageService storageService;
    private final AiClient aiClient;
    private final TransactionTemplate transactionTemplate;
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    /** Dữ liệu mở rộng của hồ sơ ứng viên lưu trong cột JSON TEXT (tránh lỗi ddl-auto: validate). */
    public record ProfileDetails(
            String location,
            String university,
            String major,
            Integer graduationYear,
            String gpa,
            String englishCert,
            String koreanCert,
            List<LanguageItem> otherLanguages,
            String desiredPosition,
            String jobCategory,
            String experienceMonths,
            String currentSalary,
            String workMode,
            List<ExperienceItem> experiences,
            List<ProjectItem> projects
    ) {
        public static ProfileDetails empty() {
            return new ProfileDetails(
                    null, null, null, null, null, null, null,
                    List.of(), null, null, null, null, "ALL",
                    List.of(), List.of()
            );
        }
    }

    @PostConstruct
    void ensureDetailsColumn() {
        try {
            jdbcTemplate.execute(
                    "ALTER TABLE public.seeker_profiles ADD COLUMN IF NOT EXISTS profile_details TEXT"
            );
        } catch (Exception e) {
            log.warn("Không thể tự tạo cột profile_details (có thể DB không phải public schema): {}", e.getMessage());
        }
    }

    @Override
    @Transactional
    public SeekerProfileResponse getProfile(Principal principal) {
        User user = getUser(principal);
        SeekerProfile profile = profileRepository.findByUserId(user.getId())
                .orElseGet(() -> SeekerProfile.builder()
                        .user(user)
                        .fullName(user.getFullName())
                        .phone(user.getPhone())
                        .skills(new ArrayList<>())
                        .build());

        if (profile.getId() == null) {
            profile = profileRepository.save(profile);
        }

        ProfileDetails details = loadDetails(profile.getId());
        return toResponse(profile, details);
    }

    @Override
    @Transactional
    public SeekerProfileResponse createOrUpdateProfile(SeekerProfileRequest request, Principal principal) {
        User user = getUser(principal);

        SeekerProfile profile = profileRepository.findByUserId(user.getId())
                .orElseGet(() -> SeekerProfile.builder().user(user).build());

        if (request.fullName() != null) {
            String fullName = request.fullName().trim();
            profile.setFullName(fullName);
            if (StringUtils.hasText(fullName)) {
                user.setFullName(fullName);
            }
        }
        if (request.phone() != null) {
            String phone = request.phone().trim();
            profile.setPhone(StringUtils.hasText(phone) ? phone : null);
            user.setPhone(StringUtils.hasText(phone) ? phone : null);
        }
        if (request.title() != null) {
            profile.setTitle(StringUtils.hasText(request.title()) ? request.title().trim() : null);
        }
        if (request.bio() != null) {
            profile.setBio(StringUtils.hasText(request.bio()) ? request.bio().trim() : null);
        }
        if (request.resumeUrl() != null) {
            profile.setResumeUrl(StringUtils.hasText(request.resumeUrl()) ? request.resumeUrl().trim() : null);
        }
        if (request.skills() != null) {
            profile.setSkills(normalizeSkills(request.skills()));
        }

        userRepository.save(user);
        SeekerProfile saved = profileRepository.saveAndFlush(profile);

        ProfileDetails existing = loadDetails(saved.getId());
        ProfileDetails updatedDetails = new ProfileDetails(
                request.location() != null ? trimOrNull(request.location()) : existing.location(),
                request.university() != null ? trimOrNull(request.university()) : existing.university(),
                request.major() != null ? trimOrNull(request.major()) : existing.major(),
                request.graduationYear() != null ? request.graduationYear() : existing.graduationYear(),
                request.gpa() != null ? trimOrNull(request.gpa()) : existing.gpa(),
                request.englishCert() != null ? trimOrNull(request.englishCert()) : existing.englishCert(),
                request.koreanCert() != null ? trimOrNull(request.koreanCert()) : existing.koreanCert(),
                request.otherLanguages() != null ? request.otherLanguages() : existing.otherLanguages(),
                request.desiredPosition() != null ? trimOrNull(request.desiredPosition()) : existing.desiredPosition(),
                request.jobCategory() != null ? trimOrNull(request.jobCategory()) : existing.jobCategory(),
                request.experienceMonths() != null ? trimOrNull(request.experienceMonths()) : existing.experienceMonths(),
                request.currentSalary() != null ? trimOrNull(request.currentSalary()) : existing.currentSalary(),
                request.workMode() != null && StringUtils.hasText(request.workMode())
                        ? request.workMode().trim()
                        : (StringUtils.hasText(existing.workMode()) ? existing.workMode() : "ALL"),
                request.experiences() != null ? request.experiences() : existing.experiences(),
                request.projects() != null ? request.projects() : existing.projects()
        );
        saveDetails(saved.getId(), updatedDetails);

        return toResponse(saved, updatedDetails);
    }

    @Override
    @Transactional
    public SeekerProfileResponse clearResume(Principal principal) {
        User user = getUser(principal);
        SeekerProfile profile = profileRepository.findByUserId(user.getId())
                .orElseGet(() -> SeekerProfile.builder()
                        .user(user)
                        .fullName(user.getFullName())
                        .phone(user.getPhone())
                        .skills(new ArrayList<>())
                        .build());
        profile.setResumeUrl(null);
        SeekerProfile saved = profileRepository.saveAndFlush(profile);
        ProfileDetails details = loadDetails(saved.getId());
        return toResponse(saved, details);
    }

    @Override
    @Transactional(readOnly = true)
    public SeekerProfileResponse getProfileByUserId(UUID userId) {
        SeekerProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ ứng viên"));
        ProfileDetails details = loadDetails(profile.getId());
        return toResponse(profile, details);
    }

    @Override
    public SeekerProfileResponse autofillFromCv(MultipartFile file, Principal principal) {
        CvExtractResponse extracted = cvTextExtractor.extract(file);
        String cvText = extracted.text();

        String uploadedResumeUrl = null;
        try {
            FileUploadResponse upload = storageService.uploadFile(file, "resumes");
            uploadedResumeUrl = upload.fileUrl();
        } catch (Exception e) {
            log.warn("Không lưu được file CV lên Storage khi autofill (sẽ chỉ trích xuất thông tin): {}", e.getMessage());
        }

        String aiFullName = "";
        String aiPhone = "";
        String aiLocation = "";
        String aiTitle = "";
        String aiBio = "";
        List<String> aiSkills = new ArrayList<>();
        String aiUniversity = "";
        String aiMajor = "";
        Integer aiGradYear = null;
        String aiGpa = "";
        String aiEnglishCert = "";
        String aiKoreanCert = "";
        List<LanguageItem> aiOtherLanguages = new ArrayList<>();
        String aiDesiredPosition = "";
        String aiJobCategory = "";
        String aiExperienceMonths = "";
        List<ExperienceItem> aiExperiences = new ArrayList<>();
        List<ProjectItem> aiProjects = new ArrayList<>();

        if (aiClient.isConfigured()) {
            try {
                String prompt = """
                        Đọc nội dung CV dưới đây và trích xuất đầy đủ hồ sơ ứng viên.
                        Trả về JSON đúng cấu trúc:
                        {
                          "fullName": "Họ và tên ứng viên",
                          "phone": "Số điện thoại liên hệ (chỉ gồm chữ số và dấu +)",
                          "location": "Tỉnh/thành phố hoặc địa chỉ ngắn gọn (ví dụ: Đà Nẵng, Hà Nội, TP. Hồ Chí Minh)",
                          "title": "Chức danh / tiêu đề chuyên môn (tối đa 120 ký tự, ví dụ: Backend Developer / Java Engineer)",
                          "bio": "Giới thiệu bản thân 2-4 câu chuyên nghiệp bằng tiếng Việt (tối đa 600 ký tự) tóm tắt thế mạnh và mục tiêu nghề nghiệp",
                          "skills": ["Java", "Spring Boot", "PostgreSQL", "Docker"],
                          "university": "Tên trường đại học / cao đẳng nếu có",
                          "major": "Ngành học / chuyên ngành nếu có",
                          "graduationYear": 2025,
                          "gpa": "Điểm GPA nếu có (ví dụ: 3.6 / 4.0)",
                          "englishCert": "Chứng chỉ/trình độ tiếng Anh nếu có (ví dụ: TOEIC 750, IELTS 6.5, Giao tiếp cơ bản)",
                          "koreanCert": "Chứng chỉ/trình độ tiếng Hàn nếu có (ví dụ: TOPIK II)",
                          "otherLanguages": [{"language": "Tiếng Nhật", "certificate": "JLPT N3"}],
                          "desiredPosition": "Vị trí ứng tuyển mong muốn",
                          "experienceMonths": "Tổng số tháng kinh nghiệm ước tính từ CV: 'Chưa có kinh nghiệm' | 'Dưới 6 tháng' | '6 - 12 tháng' | '12 - 24 tháng' | '24 - 36 tháng' | '36 - 60 tháng' | 'Trên 60 tháng'",
                          "experiences": [
                            {
                              "company": "Tên công ty",
                              "position": "Vị trí đảm nhiệm",
                              "startDate": "06/2024",
                              "endDate": "Hiện tại",
                              "description": "Mô tả trách nhiệm và thành tích chính"
                            }
                          ],
                          "projects": [
                            {
                              "name": "Tên dự án",
                              "role": "Vai trò (ví dụ: Fullstack Developer)",
                              "technologies": "Java, Spring Boot, React, Docker",
                              "link": "Link GitHub/demo nếu có",
                              "description": "Mô tả ngắn gọn về dự án và kết quả"
                            }
                          ]
                        }
                        Quy tắc:
                        - Giữ nguyên tên riêng, tên công nghệ và chứng chỉ.
                        - skills tối đa 25 kỹ năng chuyên môn thực tế có trong CV.
                        - Không bịa thông tin không có trong CV; nếu trường nào không tìm thấy thì trả về chuỗi rỗng "" hoặc mảng rỗng [].

                        Nội dung CV:
                        %s
                        """.formatted(truncate(cvText, 18000));

                AiClient.AiResult result = aiClient.complete(AUTOFILL_SYSTEM_PROMPT, prompt, true);
                JsonNode json = parseJson(result.content());
                aiFullName = jsonText(json, "fullName");
                aiPhone = normalizePhone(jsonText(json, "phone"));
                aiLocation = truncate(jsonText(json, "location"), 150);
                aiTitle = truncate(jsonText(json, "title"), 120);
                aiBio = truncate(jsonText(json, "bio"), 2000);
                aiUniversity = truncate(jsonText(json, "university"), 200);
                aiMajor = truncate(jsonText(json, "major"), 200);
                aiGradYear = nullableYear(json.path("graduationYear"));
                aiGpa = truncate(jsonText(json, "gpa"), 50);
                aiEnglishCert = truncate(jsonText(json, "englishCert"), 100);
                aiKoreanCert = truncate(jsonText(json, "koreanCert"), 100);
                aiDesiredPosition = truncate(jsonText(json, "desiredPosition"), 150);
                aiExperienceMonths = truncate(jsonText(json, "experienceMonths"), 50);

                JsonNode skillsNode = json.path("skills");
                if (skillsNode.isArray()) {
                    for (JsonNode item : skillsNode) {
                        if (item.isTextual() && StringUtils.hasText(item.asText())) {
                            aiSkills.add(item.asText().trim());
                        }
                    }
                }

                JsonNode langsNode = json.path("otherLanguages");
                if (langsNode.isArray()) {
                    for (JsonNode item : langsNode) {
                        String lang = jsonText(item, "language");
                        String cert = jsonText(item, "certificate");
                        if (StringUtils.hasText(lang)) {
                            aiOtherLanguages.add(new LanguageItem(lang, cert));
                        }
                    }
                }

                JsonNode expNode = json.path("experiences");
                if (expNode.isArray()) {
                    int idx = 1;
                    for (JsonNode item : expNode) {
                        String company = jsonText(item, "company");
                        String position = jsonText(item, "position");
                        String desc = jsonText(item, "description");
                        if (StringUtils.hasText(company) || StringUtils.hasText(position)) {
                            String endDate = jsonText(item, "endDate");
                            boolean current = endDate.toLowerCase(Locale.ROOT).contains("hiện tại")
                                    || endDate.toLowerCase(Locale.ROOT).contains("present")
                                    || endDate.toLowerCase(Locale.ROOT).contains("now");
                            aiExperiences.add(new ExperienceItem(
                                    "exp-" + idx++,
                                    company,
                                    position,
                                    jsonText(item, "startDate"),
                                    endDate,
                                    current,
                                    desc
                            ));
                        }
                    }
                }

                JsonNode projNode = json.path("projects");
                if (projNode.isArray()) {
                    int idx = 1;
                    for (JsonNode item : projNode) {
                        String name = jsonText(item, "name");
                        if (StringUtils.hasText(name)) {
                            aiProjects.add(new ProjectItem(
                                    "proj-" + idx++,
                                    name,
                                    jsonText(item, "role"),
                                    jsonText(item, "technologies"),
                                    jsonText(item, "link"),
                                    jsonText(item, "description")
                            ));
                        }
                    }
                }
            } catch (Exception e) {
                log.warn("AI autofill CV gặp lỗi, chuyển sang trích xuất dự phòng: {}", e.getMessage());
            }
        }

        final String finalFullName = aiFullName;
        final String finalPhone = StringUtils.hasText(aiPhone) ? aiPhone : extractPhoneFallback(cvText);
        final String finalLocation = aiLocation;
        final String finalTitle = aiTitle;
        final String finalBio = StringUtils.hasText(aiBio) ? aiBio : extractBioFallback(cvText);
        final List<String> finalSkills = !aiSkills.isEmpty() ? aiSkills : extractSkillsFallback(cvText);
        final String finalResumeUrl = uploadedResumeUrl;
        final String finalUniversity = aiUniversity;
        final String finalMajor = aiMajor;
        final Integer finalGradYear = aiGradYear;
        final String finalGpa = aiGpa;
        final String finalEnglishCert = aiEnglishCert;
        final String finalKoreanCert = aiKoreanCert;
        final List<LanguageItem> finalOtherLanguages = aiOtherLanguages;
        final String finalDesiredPosition = StringUtils.hasText(aiDesiredPosition) ? aiDesiredPosition : aiTitle;
        final String inferredCat = JobCategories.infer(
                finalDesiredPosition, finalSkills, cvText);
        final String finalJobCategory = StringUtils.hasText(aiJobCategory) ? aiJobCategory : inferredCat;
        final String finalExpMonths = aiExperienceMonths;
        final List<ExperienceItem> finalExperiences = aiExperiences;
        final List<ProjectItem> finalProjects = aiProjects;

        // Chỉ trích xuất và trả về dữ liệu gợi ý (Draft/Preview) để điền lên form,
        // KHÔNG tự động lưu vào Database cho đến khi ứng viên bấm "Lưu thay đổi hồ sơ".
        User user = getUser(principal);
        SeekerProfile existingProfile = profileRepository.findByUserId(user.getId()).orElse(null);
        ProfileDetails existingDetails = existingProfile != null && existingProfile.getId() != null
                ? loadDetails(existingProfile.getId())
                : ProfileDetails.empty();

        String draftFullName = (StringUtils.hasText(finalFullName) && finalFullName.length() >= 2)
                ? truncate(finalFullName, 100)
                : (existingProfile != null && StringUtils.hasText(existingProfile.getFullName())
                        ? existingProfile.getFullName()
                        : user.getFullName());

        String draftPhone = StringUtils.hasText(finalPhone)
                ? finalPhone
                : (existingProfile != null && StringUtils.hasText(existingProfile.getPhone())
                        ? existingProfile.getPhone()
                        : user.getPhone());

        String draftTitle = StringUtils.hasText(finalTitle)
                ? finalTitle
                : (existingProfile != null ? existingProfile.getTitle() : "");

        String draftBio = StringUtils.hasText(finalBio)
                ? finalBio
                : (existingProfile != null ? existingProfile.getBio() : "");

        String draftResumeUrl = StringUtils.hasText(finalResumeUrl)
                ? finalResumeUrl
                : (existingProfile != null ? existingProfile.getResumeUrl() : "");

        List<String> mergedSkills = new ArrayList<>();
        if (existingProfile != null && existingProfile.getSkills() != null) {
            mergedSkills.addAll(existingProfile.getSkills());
        }
        mergedSkills.addAll(finalSkills);
        List<String> draftSkills = normalizeSkills(mergedSkills);

        ProfileDetails draftDetails = new ProfileDetails(
                StringUtils.hasText(finalLocation) ? finalLocation : existingDetails.location(),
                StringUtils.hasText(finalUniversity) ? finalUniversity : existingDetails.university(),
                StringUtils.hasText(finalMajor) ? finalMajor : existingDetails.major(),
                finalGradYear != null ? finalGradYear : existingDetails.graduationYear(),
                StringUtils.hasText(finalGpa) ? finalGpa : existingDetails.gpa(),
                StringUtils.hasText(finalEnglishCert) ? finalEnglishCert : existingDetails.englishCert(),
                StringUtils.hasText(finalKoreanCert) ? finalKoreanCert : existingDetails.koreanCert(),
                !finalOtherLanguages.isEmpty() ? finalOtherLanguages : existingDetails.otherLanguages(),
                StringUtils.hasText(finalDesiredPosition) ? finalDesiredPosition : existingDetails.desiredPosition(),
                StringUtils.hasText(finalJobCategory) ? finalJobCategory : existingDetails.jobCategory(),
                StringUtils.hasText(finalExpMonths) ? finalExpMonths : existingDetails.experienceMonths(),
                existingDetails.currentSalary(),
                StringUtils.hasText(existingDetails.workMode()) ? existingDetails.workMode() : "ALL",
                !finalExperiences.isEmpty() ? finalExperiences : existingDetails.experiences(),
                !finalProjects.isEmpty() ? finalProjects : existingDetails.projects()
        );

        return new SeekerProfileResponse(
                existingProfile != null ? existingProfile.getId() : null,
                user.getId(),
                draftFullName,
                draftPhone,
                draftDetails.location(),
                draftTitle,
                draftBio,
                draftResumeUrl,
                draftSkills,
                draftDetails.university(),
                draftDetails.major(),
                draftDetails.graduationYear(),
                draftDetails.gpa(),
                draftDetails.englishCert(),
                draftDetails.koreanCert(),
                draftDetails.otherLanguages() == null ? List.of() : draftDetails.otherLanguages(),
                draftDetails.desiredPosition(),
                draftDetails.jobCategory(),
                draftDetails.experienceMonths(),
                draftDetails.currentSalary(),
                StringUtils.hasText(draftDetails.workMode()) ? draftDetails.workMode() : "ALL",
                draftDetails.experiences() == null ? List.of() : draftDetails.experiences(),
                draftDetails.projects() == null ? List.of() : draftDetails.projects(),
                existingProfile != null ? existingProfile.getCreatedAt() : null,
                existingProfile != null ? existingProfile.getUpdatedAt() : null
        );
    }

    private SeekerProfileResponse toResponse(SeekerProfile profile, ProfileDetails details) {
        ProfileDetails d = details == null ? ProfileDetails.empty() : details;
        return new SeekerProfileResponse(
                profile.getId(),
                profile.getUser().getId(),
                profile.getFullName(),
                profile.getPhone(),
                d.location(),
                profile.getTitle(),
                profile.getBio(),
                profile.getResumeUrl(),
                profile.getSkills() == null ? List.of() : profile.getSkills(),
                d.university(),
                d.major(),
                d.graduationYear(),
                d.gpa(),
                d.englishCert(),
                d.koreanCert(),
                d.otherLanguages() == null ? List.of() : d.otherLanguages(),
                d.desiredPosition(),
                d.jobCategory(),
                d.experienceMonths(),
                d.currentSalary(),
                StringUtils.hasText(d.workMode()) ? d.workMode() : "ALL",
                d.experiences() == null ? List.of() : d.experiences(),
                d.projects() == null ? List.of() : d.projects(),
                profile.getCreatedAt(),
                profile.getUpdatedAt()
        );
    }

    private ProfileDetails loadDetails(UUID profileId) {
        if (profileId == null) {
            return ProfileDetails.empty();
        }
        try {
            List<String> rows = jdbcTemplate.query(
                    "SELECT profile_details FROM public.seeker_profiles WHERE id = ?",
                    (rs, rowNum) -> rs.getString("profile_details"),
                    profileId
            );
            if (rows.isEmpty() || !StringUtils.hasText(rows.get(0))) {
                return ProfileDetails.empty();
            }
            return objectMapper.readValue(rows.get(0), ProfileDetails.class);
        } catch (Exception e) {
            return ProfileDetails.empty();
        }
    }

    private void saveDetails(UUID profileId, ProfileDetails details) {
        if (profileId == null || details == null) {
            return;
        }
        try {
            String raw = objectMapper.writeValueAsString(details);
            jdbcTemplate.update(
                    "UPDATE public.seeker_profiles SET profile_details = ? WHERE id = ?",
                    raw, profileId
            );
        } catch (Exception e) {
            log.warn("Không lưu được profile_details cho hồ sơ {}: {}", profileId, e.getMessage());
        }
    }

    private String trimOrNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    private Integer nullableYear(JsonNode node) {
        if (node == null || node.isMissingNode() || node.isNull()) {
            return null;
        }
        if (node.isNumber()) {
            int y = node.asInt(0);
            return (y >= 1970 && y <= 2035) ? y : null;
        }
        if (node.isTextual()) {
            String digits = node.asText("").replaceAll("[^0-9]", "");
            if (digits.length() == 4) {
                int y = Integer.parseInt(digits);
                return (y >= 1970 && y <= 2035) ? y : null;
            }
        }
        return null;
    }

    private JsonNode parseJson(String raw) throws Exception {
        String cleaned = raw == null ? "" : raw.trim();
        if (cleaned.startsWith("```")) {
            int firstNewline = cleaned.indexOf('\n');
            if (firstNewline > 0) {
                cleaned = cleaned.substring(firstNewline + 1);
            }
            int closing = cleaned.lastIndexOf("```");
            if (closing >= 0) {
                cleaned = cleaned.substring(0, closing).trim();
            }
        }
        int start = cleaned.indexOf('{');
        int end = cleaned.lastIndexOf('}');
        if (start >= 0 && end > start) {
            cleaned = cleaned.substring(start, end + 1);
        }
        return objectMapper.readTree(cleaned);
    }

    private String jsonText(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return value.isMissingNode() || value.isNull() ? "" : value.asText("").trim();
    }

    private String normalizePhone(String raw) {
        if (!StringUtils.hasText(raw)) {
            return "";
        }
        String cleaned = raw.replaceAll("[^0-9+]", "");
        return cleaned.length() >= 9 && cleaned.length() <= 15 ? cleaned : "";
    }

    private String extractPhoneFallback(String text) {
        if (!StringUtils.hasText(text)) {
            return "";
        }
        Matcher m = Pattern.compile("(?:\\+84|0)[0-9][0-9 .\\-]{7,12}[0-9]").matcher(text);
        while (m.find()) {
            String normalized = normalizePhone(m.group());
            if (!normalized.isEmpty()) {
                return normalized;
            }
        }
        return "";
    }

    private List<String> extractSkillsFallback(String text) {
        if (!StringUtils.hasText(text)) {
            return List.of();
        }
        String lower = text.toLowerCase(Locale.ROOT);
        List<String> found = new ArrayList<>();
        for (String skill : COMMON_SKILL_KEYWORDS) {
            if (lower.contains(skill.toLowerCase(Locale.ROOT))) {
                found.add(skill);
            }
        }
        return found;
    }

    private String extractBioFallback(String text) {
        if (!StringUtils.hasText(text)) {
            return "";
        }
        String[] lines = text.split("\n");
        StringBuilder sb = new StringBuilder();
        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.length() >= 35) {
                if (!sb.isEmpty()) {
                    sb.append(' ');
                }
                sb.append(trimmed);
                if (sb.length() >= 300) {
                    break;
                }
            }
        }
        return truncate(sb.toString(), 600);
    }

    private String truncate(String value, int max) {
        if (!StringUtils.hasText(value)) {
            return "";
        }
        String trimmed = value.trim();
        return trimmed.length() <= max ? trimmed : trimmed.substring(0, max);
    }

    private List<String> normalizeSkills(List<String> skills) {
        if (skills == null) {
            return new ArrayList<>();
        }
        LinkedHashSet<String> unique = new LinkedHashSet<>();
        for (String skill : skills) {
            if (StringUtils.hasText(skill)) {
                unique.add(skill.trim());
            }
            if (unique.size() >= 30) {
                break;
            }
        }
        return new ArrayList<>(unique);
    }

    private User getUser(Principal principal) {
        if (principal == null) {
            throw new ResourceNotFoundException("Người dùng không tồn tại");
        }
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
    }
}
