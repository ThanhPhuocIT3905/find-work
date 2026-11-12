package com.jobportal.backend.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Cấu hình dịch vụ WaterCrawl dùng để đọc nội dung trang web (JD, website công ty).
 *
 * <p>Mặc định dùng WaterCrawl Cloud để không phải chạy thêm Django/Celery/Redis/
 * Playwright trên VPS nhỏ. Có thể đổi {@code base-url} sang instance tự dựng.</p>
 */
@Component
@ConfigurationProperties(prefix = "app.watercrawl")
@Getter
@Setter
public class WaterCrawlProperties {

    /** Địa chỉ API WaterCrawl (cloud hoặc self-host). */
    private String baseUrl = "https://app.watercrawl.dev";

    /** API key, truyền qua biến môi trường WATERCRAWL_API_KEY. */
    private String apiKey;

    /** Thời gian tối đa chờ một trang được xử lý xong (giây). */
    private int timeoutSeconds = 45;

    /** Khoảng nghỉ giữa các lần hỏi trạng thái (mili giây). */
    private int pollIntervalMs = 1500;

    /** Giới hạn số ký tự Markdown trả về để tránh prompt quá dài. */
    private int maxContentChars = 24000;

    /** Chỉ dùng cho môi trường kiểm thử: cho phép cào địa chỉ nội bộ. */
    private boolean allowPrivateHosts = false;
}
