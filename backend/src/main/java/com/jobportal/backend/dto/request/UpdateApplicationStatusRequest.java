package com.jobportal.backend.dto.request;

import com.jobportal.backend.entity.ApplicationStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateApplicationStatusRequest(
        @NotNull(message = "Trạng thái ứng tuyển không được để trống")
        ApplicationStatus status
) {}
