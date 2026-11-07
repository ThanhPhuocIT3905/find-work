package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AiGenerateRequest(
        @NotBlank(message = "Trường cần tạo nội dung không được để trống")
        String field,

        @Size(max = 150)
        String targetPosition,

        @Size(max = 6000)
        String context,

        @Size(max = 6000)
        String jobDescription
) {
}
