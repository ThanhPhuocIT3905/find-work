package com.jobportal.backend.dto.response;

/**
 * Một ngành nghề kèm số tin tuyển dụng đang mở.
 */
public record CategoryResponse(String name, long jobCount) {
}
