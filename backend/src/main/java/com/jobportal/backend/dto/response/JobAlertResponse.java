package com.jobportal.backend.dto.response;

import java.time.Instant;
import java.util.UUID;

public record JobAlertResponse(
        UUID id,
        String email,
        String keyword,
        String location,
        String category,
        Instant createdAt
) {}
