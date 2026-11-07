package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

/**
 * So khớp CV với tin tuyển dụng. cvId có thể bỏ trống nếu gửi cvText từ file tải lên.
 */
public record AiMatchRequest(
        UUID cvId,

        @NotNull(message = "ID việc làm không được để trống")
        UUID jobId,

        @Size(max = 60000, message = "Nội dung CV quá dài, vui lòng rút gọn")
        String cvText,

        @Size(max = 200, message = "Vị trí ứng tuyển tối đa 200 ký tự")
        String targetPosition
) {
}
