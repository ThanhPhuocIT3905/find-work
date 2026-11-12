package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.Size;
import java.util.List;

public record SeekerProfileRequest(
        @Size(max = 150, message = "Họ tên tối đa 150 ký tự")
        String fullName,

        @Size(max = 20, message = "Số điện thoại tối đa 20 ký tự")
        String phone,

        @Size(max = 150, message = "Khu vực tối đa 150 ký tự")
        String location,

        @Size(max = 150, message = "Tiêu đề tối đa 150 ký tự")
        String title,

        String bio,
        String resumeUrl,
        List<String> skills,

        // Học vấn & Ngoại ngữ
        @Size(max = 200) String university,
        @Size(max = 200) String major,
        Integer graduationYear,
        @Size(max = 50) String gpa,
        @Size(max = 100) String englishCert,
        @Size(max = 100) String koreanCert,
        List<LanguageItem> otherLanguages,

        // Điều kiện mong muốn
        @Size(max = 150) String desiredPosition,
        @Size(max = 150) String jobCategory,
        @Size(max = 50) String experienceMonths,
        @Size(max = 50) String currentSalary,
        @Size(max = 50) String workMode,

        // Kinh nghiệm & Dự án
        List<ExperienceItem> experiences,
        List<ProjectItem> projects
) {
    public record LanguageItem(
            String language,
            String certificate
    ) {}

    public record ExperienceItem(
            String id,
            String company,
            String position,
            String startDate,
            String endDate,
            Boolean current,
            String description
    ) {}

    public record ProjectItem(
            String id,
            String name,
            String role,
            String technologies,
            String link,
            String description
    ) {}
}
