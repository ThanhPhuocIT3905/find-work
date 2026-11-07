package com.jobportal.backend.exception;

/**
 * Ném ra khi người dùng chưa được xác thực (trả về HTTP 401).
 */
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) {
        super(message);
    }
}
