package com.jobportal.backend.service.impl;

import com.jobportal.backend.config.WaterCrawlProperties;
import com.jobportal.backend.exception.WebScrapeException;
import com.jobportal.backend.service.WebScraperService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.InetAddress;
import java.net.URI;
import java.net.UnknownHostException;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Gọi WaterCrawl Cloud để lấy Markdown của một trang web.
 *
 * <p>Luồng: tạo crawl request một trang → hỏi trạng thái đến khi finished →
 * lấy danh sách kết quả → tải JSON kết quả → trả về trường {@code markdown}.</p>
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class WaterCrawlScraperServiceImpl implements WebScraperService {

    private static final Set<String> ALLOWED_SCHEMES = Set.of("http", "https");
    private static final Set<Integer> ALLOWED_PORTS = Set.of(80, 443, 8080, 8443);
    private static final int MAX_URL_LENGTH = 1000;
    private static final String MIDDLE_OMITTED_MARKER = "\n\n... [nội dung giữa bị bỏ qua] ...\n\n";

    private final WaterCrawlProperties properties;
    private final ObjectMapper objectMapper;

    @Override
    public boolean isConfigured() {
        return StringUtils.hasText(properties.getApiKey());
    }

    @Override
    public ScrapedPage scrape(String rawUrl) {
        if (!isConfigured()) {
            throw new WebScrapeException(
                    "Tính năng đọc nội dung từ đường dẫn chưa được cấu hình. "
                            + "Hãy thêm WATERCRAWL_API_KEY vào backend/.env rồi khởi động lại máy chủ.");
        }
        URI uri = validateUrl(rawUrl);
        String baseUrl = trimTrailingSlash(properties.getBaseUrl());
        RestClient client = restClient();

        String requestId = createCrawlRequest(client, baseUrl, uri);
        waitUntilFinished(client, baseUrl, requestId);
        JsonNode document = downloadFirstResult(client, baseUrl, requestId);

        String markdown = document.path("markdown").asText("");
        if (!StringUtils.hasText(markdown)) {
            throw new WebScrapeException(
                    "Trang này không trả về nội dung văn bản. Có thể trang chặn công cụ cào "
                            + "hoặc nội dung chỉ tải bằng JavaScript. Vui lòng dán nội dung JD thủ công.");
        }

        String title = document.path("metadata").path("title").asText("");
        String cleaned = clean(markdown);
        int max = Math.max(2000, properties.getMaxContentChars());
        boolean truncated = cleaned.length() > max;
        String content = headTail(cleaned, max);

        log.info("WaterCrawl đã đọc {} ký tự từ {} (request {})", content.length(), uri, requestId);
        return new ScrapedPage(uri.toString(), title == null ? "" : title.trim(), content, truncated);
    }

    /** Giữ phần đầu + phần cuối trong giới hạn {@code maxChars} để bắt cả thông tin ở header
     *  (tên công ty, mô tả) và footer (điện thoại, email, địa chỉ, năm thành lập). */
    private String headTail(String value, int maxChars) {
        if (!StringUtils.hasText(value)) {
            return "";
        }
        String trimmed = value.trim();
        if (trimmed.length() <= maxChars) {
            return trimmed;
        }
        int half = Math.max(500, (maxChars - MIDDLE_OMITTED_MARKER.length()) / 2);
        String head = trimmed.substring(0, half).trim();
        String tail = trimmed.substring(trimmed.length() - half).trim();
        return head + MIDDLE_OMITTED_MARKER + tail;
    }

    // ------------------------------------------------------------------
    // Gọi API
    // ------------------------------------------------------------------

    private String createCrawlRequest(RestClient client, String baseUrl, URI uri) {
        Map<String, Object> pageOptions = new LinkedHashMap<>();
        // only_main_content = false để lấy cả header và footer (chứa điện thoại, email,
        // địa chỉ, năm thành lập). Sau đó dùng headTail() để giữ đầu+cuối, tránh quá dài.
        pageOptions.put("only_main_content", false);
        pageOptions.put("include_html", false);
        pageOptions.put("include_links", false);
        pageOptions.put("timeout", 20000);

        Map<String, Object> spiderOptions = new LinkedHashMap<>();
        spiderOptions.put("max_depth", 1);
        spiderOptions.put("page_limit", 1);

        Map<String, Object> options = new LinkedHashMap<>();
        options.put("spider_options", spiderOptions);
        options.put("page_options", pageOptions);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("url", uri.toString());
        body.put("options", options);

        JsonNode response = postJson(client, baseUrl + "/api/v1/core/crawl-requests/", body);
        String requestId = response.path("uuid").asText("");
        if (!StringUtils.hasText(requestId)) {
            throw new WebScrapeException(
                    "WaterCrawl không trả về mã yêu cầu. Vui lòng kiểm tra lại API key.");
        }
        return requestId;
    }

    private void waitUntilFinished(RestClient client, String baseUrl, String requestId) {
        long deadline = System.nanoTime()
                + Duration.ofSeconds(Math.max(10, properties.getTimeoutSeconds())).toNanos();
        int interval = Math.max(500, properties.getPollIntervalMs());
        String statusUrl = baseUrl + "/api/v1/core/crawl-requests/" + requestId + "/";

        while (true) {
            JsonNode request = getJson(client, statusUrl);
            String status = request.path("status").asText("").toLowerCase(Locale.ROOT);
            if ("finished".equals(status) || "completed".equals(status)) {
                return;
            }
            if ("failed".equals(status) || "cancelled".equals(status) || "canceled".equals(status)) {
                throw new WebScrapeException(
                        "Không đọc được nội dung trang (trạng thái: " + status + "). "
                                + "Trang có thể chặn công cụ cào hoặc yêu cầu đăng nhập.");
            }
            if (System.nanoTime() >= deadline) {
                throw new WebScrapeException(
                        "Quá thời gian chờ đọc nội dung trang. Vui lòng thử lại hoặc dán nội dung thủ công.");
            }
            sleep(interval);
        }
    }

    private JsonNode downloadFirstResult(RestClient client, String baseUrl, String requestId) {
        String resultsUrl = baseUrl + "/api/v1/core/crawl-requests/" + requestId + "/results/";
        JsonNode results = getJson(client, resultsUrl);
        JsonNode items = results.path("results");
        if (!items.isArray() || items.size() == 0) {
            throw new WebScrapeException(
                    "Không có nội dung trả về cho đường dẫn này. Vui lòng kiểm tra lại link.");
        }
        String resultUrl = items.path(0).path("result").asText("");
        if (!StringUtils.hasText(resultUrl)) {
            throw new WebScrapeException("WaterCrawl không trả về đường dẫn kết quả.");
        }
        // URL kết quả là signed URL trên storage, dùng URI để không bị encode sai dấu &.
        return getJson(client, resultUrl);
    }

    private JsonNode postJson(RestClient client, String url, Object body) {
        try {
            String raw = client.post()
                    .uri(URI.create(url))
                    .header("X-API-Key", properties.getApiKey())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);
            return parse(raw);
        } catch (WebScrapeException e) {
            throw e;
        } catch (Exception e) {
            throw new WebScrapeException(
                    "Không kết nối được WaterCrawl: " + readableError(e), e);
        }
    }

    private JsonNode getJson(RestClient client, String url) {
        try {
            String raw = client.get()
                    .uri(URI.create(url))
                    .header("X-API-Key", properties.getApiKey())
                    .retrieve()
                    .body(String.class);
            return parse(raw);
        } catch (WebScrapeException e) {
            throw e;
        } catch (Exception e) {
            throw new WebScrapeException(
                    "Không kết nối được WaterCrawl: " + readableError(e), e);
        }
    }

    private JsonNode parse(String raw) {
        if (!StringUtils.hasText(raw)) {
            throw new WebScrapeException("WaterCrawl trả về nội dung rỗng.");
        }
        try {
            return objectMapper.readTree(raw);
        } catch (Exception e) {
            throw new WebScrapeException("Không đọc được phản hồi của WaterCrawl.", e);
        }
    }

    // ------------------------------------------------------------------
    // Kiểm tra URL (chống SSRF và đầu vào rác)
    // ------------------------------------------------------------------

    private URI validateUrl(String rawUrl) {
        if (!StringUtils.hasText(rawUrl)) {
            throw new IllegalArgumentException("Vui lòng nhập đường dẫn cần đọc.");
        }
        String value = rawUrl.trim();
        if (value.length() > MAX_URL_LENGTH) {
            throw new IllegalArgumentException("Đường dẫn tối đa " + MAX_URL_LENGTH + " ký tự.");
        }
        URI uri;
        try {
            uri = URI.create(value);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Đường dẫn không hợp lệ.");
        }

        String scheme = uri.getScheme();
        if (scheme == null || !ALLOWED_SCHEMES.contains(scheme.toLowerCase(Locale.ROOT))) {
            throw new IllegalArgumentException("Chỉ hỗ trợ đường dẫn bắt đầu bằng http:// hoặc https://.");
        }
        if (!StringUtils.hasText(uri.getHost())) {
            throw new IllegalArgumentException("Đường dẫn thiếu tên miền.");
        }
        if (uri.getUserInfo() != null) {
            throw new IllegalArgumentException("Đường dẫn không được chứa thông tin đăng nhập.");
        }
        if (uri.getPort() != -1 && !ALLOWED_PORTS.contains(uri.getPort())) {
            throw new IllegalArgumentException("Chỉ hỗ trợ cổng 80, 443, 8080 hoặc 8443.");
        }

        String host = uri.getHost().toLowerCase(Locale.ROOT);
        if (host.equals("localhost") || host.endsWith(".localhost")) {
            throw new IllegalArgumentException("Không hỗ trợ đọc địa chỉ nội bộ.");
        }

        if (!properties.isAllowPrivateHosts()) {
            InetAddress[] addresses;
            try {
                addresses = InetAddress.getAllByName(host);
            } catch (UnknownHostException e) {
                throw new IllegalArgumentException("Không tìm thấy tên miền: " + host);
            }
            for (InetAddress address : addresses) {
                if (isBlockedAddress(address)) {
                    throw new IllegalArgumentException("Không hỗ trợ đọc địa chỉ nội bộ.");
                }
            }
        }
        return uri;
    }

    private boolean isBlockedAddress(InetAddress address) {
        if (address.isAnyLocalAddress()
                || address.isLoopbackAddress()
                || address.isLinkLocalAddress()
                || address.isSiteLocalAddress()
                || address.isMulticastAddress()) {
            return true;
        }
        byte[] bytes = address.getAddress();
        if (bytes.length == 4) {
            int first = bytes[0] & 0xff;
            int second = bytes[1] & 0xff;
            // 0.0.0.0/8, 100.64.0.0/10 (CGNAT), 169.254.0.0/16, 198.18.0.0/15
            return first == 0
                    || (first == 100 && second >= 64 && second <= 127)
                    || (first == 169 && second == 254)
                    || (first == 198 && (second == 18 || second == 19));
        }
        if (bytes.length == 16) {
            // fc00::/7 - địa chỉ IPv6 nội bộ
            return (bytes[0] & 0xfe) == 0xfc;
        }
        return false;
    }

    // ------------------------------------------------------------------
    // Tiện ích
    // ------------------------------------------------------------------

    private String clean(String markdown) {
        String content = markdown
                .replace("\r\n", "\n")
                .replace('\r', '\n')
                .replaceAll("[ \\t]+\\n", "\n")
                .replaceAll("\\n{3,}", "\n\n")
                .trim();
        return content;
    }

    private RestClient restClient() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        Duration timeout = Duration.ofSeconds(Math.max(10, properties.getTimeoutSeconds()));
        factory.setConnectTimeout(Duration.ofSeconds(10));
        factory.setReadTimeout(timeout);
        return RestClient.builder().requestFactory(factory).build();
    }

    private String readableError(Exception e) {
        String message = e.getMessage();
        if (message == null || message.isBlank()) {
            return e.getClass().getSimpleName();
        }
        return message.length() <= 300 ? message : message.substring(0, 300) + "...";
    }

    private String trimTrailingSlash(String value) {
        if (!StringUtils.hasText(value)) {
            return "";
        }
        return value.endsWith("/") ? value.substring(0, value.length() - 1) : value;
    }

    private void sleep(int millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new WebScrapeException("Đã dừng việc đọc nội dung trang.", e);
        }
    }
}
