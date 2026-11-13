package com.jobportal.backend.dto.response;

import com.jobportal.backend.dto.request.SeekerProfileRequest.ExperienceItem;
import com.jobportal.backend.dto.request.SeekerProfileRequest.LanguageItem;
import com.jobportal.backend.dto.request.SeekerProfileRequest.ProjectItem;
import com.jobportal.backend.entity.SeekerProfile;
import com.jobportal.backend.util.MediaUrls;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record SeekerProfileResponse(
        UUID id,
        UUID userId,
        String fullName,
        String phone,
        String location,
        String title,
        String bio,
        String resumeUrl,
        List<String> skills,

        // Học vấn & Ngoại ngữ
        String university,
        String major,
        Integer graduationYear,
        String gpa,
        String englishCert,
        String koreanCert,
        List<LanguageItem> otherLanguages,

        // Điều kiện mong muốn
        String desiredPosition,
        String jobCategory,
        String experienceMonths,
        String currentSalary,
        String workMode,

        // Kinh nghiệm & Dự án
        List<ExperienceItem> experiences,
        List<ProjectItem> projects,

        Instant createdAt,
        Instant updatedAt
) {
    public static SeekerProfileResponse fromEntity(SeekerProfile profile) {
        return new SeekerProfileResponse(
                profile.getId(),
                profile.getUser().getId(),
                profile.getFullName(),
                profile.getPhone(),
                null,
                profile.getTitle(),
                profile.getBio(),
                MediaUrls.normalize(profile.getResumeUrl()),
                profile.getSkills() == null ? List.of() : profile.getSkills(),
                null,
                null,
                null,
                null,
                null,
                null,
                List.of(),
                null,
                null,
                null,
                null,
                "ALL",
                List.of(),
                List.of(),
                profile.getCreatedAt(),
                profile.getUpdatedAt()
        );
    }
}
