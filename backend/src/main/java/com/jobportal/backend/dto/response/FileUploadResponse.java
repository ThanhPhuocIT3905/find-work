package com.jobportal.backend.dto.response;

// Phản hồi tải lên tệp
public record FileUploadResponse(
        String fileName,
        String fileUrl,
        String contentType,
        long size
) {}
