package com.jobportal.backend.dto.request;

import com.jobportal.backend.entity.InterviewResult;
import com.jobportal.backend.entity.InterviewStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateInterviewStatusRequest(
        @NotNull(message = "Trạng thái phỏng vấn không được để trống")
        InterviewStatus status,

        InterviewResult result
) {}
