package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record ApplyJobRequest(
        @NotNull(message = "ID công việc không được để trống")
        UUID jobId,

        @NotBlank(message = "Đường dẫn CV (resumeUrl) không được để trống")
        String resumeUrl,

        String coverLetter
) {}
