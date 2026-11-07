package com.jobportal.backend.exception;

/**
 * Ném ra khi không tìm thấy tài nguyên (trả về HTTP 404).
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
