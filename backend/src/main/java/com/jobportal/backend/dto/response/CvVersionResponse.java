package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.CvVersion;

import java.time.Instant;
import java.util.UUID;

public record CvVersionResponse(
        UUID id,
        String name,
        String snapshot,
        Instant createdAt
) {
    public static CvVersionResponse fromEntity(CvVersion version) {
        return new CvVersionResponse(
                version.getId(),
                version.getName(),
                version.getSnapshot(),
                version.getCreatedAt()
        );
    }
}
