package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.Size;

import java.util.UUID;

/**
 * Tạo cover letter. cvId có thể bỏ trống nếu gửi cvText từ file tải lên.
 */
public record AiCoverLetterRequest(
        UUID cvId,

        UUID jobId,

        @Size(max = 200)
        String companyName,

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
