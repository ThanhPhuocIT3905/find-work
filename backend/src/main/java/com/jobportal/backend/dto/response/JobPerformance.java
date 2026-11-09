package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.JobStatus;

import java.time.Instant;
import java.util.UUID;

public record JobPerformance(
        UUID id,
        String title,
        JobStatus status,
        long applications,
        Instant deadline,
        Instant createdAt
) {}
