package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.Size;

import java.util.UUID;

/**
 * Phân tích CV. Người dùng có thể chọn CV đã lưu (cvId) hoặc tải file lên (cvText).
 */
public record AiAnalyzeRequest(
        UUID cvId,

        UUID jobId,

        @Size(max = 30000, message = "Mô tả công việc tối đa 30000 ký tự")
        String jobDescription,

        @Size(max = 1000, message = "Đường dẫn tin tuyển dụng tối đa 1000 ký tự")
        String jobUrl,

        @Size(max = 60000, message = "Nội dung CV quá dài, vui lòng rút gọn")
        String cvText,

        @Size(max = 200, message = "Vị trí ứng tuyển tối đa 200 ký tự")
        String targetPosition
) {
}
