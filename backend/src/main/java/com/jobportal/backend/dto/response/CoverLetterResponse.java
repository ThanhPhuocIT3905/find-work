package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.CoverLetter;

import java.time.Instant;
import java.util.UUID;

/**
 * Phản hồi thông tin một cover letter.
 */
public record CoverLetterResponse(
        UUID id,
        UUID userId,
        UUID jobId,
        String title,
        String position,
        String companyName,
        String content,
        String language,
        String style,
        String length,
        Integer version,
        String status,
        Instant createdAt,
        Instant updatedAt
) {

    public static CoverLetterResponse fromEntity(CoverLetter cl) {
        return new CoverLetterResponse(
                cl.getId(),
                cl.getUserId(),
                cl.getJob() != null ? cl.getJob().getId() : null,
                cl.getTitle(),
                cl.getPosition(),
                cl.getCompanyName(),
                cl.getContent(),
                cl.getLanguage(),
                cl.getStyle(),
                cl.getLength(),
                cl.getVersion(),
                cl.getStatus() != null ? cl.getStatus().name() : null,
                cl.getCreatedAt(),
                cl.getUpdatedAt()
        );
    }
}
