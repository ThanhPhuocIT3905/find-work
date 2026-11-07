package com.jobportal.backend.dto.request;

import com.jobportal.backend.entity.JobType;
import com.jobportal.backend.entity.JobStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public record JobRequest(
        @NotBlank(message = "Tiêu đề công việc không được để trống")
        @Size(max = 200, message = "Tiêu đề tối đa 200 ký tự")
        String title,

        @NotBlank(message = "Mô tả công việc không được để trống")
        String description,

        String requirements,
        String benefits,
        String experience,
        String level,
        String education,
        Integer quantity,
        String workMode,
        String location,
        String category,
        Integer salaryMin,
        Integer salaryMax,
        Boolean isNegotiable,
        String currency,

        @NotNull(message = "Loại công việc không được để trống")
        JobType jobType,

        JobStatus status,
        List<String> skills,
        Instant deadline
) {}