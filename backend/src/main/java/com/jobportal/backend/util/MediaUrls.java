package com.jobportal.backend.util;

import org.springframework.util.StringUtils;

/**
 * Chuẩn hoá URL file media (avatar, logo, banner, CV) trước khi trả về client.
 *
 * <p>Trước đây URL được tạo từ request context nên khi backend chạy sau reverse
 * proxy hoặc khi dữ liệu được tạo ở môi trường local, giá trị
 * {@code http://localhost:8080/...} bị lưu vào database và hiển thị sai trên
 * bản deploy. Lớp này thay phần gốc localhost bằng địa chỉ công khai được cấu
 * hình qua {@code app.public-base-url} (biến môi trường
 * {@code APP_PUBLIC_BASE_URL}).</p>
 */
public final class MediaUrls {

    private static final String[] LOCAL_PREFIXES = {
            "http://localhost:8080",
            "https://localhost:8080",
            "http://127.0.0.1:8080",
            "https://127.0.0.1:8080"
    };

    private static volatile String publicBaseUrl = "";

    private MediaUrls() {
    }

    /** Được gọi một lần lúc khởi động bởi {@code MediaUrlConfig}. */
    public static void configure(String baseUrl) {
        publicBaseUrl = StringUtils.hasText(baseUrl)
                ? baseUrl.trim().replaceAll("/+$", "")
                : "";
    }

    public static String normalize(String url) {
        if (!StringUtils.hasText(url)) {
            return url;
        }
        String trimmed = url.trim();
        String base = publicBaseUrl;

        for (String prefix : LOCAL_PREFIXES) {
            if (trimmed.regionMatches(true, 0, prefix, 0, prefix.length())) {
                if (!StringUtils.hasText(base)) {
                    return trimmed;
                }
                return base + trimmed.substring(prefix.length());
            }
        }

        if (StringUtils.hasText(base) && trimmed.startsWith("/api/public/files/")) {
            return base + trimmed;
        }
        return trimmed;
    }
}
