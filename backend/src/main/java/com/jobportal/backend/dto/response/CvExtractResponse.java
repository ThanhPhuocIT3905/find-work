package com.jobportal.backend.dto.response;

/**
 * Kết quả trích xuất nội dung từ file CV người dùng tải lên.
 * Text được dùng trực tiếp cho các tính năng AI (ATS, matching, cover letter).
 */
public record CvExtractResponse(
        String fileName,
        String format,
        int charCount,
        String text
) {
}
