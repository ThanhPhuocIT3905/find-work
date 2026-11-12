package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.ai.AiToolRequests;
import com.jobportal.backend.dto.ai.AiToolResponses;
import com.jobportal.backend.entity.*;
import com.jobportal.backend.exception.ForbiddenOperationException;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.*;
import com.jobportal.backend.service.AiClient;
import com.jobportal.backend.service.AiToolsService;
import com.jobportal.backend.service.WebScraperService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.security.Principal;
import java.text.Normalizer;
import java.time.Instant;
import java.util.*;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiToolsServiceImpl implements AiToolsService {

    public static final String TOOL_INTERVIEW = "INTERVIEW_COACH";
    public static final String TOOL_INTERVIEW_SUMMARY = "INTERVIEW_COACH_SUMMARY";
    public static final String TOOL_SKILL_GAP = "SKILL_GAP";
    public static final String TOOL_CAREER_ADVISOR = "CAREER_ADVISOR";
    public static final String TOOL_LEARNING_ROADMAP = "LEARNING_ROADMAP";
    public static final String TOOL_JOB_DESCRIPTION = "JOB_DESCRIPTION";
    public static final String TOOL_CANDIDATE_SCREENING = "CANDIDATE_SCREENING";
    public static final String TOOL_TALENT_SEARCH = "TALENT_SEARCH";
    public static final String TOOL_INTERVIEW_QUESTIONS = "INTERVIEW_QUESTIONS";

    private static final Pattern URL_PATTERN = Pattern.compile("https?://\\S+", Pattern.CASE_INSENSITIVE);
    private static final Pattern TOKEN_SPLIT = Pattern.compile("[^\\p{L}\\p{N}+#.]+");

    private final AiClient aiClient;
    private final AiToolResultRepository aiToolResultRepository;
    private final UserRepository userRepository;
    private final CvRepository cvRepository;
    private final SeekerProfileRepository seekerProfileRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final CompanyRepository companyRepository;
    private final WebScraperService webScraperService;
    private final ObjectMapper objectMapper;

    // =====================================================================
    // 1. AI Interview Coach
    // =====================================================================

    @Override
    @Transactional
    public AiToolResponses.InterviewSession startInterview(
            AiToolRequests.StartInterview request, Principal principal) {
        User user = getUser(principal);
        boolean en = isEnglish(request.language());
        int count = request.questionCount() == null ? 8 : clamp(request.questionCount(), 3, 15);
        Job job = request.jobId() == null ? null : jobRepository.findById(request.jobId()).orElse(null);
        WebScraperService.ScrapedPage scraped = (job == null && StringUtils.hasText(request.jobUrl()))
                ? webScraperService.scrape(request.jobUrl())
                : null;

        String resolvedPosition = StringUtils.hasText(request.position())
                ? request.position().trim()
                : (job != null && StringUtils.hasText(job.getTitle())
                        ? job.getTitle().trim()
                        : (scraped != null && StringUtils.hasText(scraped.title())
                                ? truncate(scraped.title().trim(), 200)
                                : ""));
        if (!StringUtils.hasText(resolvedPosition) && job == null && scraped == null) {
            throw new IllegalArgumentException("Vui lòng nhập vị trí ứng tuyển hoặc dán link tin tuyển dụng.");
        }
        if (!StringUtils.hasText(resolvedPosition)) {
            resolvedPosition = "Ứng viên theo tin tuyển dụng";
        }

        StringBuilder prompt = new StringBuilder();
        prompt.append("Tạo bộ câu hỏi phỏng vấn cho ứng viên.\n")
                .append("Vị trí: ").append(resolvedPosition).append("\n");
        if (StringUtils.hasText(request.industry())) {
            prompt.append("Ngành: ").append(request.industry()).append("\n");
        }
        if (StringUtils.hasText(request.level())) {
            prompt.append("Cấp bậc: ").append(request.level()).append("\n");
        }
        if (StringUtils.hasText(request.interviewType())) {
            prompt.append("Loại phỏng vấn: ").append(request.interviewType()).append("\n");
        }
        if (StringUtils.hasText(request.difficulty())) {
            prompt.append("Độ khó: ").append(request.difficulty()).append("\n");
        }
        prompt.append("Số câu hỏi: ").append(count).append("\n");
        if (job != null) {
            prompt.append("\nTin tuyển dụng tham khảo:\n")
                    .append("Tiêu đề: ").append(text(job.getTitle())).append("\n")
                    .append("Mô tả: ").append(truncate(text(job.getDescription()), 3500)).append("\n")
                    .append("Yêu cầu: ").append(truncate(text(job.getRequirements()), 2500)).append("\n");
            if (job.getSkills() != null && !job.getSkills().isEmpty()) {
                prompt.append("Kỹ năng: ").append(String.join(", ", job.getSkills())).append("\n");
            }
        } else if (scraped != null) {
            prompt.append("\nTin tuyển dụng tham khảo (đọc từ đường dẫn):\n")
                    .append(truncate(scraped.toPromptText(), 6000))
                    .append("\n");
        }
        prompt.append("""
                
                Trả về JSON đúng cấu trúc:
                {"questions":[{"id":"q1","question":"...","intent":"...","suggestedAnswer":"...","category":"..."}]}
                Yêu cầu:
                - Câu hỏi đa dạng, tăng dần độ khó, phù hợp đúng cấp bậc và loại phỏng vấn.
                - Có ít nhất một câu giới thiệu bản thân ở đầu.
                - suggestedAnswer là dàn ý ngắn 2-4 gạch đầu dòng, không bịa thông tin cá nhân.
                - Không trùng lặp câu hỏi.
                """);
        prompt.append(languageInstruction(en));

        AiJson result = completeJson(prompt.toString(), en);
        List<AiToolResponses.InterviewQuestion> questions = new ArrayList<>();
        JsonNode array = result.json().path("questions");
        if (array.isArray()) {
            int index = 1;
            for (JsonNode node : array) {
                String question = jsonText(node, "question");
                if (!StringUtils.hasText(question)) {
                    continue;
                }
                questions.add(new AiToolResponses.InterviewQuestion(
                        jsonText(node, "id").isBlank() ? "q" + index : jsonText(node, "id"),
                        question,
                        jsonText(node, "intent"),
                        jsonText(node, "suggestedAnswer"),
                        jsonText(node, "category")
                ));
                index++;
                if (questions.size() >= count) {
                    break;
                }
            }
        }
        if (questions.isEmpty()) {
            throw new IllegalArgumentException("AI chưa tạo được câu hỏi phỏng vấn. Vui lòng thử lại.");
        }

        AiToolResponses.InterviewSession response = new AiToolResponses.InterviewSession(
                null, resolvedPosition, en ? "en" : "vi", questions, result.provider());
        AiToolResult saved = save(user, TOOL_INTERVIEW,
                "Buổi phỏng vấn: " + resolvedPosition, null, request, response);
        return new AiToolResponses.InterviewSession(
                saved.getId(), response.position(), response.language(),
                response.questions(), response.provider());
    }

    @Override
    public AiToolResponses.InterviewEvaluation evaluateAnswer(
            AiToolRequests.EvaluateAnswer request, Principal principal) {
        getUser(principal);
        boolean en = isEnglish(request.language());
        String prompt = """
                Đánh giá câu trả lời phỏng vấn của ứng viên.
                Vị trí: %s
                Câu hỏi: %s
                Câu trả lời: %s

                Chấm điểm theo: nội dung/kiến thức, cấu trúc STAR, ví dụ và số liệu cụ thể,
                kỹ năng liên quan đến vị trí, cách diễn đạt.
                Trả về JSON:
                {"score":0-100,"strengths":["..."],"improvements":["..."],"suggestion":"...","modelAnswer":"..."}
                modelAnswer là câu trả lời mẫu ngắn gọn, không bịa thông tin cá nhân của ứng viên.
                """.formatted(
                text(request.position()),
                truncate(text(request.question()), 2000),
                truncate(text(request.answer()), 8000));
        prompt += languageInstruction(en);

        AiJson result = completeJson(prompt, en);
        JsonNode json = result.json();
        return new AiToolResponses.InterviewEvaluation(
                clamp(json.path("score").asInt(0), 0, 100),
                stringList(json, "strengths"),
                stringList(json, "improvements"),
                jsonText(json, "suggestion"),
                jsonText(json, "modelAnswer"),
                result.provider()
        );
    }

    @Override
    @Transactional
    public AiToolResponses.InterviewSummary summarizeInterview(
            AiToolRequests.InterviewSummary request, Principal principal) {
        User user = getUser(principal);
        boolean en = isEnglish(request.language());

        StringBuilder answers = new StringBuilder();
        int scoreSum = 0;
        int scoreCount = 0;
        for (AiToolRequests.InterviewSummary.SummaryItem item : request.items()) {
            answers.append("Câu hỏi: ").append(text(item.question())).append("\n")
                    .append("Câu trả lời: ").append(truncate(text(item.answer()), 4000)).append("\n");
            if (item.score() != null) {
                answers.append("Điểm câu này: ").append(clamp(item.score(), 0, 100)).append("\n");
                scoreSum += clamp(item.score(), 0, 100);
                scoreCount++;
            }
            answers.append("\n");
        }

        String prompt = """
                Tổng hợp kết quả một buổi luyện phỏng vấn cho vị trí: %s.
                Dưới đây là các câu hỏi, câu trả lời và điểm từng câu:

                %s

                Trả về JSON:
                {"contentScore":0-100,"communicationScore":0-100,"problemSolvingScore":0-100,
                 "fitScore":0-100,"strengths":["..."],"weaknesses":["..."],
                 "improvementAnswers":[{"question":"...","betterAnswer":"..."}],
                 "reviewTopics":["..."],"summary":"..."}
                - Chỉ ra 2-4 câu trả lời yếu nhất và gợi ý câu trả lời tốt hơn.
                - reviewTopics là các kiến thức/kỹ năng cần ôn tập.
                - Không bịa thông tin cá nhân.
                """.formatted(text(request.position()), truncate(answers.toString(), 24000));
        prompt += languageInstruction(en);

        AiJson result = completeJson(prompt, en);
        JsonNode json = result.json();

        int content = clamp(json.path("contentScore").asInt(0), 0, 100);
        int communication = clamp(json.path("communicationScore").asInt(0), 0, 100);
        int problemSolving = clamp(json.path("problemSolvingScore").asInt(0), 0, 100);
        int fit = clamp(json.path("fitScore").asInt(0), 0, 100);
        int overall = scoreCount > 0
                ? Math.round((float) scoreSum / scoreCount)
                : Math.round((content + communication + problemSolving + fit) / 4f);

        List<AiToolResponses.ImprovementAnswer> improvements = new ArrayList<>();
        JsonNode improvementArray = json.path("improvementAnswers");
        if (improvementArray.isArray()) {
            for (JsonNode node : improvementArray) {
                String question = jsonText(node, "question");
                String better = jsonText(node, "betterAnswer");
                if (StringUtils.hasText(question) || StringUtils.hasText(better)) {
                    improvements.add(new AiToolResponses.ImprovementAnswer(question, better));
                }
            }
        }

        AiToolResponses.InterviewSummary response = new AiToolResponses.InterviewSummary(
                overall, content, communication, problemSolving, fit,
                stringList(json, "strengths"),
                stringList(json, "weaknesses"),
                improvements,
                stringList(json, "reviewTopics"),
                jsonText(json, "summary"),
                result.provider()
        );
        save(user, TOOL_INTERVIEW_SUMMARY,
                "Kết quả luyện phỏng vấn: " + text(request.position()), overall, request, response);
        return response;
    }

    // =====================================================================
    // 2. AI Skill Gap Analyzer
    // =====================================================================

    @Override
    @Transactional
    public AiToolResponses.SkillGapResult analyzeSkillGap(
            AiToolRequests.SkillGap request, Principal principal) {
        User user = getUser(principal);
        boolean en = isEnglish(request.language());

        Cv cv = null;
        if (request.cvId() != null) {
            cv = cvRepository.findByIdAndUserId(request.cvId(), user.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy CV"));
        }

        Set<String> currentSkills = new LinkedHashSet<>();
        if (request.skills() != null) {
            request.skills().stream().filter(StringUtils::hasText).map(String::trim).forEach(currentSkills::add);
        }
        if (cv != null && cv.getSkills() != null) {
            cv.getSkills().stream().map(CvSkill::getName).filter(StringUtils::hasText)
                    .map(String::trim).forEach(currentSkills::add);
        }
        seekerProfileRepository.findByUserId(user.getId())
                .map(SeekerProfile::getSkills)
                .ifPresent(list -> list.stream().filter(StringUtils::hasText)
                        .map(String::trim).forEach(currentSkills::add));

        String cvText = cv == null ? "" : cvToText(cv);
        Job job = request.jobId() == null ? null : jobRepository.findById(request.jobId()).orElse(null);
        WebScraperService.ScrapedPage scraped = (job == null
                && !StringUtils.hasText(request.jobDescription())
                && StringUtils.hasText(request.jobUrl()))
                ? webScraperService.scrape(request.jobUrl())
                : null;
        String targetPosition = StringUtils.hasText(request.targetPosition())
                ? request.targetPosition().trim()
                : (job != null && StringUtils.hasText(job.getTitle())
                        ? job.getTitle().trim()
                        : (scraped != null && StringUtils.hasText(scraped.title())
                                ? truncate(scraped.title().trim(), 200)
                                : (cv != null && StringUtils.hasText(cv.getTargetPosition())
                                        ? cv.getTargetPosition().trim()
                                        : "")));
        if (!StringUtils.hasText(targetPosition)
                && job == null
                && scraped == null
                && !StringUtils.hasText(request.jobDescription())) {
            throw new IllegalArgumentException("Vui lòng nhập vị trí mục tiêu hoặc dán link tin tuyển dụng.");
        }

        StringBuilder prompt = new StringBuilder();
        prompt.append("So sánh năng lực ứng viên với yêu cầu của công việc mục tiêu.\n")
                .append("Vị trí mục tiêu: ").append(targetPosition).append("\n")
                .append("Kỹ năng ứng viên khai báo: ")
                .append(currentSkills.isEmpty() ? "Chưa có" : String.join(", ", currentSkills)).append("\n");
        if (StringUtils.hasText(cvText)) {
            prompt.append("\nNội dung CV:\n").append(truncate(cvText, 14000)).append("\n");
        }
        if (job != null) {
            prompt.append("\nYêu cầu công việc:\n")
                    .append("Mô tả: ").append(truncate(text(job.getDescription()), 3500)).append("\n")
                    .append("Yêu cầu: ").append(truncate(text(job.getRequirements()), 2500)).append("\n");
            if (job.getSkills() != null && !job.getSkills().isEmpty()) {
                prompt.append("Kỹ năng yêu cầu: ").append(String.join(", ", job.getSkills())).append("\n");
            }
        } else if (StringUtils.hasText(request.jobDescription())) {
            prompt.append("\nMô tả công việc:\n")
                    .append(truncate(request.jobDescription(), 5000)).append("\n");
        } else if (scraped != null) {
            prompt.append("\nMô tả công việc (đọc từ đường dẫn):\n")
                    .append(truncate(scraped.toPromptText(), 5000))
                    .append("\n");
        }
        prompt.append("""
                
                Trả về JSON:
                {"skills":[{"name":"...","currentLevel":0-100,"requiredLevel":0-100,
                  "evidence":"...","note":"..."}],
                 "strengths":["..."],"suggestions":["..."],"summary":"..."}
                Quy tắc:
                - Mỗi kỹ năng quan trọng của công việc là một dòng, từ 6 đến 12 kỹ năng.
                - currentLevel chỉ dựa trên bằng chứng trong CV/kỹ năng khai báo; nếu không có dữ liệu thì để thấp và ghi rõ "Chưa có dữ liệu".
                - requiredLevel phản ánh mức công việc yêu cầu.
                - Không đưa điểm tổng; hệ thống sẽ tự tính.
                """);
        prompt.append(languageInstruction(en));

        AiJson result = completeJson(prompt.toString(), en);
        JsonNode json = result.json();

        List<AiToolResponses.SkillItem> skills = new ArrayList<>();
        JsonNode array = json.path("skills");
        if (array.isArray()) {
            for (JsonNode node : array) {
                String name = jsonText(node, "name");
                if (!StringUtils.hasText(name)) {
                    continue;
                }
                int current = clamp(node.path("currentLevel").asInt(0), 0, 100);
                int required = clamp(node.path("requiredLevel").asInt(60), 1, 100);
                String status = current >= required ? "met"
                        : current >= required * 0.65 ? "improve" : "missing";
                skills.add(new AiToolResponses.SkillItem(
                        name, current, required, status,
                        jsonText(node, "evidence"), jsonText(node, "note")));
            }
        }
        if (skills.isEmpty()) {
            throw new IllegalArgumentException("AI chưa phân tích được kỹ năng. Vui lòng thử lại.");
        }

        double ratio = 0;
        for (AiToolResponses.SkillItem item : skills) {
            ratio += Math.min(1d, (double) item.currentLevel() / Math.max(1, item.requiredLevel()));
        }
        int score = clamp((int) Math.round(ratio / skills.size() * 100), 0, 100);
        String level = score >= 80 ? (en ? "Strong match" : "Phù hợp cao")
                : score >= 60 ? (en ? "Fairly suitable" : "Khá phù hợp")
                : score >= 40 ? (en ? "Needs improvement" : "Cần cải thiện")
                : (en ? "Large gap" : "Còn khoảng cách lớn");
        List<String> missing = skills.stream()
                .filter(item -> "missing".equals(item.status()))
                .map(AiToolResponses.SkillItem::name)
                .toList();

        AiToolResponses.SkillGapResult response = new AiToolResponses.SkillGapResult(
                null, score, level, targetPosition, skills, missing,
                stringList(json, "strengths"),
                stringList(json, "suggestions"),
                jsonText(json, "summary"),
                result.provider()
        );
        AiToolResult saved = save(user, TOOL_SKILL_GAP,
                "Phân tích kỹ năng: " + targetPosition, score, request, response);
        return new AiToolResponses.SkillGapResult(
                saved.getId(), response.score(), response.level(), response.targetPosition(),
                response.skills(), response.missing(), response.strengths(),
                response.suggestions(), response.summary(), response.provider());
    }

    // =====================================================================
    // 3. AI Career Advisor
    // =====================================================================

    @Override
    @Transactional
    public AiToolResponses.CareerAdvisorResult adviseCareer(
            AiToolRequests.CareerAdvisor request, Principal principal) {
        User user = getUser(principal);
        boolean en = isEnglish(request.language());

        Set<String> skills = new LinkedHashSet<>();
        if (request.skills() != null) {
            request.skills().stream().filter(StringUtils::hasText).map(String::trim).forEach(skills::add);
        }
        cvRepository.findByUserIdOrderByUpdatedAtDesc(user.getId()).stream().findFirst()
                .ifPresent(cv -> cv.getSkills().stream().map(CvSkill::getName)
                        .filter(StringUtils::hasText).map(String::trim).forEach(skills::add));
        seekerProfileRepository.findByUserId(user.getId())
                .map(SeekerProfile::getSkills)
                .ifPresent(list -> list.stream().filter(StringUtils::hasText)
                        .map(String::trim).forEach(skills::add));

        StringBuilder prompt = new StringBuilder();
        prompt.append("Tư vấn định hướng nghề nghiệp cho một người tìm việc tại Việt Nam.\n")
                .append("Học vấn: ").append(text(request.education())).append("\n")
                .append("Ngành học: ").append(text(request.major())).append("\n")
                .append("Vai trò hiện tại: ").append(text(request.currentRole())).append("\n")
                .append("Số năm kinh nghiệm: ").append(request.experienceYears() == null ? 0 : request.experienceYears()).append("\n")
                .append("Kỹ năng hiện có: ").append(skills.isEmpty() ? "Chưa có" : String.join(", ", skills)).append("\n")
                .append("Sở thích: ").append(request.interests() == null ? "" : String.join(", ", request.interests())).append("\n")
                .append("Môi trường mong muốn: ").append(text(request.workEnvironment())).append("\n")
                .append("Khu vực: ").append(text(request.location())).append("\n")
                .append("Hình thức làm việc: ").append(text(request.workMode())).append("\n")
                .append("Lương kỳ vọng (VND): ").append(request.expectedSalary() == null ? "Chưa nêu" : request.expectedSalary()).append("\n")
                .append("""
                        
                        Trả về JSON:
                        {"roles":[{"title":"...","requiredSkills":["..."],"reason":"...",
                          "competition":"...","dailyWork":"..."}],
                         "strengths":["..."],"weaknesses":["..."],"summary":"..."}
                        Quy tắc:
                        - Đề xuất 4-6 nghề phù hợp, sắp xếp theo mức độ phù hợp.
                        - requiredSkills gồm 5-8 kỹ năng cốt lõi của nghề.
                        - reason giải thích vì sao phù hợp với hồ sơ.
                        - competition mô tả mức cạnh tranh chung, không đưa ra mức lương.
                        - Không bịa mức lương; hệ thống sẽ lấy dữ liệu lương thật từ tin tuyển dụng.
                        """);
        prompt.append(languageInstruction(en));

        AiJson result = completeJson(prompt.toString(), en);
        JsonNode json = result.json();

        List<Job> activeJobs = jobRepository.findAll().stream()
                .filter(job -> job.getStatus() == JobStatus.ACTIVE)
                .toList();

        List<AiToolResponses.CareerRole> roles = new ArrayList<>();
        JsonNode roleArray = json.path("roles");
        if (roleArray.isArray()) {
            for (JsonNode node : roleArray) {
                String title = jsonText(node, "title");
                if (!StringUtils.hasText(title)) {
                    continue;
                }
                List<String> required = stringList(node, "requiredSkills");
                List<String> matched = new ArrayList<>();
                List<String> missing = new ArrayList<>();
                for (String skill : required) {
                    if (containsSkill(skills, skill)) {
                        matched.add(skill);
                    } else {
                        missing.add(skill);
                    }
                }
                int fit = required.isEmpty() ? 60
                        : clamp((int) Math.round(matched.size() * 100d / required.size()), 0, 100);
                roles.add(new AiToolResponses.CareerRole(
                        title, fit, required, matched, missing,
                        jsonText(node, "reason"),
                        jsonText(node, "competition"),
                        jsonText(node, "dailyWork"),
                        marketInfo(title, activeJobs)
                ));
            }
        }
        if (roles.isEmpty()) {
            throw new IllegalArgumentException("AI chưa đưa ra được gợi ý nghề nghiệp. Vui lòng thử lại.");
        }
        roles.sort(Comparator.comparingInt(AiToolResponses.CareerRole::fit).reversed());

        AiToolResponses.CareerAdvisorResult response = new AiToolResponses.CareerAdvisorResult(
                null, roles,
                stringList(json, "strengths"),
                stringList(json, "weaknesses"),
                jsonText(json, "summary"),
                result.provider()
        );
        AiToolResult saved = save(user, TOOL_CAREER_ADVISOR,
                "Định hướng nghề nghiệp", roles.get(0).fit(), request, response);
        return new AiToolResponses.CareerAdvisorResult(
                saved.getId(), response.roles(), response.strengths(),
                response.weaknesses(), response.summary(), response.provider());
    }

    private AiToolResponses.MarketInfo marketInfo(String roleTitle, List<Job> jobs) {
        List<String> tokens = tokens(roleTitle);
        List<Job> matched = jobs.stream()
                .filter(job -> {
                    String haystack = normalize(text(job.getTitle()) + " " + text(job.getCategory()));
                    return tokens.stream().anyMatch(token -> token.length() >= 3 && haystack.contains(token));
                })
                .toList();
        List<Job> withSalary = matched.stream()
                .filter(job -> job.getSalaryMin() != null || job.getSalaryMax() != null)
                .toList();
        Integer min = null;
        Integer max = null;
        if (!withSalary.isEmpty()) {
            min = (int) Math.round(withSalary.stream()
                    .mapToInt(job -> job.getSalaryMin() == null ? job.getSalaryMax() : job.getSalaryMin())
                    .average().orElse(0));
            max = (int) Math.round(withSalary.stream()
                    .mapToInt(job -> job.getSalaryMax() == null ? job.getSalaryMin() : job.getSalaryMax())
                    .average().orElse(0));
        }
        List<AiToolResponses.MarketJob> sample = matched.stream()
                .sorted(Comparator.comparing((Job job) -> job.getSalaryMax() == null ? 0 : job.getSalaryMax()).reversed())
                .limit(3)
                .map(job -> new AiToolResponses.MarketJob(
                        job.getId(),
                        text(job.getTitle()),
                        job.getCompany() != null ? text(job.getCompany().getName()) : "",
                        job.getSalaryMin(),
                        job.getSalaryMax()))
                .toList();
        return new AiToolResponses.MarketInfo(matched.size(), min, max, sample);
    }

    // =====================================================================
    // 4. AI Learning Roadmap
    // =====================================================================

    @Override
    @Transactional
    public AiToolResponses.LearningRoadmapResult buildRoadmap(
            AiToolRequests.LearningRoadmap request, Principal principal) {
        User user = getUser(principal);
        boolean en = isEnglish(request.language());
        int weeks = request.targetWeeks() == null ? 12 : request.targetWeeks();
        int hours = request.hoursPerWeek() == null ? 8 : request.hoursPerWeek();

        String prompt = """
                Tạo lộ trình học tập cá nhân hóa để đạt được vị trí mục tiêu.
                Vị trí mục tiêu: %s
                Trình độ hiện tại: %s
                Kỹ năng hiện có: %s
                Kỹ năng còn thiếu: %s
                Thời gian học mỗi tuần: %d giờ
                Thời gian mong muốn: %d tuần

                Trả về JSON:
                {"title":"...","totalWeeks":%d,
                 "phases":[{"title":"...","weeks":0,"focus":"...","topics":["..."],"outcome":"..."}],
                 "resources":[{"name":"...","platform":"..."}],
                 "tips":["..."]}
                Quy tắc:
                - Chia thành 4-6 giai đoạn, tổng số tuần gần với %d tuần.
                - Mỗi giai đoạn có mục tiêu rõ ràng và 3-6 nội dung học cụ thể.
                - resources chỉ nêu tên tài liệu/khóa học và nền tảng uy tín.
                - TUYỆT ĐỐI không tạo URL hay đường dẫn giả.
                - Giai đoạn cuối nên có dự án thực tế và chuẩn bị hồ sơ ứng tuyển.
                """.formatted(
                text(request.targetPosition()),
                text(request.currentLevel()),
                request.currentSkills() == null ? "" : String.join(", ", request.currentSkills()),
                request.missingSkills() == null ? "" : String.join(", ", request.missingSkills()),
                hours, weeks, weeks, weeks);
        prompt += languageInstruction(en);

        AiJson result = completeJson(prompt, en);
        JsonNode json = result.json();

        List<AiToolResponses.RoadmapPhase> phases = new ArrayList<>();
        JsonNode phaseArray = json.path("phases");
        if (phaseArray.isArray()) {
            for (JsonNode node : phaseArray) {
                String title = jsonText(node, "title");
                if (!StringUtils.hasText(title)) {
                    continue;
                }
                phases.add(new AiToolResponses.RoadmapPhase(
                        title,
                        clamp(node.path("weeks").asInt(0), 0, 52),
                        jsonText(node, "focus"),
                        cleanList(stringList(node, "topics")),
                        jsonText(node, "outcome")
                ));
            }
        }
        if (phases.isEmpty()) {
            throw new IllegalArgumentException("AI chưa tạo được lộ trình học. Vui lòng thử lại.");
        }

        List<AiToolResponses.LearningResource> resources = new ArrayList<>();
        JsonNode resourceArray = json.path("resources");
        if (resourceArray.isArray()) {
            for (JsonNode node : resourceArray) {
                String name = stripUrls(jsonText(node, "name"));
                String platform = stripUrls(jsonText(node, "platform"));
                if (StringUtils.hasText(name)) {
                    resources.add(new AiToolResponses.LearningResource(name, platform));
                }
            }
        }

        AiToolResponses.LearningRoadmapResult response = new AiToolResponses.LearningRoadmapResult(
                null,
                jsonText(json, "title").isBlank()
                        ? (en ? "Learning roadmap for " + text(request.targetPosition())
                        : "Lộ trình học cho " + text(request.targetPosition()))
                        : stripUrls(jsonText(json, "title")),
                clamp(json.path("totalWeeks").asInt(weeks), 1, 104),
                phases, resources, cleanList(stringList(json, "tips")), result.provider()
        );
        AiToolResult saved = save(user, TOOL_LEARNING_ROADMAP,
                response.title(), null, request, response);
        return new AiToolResponses.LearningRoadmapResult(
                saved.getId(), response.title(), response.totalWeeks(),
                response.phases(), response.resources(), response.tips(), response.provider());
    }

    // =====================================================================
    // 5. AI Job Description Generator
    // =====================================================================

    @Override
    @Transactional
    public AiToolResponses.JobDescriptionResult generateJobDescription(
            AiToolRequests.JobDescription request, Principal principal) {
        User user = getUser(principal);
        boolean en = isEnglish(request.language());
        Company company = companyRepository.findByUserId(user.getId()).orElse(null);
        String companyName = StringUtils.hasText(request.companyName())
                ? request.companyName()
                : (company != null ? text(company.getName()) : "");

        String prompt = """
                Viết một tin tuyển dụng (job description) chuyên nghiệp bằng ngôn ngữ yêu cầu.
                Thông tin đầu vào:
                - Vị trí: %s
                - Công ty: %s
                - Phòng ban: %s
                - Số lượng: %s
                - Cấp bậc: %s
                - Mức lương: %s
                - Địa điểm: %s
                - Hình thức làm việc: %s
                - Kinh nghiệm: %s
                - Học vấn: %s
                - Kỹ năng: %s
                - Quyền lợi bổ sung: %s
                - Giọng văn: %s

                Trả về JSON:
                {"introduction":"...","description":"...","responsibilities":["..."],
                 "requirements":["..."],"requiredSkills":["..."],"preferredSkills":["..."],
                 "benefits":["..."],"workingTime":"...","applicationProcess":"...",
                 "qualityWarnings":["..."]}
                Quy tắc:
                - Nội dung rõ ràng, hấp dẫn, không phân biệt đối xử (tuổi, giới tính, dân tộc, tôn giáo, ngoại hình).
                - Không bịa thông tin công ty, lương hoặc phúc lợi ngoài dữ liệu đã cho.
                - qualityWarnings nêu các điểm còn thiếu/chưa rõ trong thông tin đầu vào.
                - Chỉ tạo bản nháp để nhà tuyển dụng kiểm tra trước khi đăng.
                """.formatted(
                text(request.title()), text(companyName), text(request.department()),
                request.quantity() == null ? "" : request.quantity(),
                text(request.level()), salaryText(request.salaryMin(), request.salaryMax(), Boolean.TRUE.equals(request.negotiable())),
                text(request.location()), text(request.workMode()), text(request.experience()),
                text(request.education()),
                request.skills() == null ? "" : String.join(", ", request.skills()),
                text(request.benefits()), text(request.tone()));
        prompt += languageInstruction(en);

        AiJson result = completeJson(prompt, en);
        JsonNode json = result.json();
        AiToolResponses.JobDescriptionSections sections = new AiToolResponses.JobDescriptionSections(
                jsonText(json, "introduction"),
                jsonText(json, "description"),
                stringList(json, "responsibilities"),
                stringList(json, "requirements"),
                stringList(json, "requiredSkills"),
                stringList(json, "preferredSkills"),
                stringList(json, "benefits"),
                jsonText(json, "workingTime"),
                jsonText(json, "applicationProcess")
        );
        AiToolResponses.JobDescriptionResult response = new AiToolResponses.JobDescriptionResult(
                null, text(request.title()), sections,
                stringList(json, "qualityWarnings"), result.provider()
        );
        AiToolResult saved = save(user, TOOL_JOB_DESCRIPTION,
                "JD: " + text(request.title()), null, request, response);
        return new AiToolResponses.JobDescriptionResult(
                saved.getId(), response.title(), response.sections(),
                response.qualityWarnings(), response.provider());
    }

    // =====================================================================
    // 6. AI Candidate Screening
    // =====================================================================

    @Override
    @Transactional
    public AiToolResponses.CandidateScreeningResult screenCandidates(
            AiToolRequests.CandidateScreening request, Principal principal) {
        User recruiter = getUser(principal);
        Company company = companyOf(recruiter);
        Job job = jobRepository.findById(request.jobId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tuyển dụng"));
        if (!job.getCompany().getId().equals(company.getId())) {
            throw new ForbiddenOperationException("Bạn không có quyền sàng lọc hồ sơ của công ty khác");
        }
        boolean en = isEnglish(request.language());

        List<Application> applications = applicationRepository.findAllByJobId(job.getId());
        if (applications.isEmpty()) {
            return new AiToolResponses.CandidateScreeningResult(
                    null, job.getId(), text(job.getTitle()), List.of(),
                    en ? "No applications yet." : "Chưa có hồ sơ ứng tuyển nào cho tin này.", "");
        }

        List<String> required = requiredSkills(job);
        List<CandidateProfile> profiles = applications.stream()
                .limit(30)
                .map(this::buildProfile)
                .toList();

        List<AiToolResponses.ScreeningCandidate> base = new ArrayList<>();
        for (CandidateProfile profile : profiles) {
            List<String> matched = new ArrayList<>();
            List<String> missing = new ArrayList<>();
            for (String skill : required) {
                if (containsSkill(profile.skills(), skill) || containsIgnoreCase(profile.text(), skill)) {
                    matched.add(skill);
                } else {
                    missing.add(skill);
                }
            }
            int score = required.isEmpty()
                    ? keywordScore(job, profile.text())
                    : clamp((int) Math.round(matched.size() * 100d / required.size()), 0, 100);
            base.add(new AiToolResponses.ScreeningCandidate(
                    profile.application().getId(),
                    profile.user().getId(),
                    text(profile.user().getFullName()),
                    text(profile.user().getEmail()),
                    profile.application().getStatus().name(),
                    profile.application().getAppliedAt(),
                    score, matched, missing,
                    profile.experienceSummary(),
                    "",
                    List.of()
            ));
        }

        String provider = "";
        String summary = en
                ? "Scores are calculated from the job's required skills and keyword overlap with each profile. AI only explains the result."
                : "Điểm số được tính từ kỹ năng yêu cầu và mức độ trùng khớp từ khóa công việc trong từng hồ sơ. AI chỉ giải thích kết quả.";
        try {
            String prompt = buildScreeningPrompt(job, profiles, en);
            AiJson result = completeJson(prompt, en);
            JsonNode json = result.json();
            provider = result.provider();
            if (StringUtils.hasText(jsonText(json, "summary"))) {
                summary = jsonText(json, "summary");
            }
            Map<UUID, JsonNode> byId = new HashMap<>();
            JsonNode array = json.path("candidates");
            if (array.isArray()) {
                for (JsonNode node : array) {
                    String id = jsonText(node, "candidateId");
                    try {
                        byId.put(UUID.fromString(id), node);
                    } catch (Exception ignored) {
                        // Bỏ qua id không hợp lệ do AI trả về.
                    }
                }
            }
            for (int i = 0; i < base.size(); i++) {
                AiToolResponses.ScreeningCandidate item = base.get(i);
                JsonNode node = byId.get(item.candidateId());
                if (node == null) {
                    continue;
                }
                base.set(i, new AiToolResponses.ScreeningCandidate(
                        item.applicationId(), item.candidateId(), item.name(), item.email(),
                        item.applicationStatus(), item.appliedAt(), item.score(),
                        item.matchedSkills(), item.missingSkills(), item.experienceSummary(),
                        jsonText(node, "reason").isBlank()
                                ? fallbackReason(item, en)
                                : jsonText(node, "reason"),
                        stringList(node, "unverified")
                ));
            }
        } catch (Exception ex) {
            log.warn("AI screening explanation failed: {}", ex.getMessage());
            provider = "";
        }

        List<AiToolResponses.ScreeningCandidate> candidates = base.stream()
                .map(item -> item.reason().isBlank()
                        ? new AiToolResponses.ScreeningCandidate(
                        item.applicationId(), item.candidateId(), item.name(), item.email(),
                        item.applicationStatus(), item.appliedAt(), item.score(),
                        item.matchedSkills(), item.missingSkills(), item.experienceSummary(),
                        fallbackReason(item, en), item.unverified())
                        : item)
                .sorted(Comparator.comparingInt(AiToolResponses.ScreeningCandidate::score).reversed())
                .toList();

        AiToolResponses.CandidateScreeningResult response = new AiToolResponses.CandidateScreeningResult(
                null, job.getId(), text(job.getTitle()), candidates, summary, provider);
        AiToolResult saved = save(recruiter, TOOL_CANDIDATE_SCREENING,
                "Sàng lọc ứng viên: " + text(job.getTitle()),
                candidates.isEmpty() ? null : candidates.get(0).score(),
                request, response);
        return new AiToolResponses.CandidateScreeningResult(
                saved.getId(), response.jobId(), response.jobTitle(),
                response.candidates(), response.summary(), response.provider());
    }

    private String buildScreeningPrompt(Job job, List<CandidateProfile> profiles, boolean en) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("Bạn hỗ trợ nhà tuyển dụng giải thích kết quả sàng lọc CV.\n")
                .append("TUYỆT ĐỐI không dùng hoặc suy đoán tuổi, giới tính, dân tộc, tôn giáo, ngoại hình, tình trạng hôn nhân.\n")
                .append("Chỉ dựa trên kỹ năng, kinh nghiệm, học vấn và dự án liên quan.\n")
                .append("Vị trí: ").append(text(job.getTitle())).append("\n")
                .append("Kỹ năng yêu cầu: ")
                .append(String.join(", ", requiredSkills(job))).append("\n")
                .append("Mô tả: ").append(truncate(text(job.getDescription()), 2500)).append("\n")
                .append("Yêu cầu: ").append(truncate(text(job.getRequirements()), 2000)).append("\n\n")
                .append("Danh sách ứng viên:\n");
        for (CandidateProfile profile : profiles) {
            prompt.append("- candidateId: ").append(profile.user().getId())
                    .append(" | Kỹ năng: ")
                    .append(profile.skills().isEmpty() ? "Chưa có dữ liệu" : String.join(", ", profile.skills()))
                    .append(" | Kinh nghiệm: ").append(truncate(profile.experienceSummary(), 500))
                    .append(" | Học vấn: ").append(truncate(profile.educationSummary(), 300))
                    .append("\n");
        }
        prompt.append("""
                
                Trả về JSON:
                {"candidates":[{"candidateId":"...","reason":"...","unverified":["..."]}],
                 "summary":"..."}
                - reason: 1-2 câu giải thích vì sao ứng viên phù hợp/chưa phù hợp, dựa trên bằng chứng.
                - unverified: thông tin còn thiếu để xác minh.
                - Không đưa ra điểm số; hệ thống đã tính điểm từ kỹ năng.
                """);
        prompt.append(languageInstruction(en));
        return prompt.toString();
    }

    private String fallbackReason(AiToolResponses.ScreeningCandidate item, boolean en) {
        if (item.matchedSkills().isEmpty()) {
            return en
                    ? "No required skills were found in the CV data. Please review the profile manually."
                    : "Chưa tìm thấy kỹ năng yêu cầu trong dữ liệu CV. Vui lòng kiểm tra hồ sơ thủ công.";
        }
        return en
                ? "Matched " + item.matchedSkills().size() + " required skills: "
                + String.join(", ", item.matchedSkills()) + "."
                : "Đáp ứng " + item.matchedSkills().size() + " kỹ năng yêu cầu: "
                + String.join(", ", item.matchedSkills()) + ".";
    }

    // =====================================================================
    // 7. AI Talent Search
    // =====================================================================

    @Override
    @Transactional
    public AiToolResponses.TalentSearchResult searchTalent(
            AiToolRequests.TalentSearch request, Principal principal) {
        User recruiter = getUser(principal);
        Company company = companyOf(recruiter);
        boolean en = isEnglish(request.language());

        List<Application> applications = applicationRepository.findAllByJobCompanyId(company.getId());
        Map<UUID, CandidateProfile> unique = new LinkedHashMap<>();
        for (Application application : applications) {
            unique.putIfAbsent(application.getUser().getId(), buildProfile(application));
        }
        if (unique.isEmpty()) {
            return new AiToolResponses.TalentSearchResult(
                    null, new AiToolResponses.TalentSearchCriteria(List.of(), "", List.of()),
                    List.of(), en
                    ? "Only candidates who applied to your jobs can be searched."
                    : "Chỉ có thể tìm ứng viên đã ứng tuyển vào tin của bạn.", "");
        }

        List<String> fallbackTokens = tokens(request.query());
        AiToolResponses.TalentSearchCriteria criteria = new AiToolResponses.TalentSearchCriteria(
                fallbackTokens, "", fallbackTokens);
        String provider = "";
        try {
            String prompt = """
                    Chuyển yêu cầu tìm ứng viên bằng ngôn ngữ tự nhiên thành tiêu chí có cấu trúc.
                    Yêu cầu: %s
                    Trả về JSON: {"skills":["..."],"location":"...","keywords":["..."]}
                    - skills là các kỹ năng/công nghệ cần tìm.
                    - keywords là từ khóa về vị trí, kinh nghiệm, lĩnh vực.
                    - Không thêm tiêu chí nhạy cảm (tuổi, giới tính, dân tộc, tôn giáo).
                    """.formatted(truncate(request.query(), 1000));
            prompt += languageInstruction(en);
            AiJson result = completeJson(prompt, en);
            JsonNode json = result.json();
            List<String> skills = stringList(json, "skills");
            List<String> keywords = stringList(json, "keywords");
            criteria = new AiToolResponses.TalentSearchCriteria(
                    skills.isEmpty() ? fallbackTokens : skills,
                    jsonText(json, "location"),
                    keywords.isEmpty() ? fallbackTokens : keywords);
            provider = result.provider();
        } catch (Exception ex) {
            log.warn("AI talent search parsing failed: {}", ex.getMessage());
        }

        List<AiToolResponses.TalentCandidate> candidates = new ArrayList<>();
        for (CandidateProfile profile : unique.values()) {
            List<String> matched = new ArrayList<>();
            for (String skill : criteria.skills()) {
                if (containsSkill(profile.skills(), skill) || containsIgnoreCase(profile.text(), skill)) {
                    matched.add(skill);
                }
            }
            int skillScore = criteria.skills().isEmpty() ? 0
                    : (int) Math.round(matched.size() * 100d / criteria.skills().size());
            int keywordScore = 0;
            if (!criteria.keywords().isEmpty()) {
                int hits = 0;
                for (String keyword : criteria.keywords()) {
                    if (containsIgnoreCase(profile.text(), keyword)) {
                        hits++;
                    }
                }
                keywordScore = (int) Math.round(hits * 100d / criteria.keywords().size());
            }
            int score = clamp((int) Math.round(skillScore * 0.7 + keywordScore * 0.3), 0, 100);
            String reason = en
                    ? "Matched " + matched.size() + "/" + criteria.skills().size()
                    + " search skills and " + keywordScore + "% of keywords."
                    : "Khớp " + matched.size() + "/" + criteria.skills().size()
                    + " kỹ năng tìm kiếm và " + keywordScore + "% từ khóa.";
            candidates.add(new AiToolResponses.TalentCandidate(
                    profile.user().getId(),
                    text(profile.user().getFullName()),
                    profile.title(),
                    new ArrayList<>(profile.skills()),
                    profile.location(),
                    null,
                    score, matched, reason
            ));
        }
        candidates.sort(Comparator.comparingInt(AiToolResponses.TalentCandidate::score).reversed());

        AiToolResponses.TalentSearchResult response = new AiToolResponses.TalentSearchResult(
                null, criteria, candidates.stream().limit(20).toList(),
                en ? "Results are limited to candidates who applied to your jobs."
                        : "Kết quả chỉ gồm ứng viên đã ứng tuyển vào tin của bạn.",
                provider);
        AiToolResult saved = save(recruiter, TOOL_TALENT_SEARCH,
                "Tìm ứng viên: " + truncate(request.query(), 200),
                response.candidates().isEmpty() ? null : response.candidates().get(0).score(),
                request, response);
        return new AiToolResponses.TalentSearchResult(
                saved.getId(), response.criteria(), response.candidates(),
                response.summary(), response.provider());
    }

    // =====================================================================
    // 8. AI Interview Question Generator
    // =====================================================================

    @Override
    @Transactional
    public AiToolResponses.InterviewQuestionSet generateInterviewQuestions(
            AiToolRequests.InterviewQuestions request, Principal principal) {
        User user = getUser(principal);
        boolean en = isEnglish(request.language());
        int count = request.questionCount() == null ? 10 : clamp(request.questionCount(), 5, 30);
        Job job = request.jobId() == null ? null : jobRepository.findById(request.jobId()).orElse(null);
        String position = StringUtils.hasText(request.position())
                ? request.position()
                : (job != null ? text(job.getTitle()) : "");

        StringBuilder prompt = new StringBuilder();
        prompt.append("Tạo bộ câu hỏi phỏng vấn cho nhà tuyển dụng.\n")
                .append("Vị trí: ").append(position).append("\n")
                .append("Cấp bậc: ").append(text(request.level())).append("\n")
                .append("Số câu hỏi: ").append(count).append("\n")
                .append("Loại câu hỏi mong muốn: ")
                .append(request.types() == null ? "HR, chuyên môn, tình huống, hành vi, kinh nghiệm"
                        : String.join(", ", request.types())).append("\n")
                .append("Kỹ năng trọng tâm: ")
                .append(request.focusSkills() == null ? "" : String.join(", ", request.focusSkills())).append("\n");
        if (job != null) {
            prompt.append("\nTin tuyển dụng:\n")
                    .append("Mô tả: ").append(truncate(text(job.getDescription()), 3000)).append("\n")
                    .append("Yêu cầu: ").append(truncate(text(job.getRequirements()), 2500)).append("\n");
            if (job.getSkills() != null && !job.getSkills().isEmpty()) {
                prompt.append("Kỹ năng: ").append(String.join(", ", job.getSkills())).append("\n");
            }
        } else if (StringUtils.hasText(request.jobUrl())) {
            prompt.append("\nTin tuyển dụng (đọc từ đường dẫn):\n")
                    .append(truncate(webScraperService.scrape(request.jobUrl()).toPromptText(), 5000))
                    .append("\n");
        }
        prompt.append("""
                
                Trả về JSON:
                {"groups":[{"type":"HR","questions":[{"question":"...","purpose":"...",
                  "goodAnswer":"...","redFlags":["..."],"scoring":"...","followUp":"..."}]}],
                 "criteria":["..."]}
                Quy tắc:
                - Chia theo nhóm: HR, Chuyên môn, Tình huống, Hành vi, Kinh nghiệm.
                - Mỗi câu có mục đích đánh giá, dàn ý câu trả lời tốt, dấu hiệu cảnh báo,
                  thang điểm gợi ý và câu hỏi tiếp theo.
                - Không hỏi thông tin nhạy cảm hoặc phân biệt đối xử.
                - criteria là bộ tiêu chí đánh giá ứng viên cho vị trí này.
                """);
        prompt.append(languageInstruction(en));

        AiJson result = completeJson(prompt.toString(), en);
        JsonNode json = result.json();

        List<AiToolResponses.QuestionGroup> groups = new ArrayList<>();
        JsonNode groupArray = json.path("groups");
        if (groupArray.isArray()) {
            for (JsonNode groupNode : groupArray) {
                String type = jsonText(groupNode, "type");
                List<AiToolResponses.QuestionItem> questions = new ArrayList<>();
                JsonNode questionArray = groupNode.path("questions");
                if (questionArray.isArray()) {
                    for (JsonNode node : questionArray) {
                        String question = jsonText(node, "question");
                        if (!StringUtils.hasText(question)) {
                            continue;
                        }
                        questions.add(new AiToolResponses.QuestionItem(
                                question,
                                jsonText(node, "purpose"),
                                jsonText(node, "goodAnswer"),
                                stringList(node, "redFlags"),
                                jsonText(node, "scoring"),
                                jsonText(node, "followUp")
                        ));
                    }
                }
                if (!questions.isEmpty()) {
                    groups.add(new AiToolResponses.QuestionGroup(
                            StringUtils.hasText(type) ? type : "Khác", questions));
                }
            }
        }
        if (groups.isEmpty()) {
            throw new IllegalArgumentException("AI chưa tạo được bộ câu hỏi. Vui lòng thử lại.");
        }

        AiToolResponses.InterviewQuestionSet response = new AiToolResponses.InterviewQuestionSet(
                null,
                (en ? "Interview question set: " : "Bộ câu hỏi phỏng vấn: ") + position,
                groups,
                stringList(json, "criteria"),
                result.provider()
        );
        AiToolResult saved = save(user, TOOL_INTERVIEW_QUESTIONS,
                response.title(), null, request, response);
        return new AiToolResponses.InterviewQuestionSet(
                saved.getId(), response.title(), response.groups(),
                response.criteria(), response.provider());
    }

    // =====================================================================
    // History
    // =====================================================================

    @Override
    @Transactional(readOnly = true)
    public List<AiToolResponses.HistoryItem> history(String tool, Principal principal) {
        User user = getUser(principal);
        List<AiToolResult> items = StringUtils.hasText(tool)
                ? aiToolResultRepository.findTop20ByUserIdAndToolOrderByCreatedAtDesc(user.getId(), tool)
                : aiToolResultRepository.findTop20ByUserIdOrderByCreatedAtDesc(user.getId());
        return items.stream()
                .map(item -> new AiToolResponses.HistoryItem(
                        item.getId(), item.getTool(), item.getTitle(),
                        item.getScore(), item.getCreatedAt()))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AiToolResponses.HistoryDetail historyDetail(UUID id, Principal principal) {
        User user = getUser(principal);
        AiToolResult item = aiToolResultRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy kết quả"));
        return new AiToolResponses.HistoryDetail(
                item.getId(), item.getTool(), item.getTitle(), item.getScore(),
                item.getCreatedAt(), item.getResultData());
    }

    // =====================================================================
    // Helpers
    // =====================================================================

    private User getUser(Principal principal) {
        if (principal == null) {
            throw new ResourceNotFoundException("Người dùng không tồn tại");
        }
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
    }

    private Company companyOf(User user) {
        return companyRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Doanh nghiệp của bạn chưa tạo hồ sơ"));
    }

    private AiJson completeJson(String prompt, boolean en) {
        AiClient.AiResult result = aiClient.complete(jsonSystem(en), prompt, false);
        try {
            return new AiJson(parseJson(result.content()), result.provider());
        } catch (Exception ex) {
            log.warn("Không parse được JSON từ AI: {}", ex.getMessage());
            throw new IllegalArgumentException(
                    en ? "AI returned an invalid response. Please try again."
                            : "AI trả về dữ liệu không hợp lệ. Vui lòng thử lại.");
        }
    }

    private JsonNode parseJson(String content) throws Exception {
        String cleaned = content == null ? "" : content.trim();
        if (cleaned.startsWith("```")) {
            cleaned = cleaned.replaceFirst("^```(?:json)?\\s*", "");
            cleaned = cleaned.replaceFirst("\\s*```$", "");
        }
        int start = cleaned.indexOf('{');
        int end = cleaned.lastIndexOf('}');
        if (start >= 0 && end > start) {
            cleaned = cleaned.substring(start, end + 1);
        }
        return objectMapper.readTree(cleaned);
    }

    private String jsonSystem(boolean en) {
        return "Bạn là chuyên gia tư vấn nghề nghiệp và tuyển dụng tại Việt Nam. "
                + "Chỉ trả về MỘT đối tượng JSON hợp lệ, không bọc trong markdown, không thêm chữ nào ngoài JSON. "
                + (en ? "All human-readable values must be in English." : "Toàn bộ nội dung bằng tiếng Việt.");
    }

    private String languageInstruction(boolean en) {
        return en
                ? "\nWrite every human-readable value in English."
                : "\nViết toàn bộ nội dung bằng tiếng Việt.";
    }

    private AiToolResult save(User user, String tool, String title, Integer score,
                              Object input, Object result) {
        AiToolResult entity = AiToolResult.builder()
                .user(user)
                .tool(tool)
                .title(truncate(title, 250))
                .score(score)
                .inputData(toJson(input))
                .resultData(toJson(result))
                .build();
        return aiToolResultRepository.save(entity);
    }

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception ex) {
            log.warn("Không serialize được kết quả AI: {}", ex.getMessage());
            return "{}";
        }
    }

    private List<String> requiredSkills(Job job) {
        if (job.getSkills() == null) {
            return List.of();
        }
        // Bỏ qua giá trị rỗng hoặc vô nghĩa như "Không yêu cầu", "N/A"...
        return job.getSkills().stream()
                .filter(StringUtils::hasText)
                .map(String::trim)
                .filter(skill -> !isPlaceholderSkill(skill))
                .distinct()
                .limit(20)
                .toList();
    }

    /** Loại bỏ các giá trị kỹ năng vô nghĩa như "Không yêu cầu", "N/A"... */
    private boolean isPlaceholderSkill(String value) {
        String normalized = normalize(value);
        return normalized.length() < 2
                || PLACEHOLDER_SKILLS.contains(normalized)
                || normalized.startsWith("khong yeu cau")
                || normalized.startsWith("khong can");
    }

    private int keywordScore(Job job, String candidateText) {
        List<String> tokens = tokens(text(job.getTitle()) + " " + text(job.getDescription()));
        if (tokens.isEmpty()) {
            return 50;
        }
        long hits = tokens.stream().filter(token -> containsIgnoreCase(candidateText, token)).count();
        return clamp((int) Math.round(hits * 100d / tokens.size()), 0, 100);
    }

    private CandidateProfile buildProfile(Application application) {
        User user = application.getUser();
        Cv cv = cvRepository.findByUserIdOrderByUpdatedAtDesc(user.getId()).stream()
                .findFirst().orElse(null);
        SeekerProfile profile = seekerProfileRepository.findByUserId(user.getId()).orElse(null);

        Set<String> skills = new LinkedHashSet<>();
        if (cv != null && cv.getSkills() != null) {
            cv.getSkills().stream().map(CvSkill::getName).filter(StringUtils::hasText)
                    .map(String::trim).forEach(skills::add);
        }
        if (profile != null && profile.getSkills() != null) {
            profile.getSkills().stream().filter(StringUtils::hasText).map(String::trim).forEach(skills::add);
        }

        StringBuilder text = new StringBuilder();
        if (cv != null) {
            text.append(cvToText(cv));
        }
        if (profile != null) {
            text.append("\n").append(text(profile.getTitle())).append("\n")
                    .append(text(profile.getBio())).append("\n");
        }
        text.append("\n").append(text(application.getCoverLetter()));

        StringBuilder experience = new StringBuilder();
        if (cv != null && cv.getExperiences() != null) {
            cv.getExperiences().stream().limit(4).forEach(item -> {
                if (StringUtils.hasText(item.getPosition()) || StringUtils.hasText(item.getCompany())) {
                    experience.append(text(item.getPosition()));
                    if (StringUtils.hasText(item.getCompany())) {
                        experience.append(" @ ").append(text(item.getCompany()));
                    }
                    experience.append("; ");
                }
            });
        }
        StringBuilder education = new StringBuilder();
        if (cv != null && cv.getEducations() != null) {
            cv.getEducations().stream().limit(2).forEach(item -> {
                if (StringUtils.hasText(item.getSchool())) {
                    education.append(text(item.getSchool()));
                    if (StringUtils.hasText(item.getDegree())) {
                        education.append(" - ").append(text(item.getDegree()));
                    }
                    education.append("; ");
                }
            });
        }

        String title = profile != null && StringUtils.hasText(profile.getTitle())
                ? profile.getTitle()
                : (cv != null ? text(cv.getTargetPosition()) : "");
        String location = cv != null && cv.getPersonalInfo() != null
                ? text(cv.getPersonalInfo().getAddress())
                : "";
        return new CandidateProfile(
                application, user, skills, text.toString(),
                truncate(experience.toString(), 500),
                truncate(education.toString(), 300),
                title, location
        );
    }

    private String cvToText(Cv cv) {
        StringBuilder sb = new StringBuilder();
        CvPersonalInfo info = cv.getPersonalInfo();
        if (info != null) {
            sb.append("Họ tên: ").append(text(info.getFullName())).append("\n")
                    .append("Vị trí mong muốn: ").append(text(info.getDesiredPosition())).append("\n")
                    .append("Giới thiệu: ").append(text(info.getSummary())).append("\n");
        }
        if (cv.getExperiences() != null) {
            for (CvExperience item : cv.getExperiences()) {
                sb.append("- ").append(text(item.getPosition()));
                if (StringUtils.hasText(item.getCompany())) {
                    sb.append(" tại ").append(item.getCompany());
                }
                sb.append(" (").append(text(item.getStartDate())).append(" - ")
                        .append(Boolean.TRUE.equals(item.getCurrent()) ? "Hiện tại" : text(item.getEndDate()))
                        .append(")\n").append(text(item.getDescription())).append("\n");
            }
        }
        if (cv.getEducations() != null) {
            for (CvEducation item : cv.getEducations()) {
                sb.append("- ").append(text(item.getSchool())).append(" - ")
                        .append(text(item.getDegree())).append(" ").append(text(item.getMajor()))
                        .append(" (").append(text(item.getStartDate())).append(" - ")
                        .append(text(item.getEndDate())).append(")\n");
            }
        }
        if (cv.getProjects() != null) {
            for (CvProject item : cv.getProjects()) {
                sb.append("- Dự án: ").append(text(item.getName())).append(" - ")
                        .append(text(item.getRole())).append("\n")
                        .append(text(item.getTechnologies())).append("\n")
                        .append(text(item.getDescription())).append("\n");
            }
        }
        if (cv.getSkills() != null) {
            sb.append("Kỹ năng: ");
            sb.append(String.join(", ", cv.getSkills().stream()
                    .map(CvSkill::getName).filter(StringUtils::hasText).toList()));
            sb.append("\n");
        }
        return sb.toString();
    }

    private boolean containsSkill(Collection<String> skills, String target) {
        String normalizedTarget = normalize(target);
        if (!StringUtils.hasText(normalizedTarget)) {
            return false;
        }
        for (String skill : skills) {
            String normalizedSkill = normalize(skill);
            if (normalizedSkill.contains(normalizedTarget) || normalizedTarget.contains(normalizedSkill)) {
                return true;
            }
        }
        return false;
    }

    private boolean containsIgnoreCase(String haystack, String needle) {
        if (!StringUtils.hasText(haystack) || !StringUtils.hasText(needle)) {
            return false;
        }
        return normalize(haystack).contains(normalize(needle));
    }

    private List<String> tokens(String value) {
        if (!StringUtils.hasText(value)) {
            return List.of();
        }
        LinkedHashSet<String> result = new LinkedHashSet<>();
        for (String token : TOKEN_SPLIT.split(value)) {
            String normalized = normalize(token);
            if (normalized.length() >= 2 && !STOP_WORDS.contains(normalized)) {
                result.add(normalized);
            }
            if (result.size() >= 30) {
                break;
            }
        }
        return new ArrayList<>(result);
    }

    private String normalize(String value) {
        if (value == null) {
            return "";
        }
        String normalized = Normalizer.normalize(value.toLowerCase(Locale.ROOT), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");
        return normalized.replaceAll("\\s+", " ").trim();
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

    private List<String> cleanList(List<String> items) {
        return items.stream().map(this::stripUrls).filter(StringUtils::hasText).toList();
    }

    private String stripUrls(String value) {
        if (value == null) {
            return "";
        }
        return URL_PATTERN.matcher(value).replaceAll("").trim();
    }

    private String jsonText(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return value.isTextual() ? value.asText().trim() : "";
    }

    private String salaryText(Integer min, Integer max, boolean negotiable) {
        if (negotiable) {
            return "Thỏa thuận";
        }
        if (min == null && max == null) {
            return "Chưa cung cấp";
        }
        if (min != null && max != null) {
            return min + " - " + max + " VND";
        }
        return (min != null ? "Từ " + min : "Lên đến " + max) + " VND";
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

    private int clamp(int value, int min, int max) {
        return Math.max(min, Math.min(max, value));
    }

    private boolean isEnglish(String language) {
        return StringUtils.hasText(language) && language.toLowerCase(Locale.ROOT).startsWith("en");
    }

    private record AiJson(JsonNode json, String provider) {
    }

    private record CandidateProfile(
            Application application,
            User user,
            Set<String> skills,
            String text,
            String experienceSummary,
            String educationSummary,
            String title,
            String location
    ) {
    }

    private static final Set<String> STOP_WORDS = Set.of(
            "va", "cua", "cho", "voi", "cac", "nhung", "mot", "trong", "khi", "de",
            "la", "co", "khong", "duoc", "can", "tai", "tu", "den", "theo", "ve",
            "and", "the", "for", "with", "from", "that", "this", "are", "you",
            "will", "our", "your", "job", "work", "team", "thanh", "pho",
            "cong", "ty", "tnhh", "yeu", "cau", "chinh", "thu", "nhap"
    );

    private static final Set<String> PLACEHOLDER_SKILLS = Set.of(
            "khong yeu cau", "khong can", "khong co", "khong", "n/a", "na",
            "none", "null", "-", "bat buoc", "khong bat buoc"
    );
}
