package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record ApplyJobRequest(
        @NotNull(message = "ID công việc không được để trống")
        UUID jobId,

        String resumeUrl,

        UUID cvId,

        String coverLetter
) {}
