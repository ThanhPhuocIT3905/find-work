package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.Cv;

import java.time.Instant;
import java.util.UUID;

public record CvSummaryResponse(
        UUID id,
        String name,
        String templateCode,
        String accentColor,
        String targetPosition,
        String status,
        int experienceCount,
        int skillCount,
        Instant createdAt,
        Instant updatedAt
) {
    public static CvSummaryResponse fromEntity(Cv cv) {
        return new CvSummaryResponse(
                cv.getId(),
                cv.getName(),
                cv.getTemplateCode(),
                cv.getAccentColor(),
                cv.getTargetPosition(),
                cv.getStatus(),
                cv.getExperiences().size(),
                cv.getSkills().size(),
                cv.getCreatedAt(),
                cv.getUpdatedAt()
        );
    }
}
