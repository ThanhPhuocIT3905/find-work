package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.SeekerProfile;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record SeekerProfileResponse(
        UUID id,
        UUID userId,
        String fullName,
        String phone,
        String title,
        String bio,
        String resumeUrl,
        List<String> skills,
        Instant createdAt,
        Instant updatedAt
) {
    public static SeekerProfileResponse fromEntity(SeekerProfile profile) {
        return new SeekerProfileResponse(
                profile.getId(),
                profile.getUser().getId(),
                profile.getFullName(),
                profile.getPhone(),
                profile.getTitle(),
                profile.getBio(),
                profile.getResumeUrl(),
                profile.getSkills(),
                profile.getCreatedAt(),
                profile.getUpdatedAt()
        );
    }
}
