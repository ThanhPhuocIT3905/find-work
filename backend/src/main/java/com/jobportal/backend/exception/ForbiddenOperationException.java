package com.jobportal.backend.exception;

/**
 * Ném ra khi người dùng không có quyền thực hiện thao tác (trả về HTTP 403).
 */
public class ForbiddenOperationException extends RuntimeException {
    public ForbiddenOperationException(String message) {
        super(message);
    }
}
