package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.SeekerProfile;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record CandidateSearchResponse(
        UUID userId,
        String fullName,
        String email,
        String phone,
        String avatarUrl,
        String title,
        String bio,
        List<String> skills,
        String resumeUrl,
        boolean hasCv,
        Instant updatedAt
) {
    public static CandidateSearchResponse fromEntity(SeekerProfile profile) {
        var user = profile.getUser();
        String fullName = profile.getFullName() != null && !profile.getFullName().isBlank()
                ? profile.getFullName()
                : user.getFullName();
        String phone = profile.getPhone() != null && !profile.getPhone().isBlank()
                ? profile.getPhone()
                : user.getPhone();
        String resumeUrl = profile.getResumeUrl();
        return new CandidateSearchResponse(
                user.getId(),
                fullName,
                user.getEmail(),
                phone,
                user.getAvatarUrl(),
                profile.getTitle(),
                profile.getBio(),
                profile.getSkills() == null ? List.of() : profile.getSkills(),
                resumeUrl,
                resumeUrl != null && !resumeUrl.isBlank(),
                profile.getUpdatedAt()
        );
    }
}
