package com.jobportal.backend.exception;

/**
 * Ném ra khi chưa cấu hình API key AI hoặc mọi nhà cung cấp đều lỗi.
 */
public class AiUnavailableException extends RuntimeException {
    public AiUnavailableException(String message) {
        super(message);
    }
}
