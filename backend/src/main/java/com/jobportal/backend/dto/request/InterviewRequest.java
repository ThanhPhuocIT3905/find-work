package com.jobportal.backend.dto.request;

import com.jobportal.backend.entity.InterviewMode;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public record InterviewRequest(
        @NotNull(message = "Vui lòng chọn hồ sơ ứng viên")
        UUID applicationId,

        @NotNull(message = "Vui lòng chọn thời gian phỏng vấn")
        Instant scheduledAt,

        Integer durationMinutes,

        @NotNull(message = "Vui lòng chọn hình thức phỏng vấn")
        InterviewMode mode,

        @Size(max = 255, message = "Địa điểm tối đa 255 ký tự")
        String location,

        String meetingLink,

        @Size(max = 150, message = "Tên người phỏng vấn tối đa 150 ký tự")
        String interviewerName,

        String notes
) {}
