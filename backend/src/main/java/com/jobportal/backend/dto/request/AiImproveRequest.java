package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AiImproveRequest(
        @NotBlank(message = "Nội dung cần cải thiện không được để trống")
        @Size(max = 6000, message = "Nội dung tối đa 6000 ký tự")
        String content,

        @Size(max = 50)
        String field,

        @Size(max = 150)
        String targetPosition,

        @Size(max = 6000)
        String jobDescription
) {
}
