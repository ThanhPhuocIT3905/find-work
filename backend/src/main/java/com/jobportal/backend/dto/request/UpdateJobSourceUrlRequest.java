package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.Size;

/**
 * Admin bổ sung hoặc xóa link tin gốc của một tin tuyển dụng.
 * Chuỗi rỗng/null nghĩa là xóa link.
 */
public record UpdateJobSourceUrlRequest(
        @Size(max = 1000, message = "Link tin gốc tối đa 1000 ký tự")
        String sourceUrl
) {
}
