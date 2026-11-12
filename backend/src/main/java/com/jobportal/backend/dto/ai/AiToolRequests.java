package com.jobportal.backend.dto.ai;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;
import java.util.UUID;

/**
 * Request DTO cho 8 công cụ AI mới.
 * Dùng record lồng nhau để giữ toàn bộ hợp đồng API trong một chỗ.
 */
public final class AiToolRequests {

    private AiToolRequests() {
    }

    public record StartInterview(
            @Size(max = 200, message = "Vị trí tối đa 200 ký tự")
            String position,
            @Size(max = 100) String industry,
            @Size(max = 50) String level,
            @Size(max = 50) String interviewType,
            @Size(max = 50) String difficulty,
            @Size(max = 10) String language,
            UUID jobId,
            @Size(max = 1000, message = "Đường dẫn tin tuyển dụng tối đa 1000 ký tự")
            String jobUrl,
            @Min(value = 3, message = "Cần ít nhất 3 câu hỏi")
            @Max(value = 15, message = "Tối đa 15 câu hỏi")
            Integer questionCount
    ) {
    }

    public record EvaluateAnswer(
            UUID sessionId,
            @Size(max = 2000) String question,
            @NotBlank(message = "Vui lòng nhập câu trả lời")
            @Size(max = 8000, message = "Câu trả lời tối đa 8000 ký tự")
            String answer,
            @Size(max = 200) String position,
            @Size(max = 10) String language
    ) {
    }

    public record InterviewSummary(
            UUID sessionId,
            @Size(max = 200) String position,
            @Size(max = 10) String language,
            @NotEmpty(message = "Chưa có câu trả lời nào")
            @Valid
            List<SummaryItem> items
    ) {
        public record SummaryItem(
                @Size(max = 2000) String question,
                @Size(max = 8000) String answer,
                Integer score
        ) {
        }
    }

    public record SkillGap(
            @Size(max = 200, message = "Vị trí tối đa 200 ký tự")
            String targetPosition,
            UUID cvId,
            UUID jobId,
            @Size(max = 30000, message = "Mô tả công việc tối đa 30000 ký tự")
            String jobDescription,
            @Size(max = 1000, message = "Đường dẫn tin tuyển dụng tối đa 1000 ký tự")
            String jobUrl,
            List<String> skills,
            @Size(max = 10) String language
    ) {
    }

    public record CareerAdvisor(
            @Size(max = 200) String education,
            @Size(max = 200) String major,
            @Size(max = 100) String currentRole,
            @Min(0) @Max(60) Integer experienceYears,
            List<String> skills,
            List<String> interests,
            @Size(max = 100) String workEnvironment,
            @Min(0) Integer expectedSalary,
            @Size(max = 100) String location,
            @Size(max = 50) String workMode,
            @Size(max = 10) String language
    ) {
    }

    public record LearningRoadmap(
            @NotBlank(message = "Vui lòng nhập vị trí mục tiêu")
            @Size(max = 200, message = "Vị trí tối đa 200 ký tự")
            String targetPosition,
            @Size(max = 100) String currentLevel,
            List<String> currentSkills,
            List<String> missingSkills,
            @Min(1) @Max(60) Integer hoursPerWeek,
            @Min(2) @Max(52) Integer targetWeeks,
            @Size(max = 10) String language
    ) {
    }

    public record JobDescription(
            @NotBlank(message = "Vui lòng nhập tên vị trí")
            @Size(max = 200, message = "Tên vị trí tối đa 200 ký tự")
            String title,
            @Size(max = 200) String companyName,
            @Size(max = 100) String department,
            Integer quantity,
            Integer salaryMin,
            Integer salaryMax,
            Boolean negotiable,
            @Size(max = 150) String location,
            @Size(max = 50) String workMode,
            @Size(max = 50) String experience,
            @Size(max = 100) String education,
            List<String> skills,
            @Size(max = 2000) String benefits,
            @Size(max = 50) String level,
            @Size(max = 50) String tone,
            @Size(max = 10) String language
    ) {
    }

    public record CandidateScreening(
            @NotNull(message = "Vui lòng chọn tin tuyển dụng")
            UUID jobId,
            @Size(max = 10) String language
    ) {
    }

    public record TalentSearch(
            @NotBlank(message = "Vui lòng nhập yêu cầu tìm kiếm")
            @Size(max = 1000, message = "Yêu cầu tìm kiếm tối đa 1000 ký tự")
            String query,
            @Size(max = 10) String language
    ) {
    }

    public record InterviewQuestions(
            UUID jobId,
            @Size(max = 200) String position,
            @Size(max = 50) String level,
            @Size(max = 1000, message = "Đường dẫn tin tuyển dụng tối đa 1000 ký tự")
            String jobUrl,
            @Min(value = 5, message = "Cần ít nhất 5 câu hỏi")
            @Max(value = 30, message = "Tối đa 30 câu hỏi")
            Integer questionCount,
            List<String> types,
            List<String> focusSkills,
            @Size(max = 10) String language
    ) {
    }
}
