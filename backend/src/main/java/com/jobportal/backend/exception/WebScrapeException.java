package com.jobportal.backend.exception;

/**
 * Lỗi khi đọc nội dung một đường dẫn (link JD, website công ty) qua WaterCrawl.
 * Message được trả về trực tiếp cho người dùng nên cần viết bằng tiếng Việt dễ hiểu.
 */
public class WebScrapeException extends RuntimeException {

    public WebScrapeException(String message) {
        super(message);
    }

    public WebScrapeException(String message, Throwable cause) {
        super(message, cause);
    }
}
