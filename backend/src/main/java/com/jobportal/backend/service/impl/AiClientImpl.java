package com.jobportal.backend.service.impl;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import com.jobportal.backend.config.AiProperties;
import com.jobportal.backend.exception.AiUnavailableException;
import com.jobportal.backend.service.AiClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiClientImpl implements AiClient {

    private final AiProperties properties;
    private final ObjectMapper objectMapper;

    @jakarta.annotation.PostConstruct
    void logConfiguration() {
        log.info("Cấu hình AI: geminiKey={}, fallbackKey={}, primaryModel={}, lightModel={}",
                StringUtils.hasText(properties.getGeminiApiKey()),
                StringUtils.hasText(properties.getFallbackApiKey()),
                properties.getPrimaryModel(),
                properties.getLightModel());
    }

    @Override
    public boolean isConfigured() {
        return StringUtils.hasText(properties.getGeminiApiKey())
                || StringUtils.hasText(properties.getFallbackApiKey());
    }

    @Override
    public String primaryModel() {
        return properties.getPrimaryModel();
    }

    @Override
    public String lightModel() {
        return properties.getLightModel();
    }

    @Override
    public AiResult complete(String systemPrompt, String userPrompt, boolean light) {
        if (!isConfigured()) {
            throw new AiUnavailableException(
                    "Tính năng AI chưa được cấu hình. Hãy thêm GEMINI_API_KEY vào backend/.env rồi khởi động lại máy chủ.");
        }

        if (StringUtils.hasText(properties.getGeminiApiKey())) {
            String model = light ? properties.getLightModel() : properties.getPrimaryModel();
            // Tác vụ nhẹ: thử model nhẹ trước, nếu lỗi thì chuyển ngay sang model chính.
            // Tác vụ nặng: thử model chính 2 lần (lỗi 429/503 thường chỉ tạm thời).
            List<String> chain = new java.util.ArrayList<>();
            chain.add(model);
            if (light) {
                // Tác vụ nhẹ: nếu model nhẹ lỗi thì thử model chính.
                if (StringUtils.hasText(properties.getPrimaryModel())
                        && !properties.getPrimaryModel().equals(model)) {
                    chain.add(properties.getPrimaryModel());
                }
            } else {
                // Tác vụ nặng: nếu model chính hết quota/lỗi thì thử model nhẹ
                // trước khi chuyển sang nhà cung cấp dự phòng.
                if (StringUtils.hasText(properties.getLightModel())
                        && !properties.getLightModel().equals(model)) {
                    chain.add(properties.getLightModel());
                }
            }
            for (int i = 0; i < chain.size(); i++) {
                String currentModel = chain.get(i);
                int maxAttempts = (!light && i == 0) ? 2 : 1;
                for (int attempt = 1; attempt <= maxAttempts; attempt++) {
                    try {
                        String content = callGemini(systemPrompt, userPrompt, currentModel);
                        if (StringUtils.hasText(content)) {
                            return new AiResult(content.trim(), "gemini:" + currentModel);
                        }
                    } catch (Exception e) {
                        log.warn("Gemini attempt {}/{} thất bại ({}): {}",
                                attempt, maxAttempts, currentModel, e.getMessage());
                    }
                    // Chờ một nhịp ngắn: lỗi 429/503 của Gemini thường chỉ là tạm thời.
                    if (attempt < maxAttempts) {
                        try {
                            Thread.sleep(900L);
                        } catch (InterruptedException interrupted) {
                            Thread.currentThread().interrupt();
                            break;
                        }
                    }
                }
            }
        }

        if (StringUtils.hasText(properties.getFallbackApiKey())) {
            try {
                String content = callFallback(systemPrompt, userPrompt);
                if (StringUtils.hasText(content)) {
                    return new AiResult(content.trim(), "fallback:" + properties.getFallbackModel());
                }
            } catch (Exception e) {
                log.warn("Nhà cung cấp AI dự phòng thất bại: {}", e.getMessage());
            }
        }

        throw new AiUnavailableException(
                "Không thể kết nối dịch vụ AI lúc này. Vui lòng thử lại sau hoặc tiếp tục tự viết CV.");
    }

    private String callGemini(String systemPrompt, String userPrompt, String model) {
        String url = properties.getGeminiBaseUrl()
                + "/models/" + model + ":generateContent?key=" + properties.getGeminiApiKey();

        Map<String, Object> body = Map.of(
                "systemInstruction", Map.of(
                        "parts", List.of(Map.of("text", systemPrompt))
                ),
                "contents", List.of(
                        Map.of("role", "user", "parts", List.of(Map.of("text", userPrompt)))
                ),
                "generationConfig", Map.of(
                        "temperature", 0.65,
                        "topP", 0.95,
                        "maxOutputTokens", 2048
                )
        );

        // Đọc dạng chuỗi rồi tự parse để không phụ thuộc content-type của máy chủ.
        String raw = restClient().post()
                .uri(url)
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(String.class);

        if (!StringUtils.hasText(raw)) {
            log.warn("Gemini ({}) trả về nội dung rỗng", model);
            return null;
        }
        JsonNode response = objectMapper.readTree(raw);
        JsonNode text = response.path("candidates").path(0).path("content").path("parts").path(0).path("text");
        if (text.isMissingNode() || !StringUtils.hasText(text.asText())) {
            log.warn("Gemini ({}) không trả về văn bản. Phản hồi: {}", model, abbreviate(raw));
            return null;
        }
        return text.asText();
    }

    private String callFallback(String systemPrompt, String userPrompt) {
        String url = trimTrailingSlash(properties.getFallbackBaseUrl()) + "/chat/completions";

        Map<String, Object> body = Map.of(
                "model", properties.getFallbackModel(),
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", userPrompt)
                ),
                "temperature", 0.65,
                "max_tokens", 2048
        );

        String raw = restClient().post()
                .uri(url)
                .header("Authorization", "Bearer " + properties.getFallbackApiKey())
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(String.class);

        if (!StringUtils.hasText(raw)) {
            log.warn("Nhà cung cấp AI dự phòng trả về nội dung rỗng");
            return null;
        }
        JsonNode response = objectMapper.readTree(raw);
        JsonNode text = response.path("choices").path(0).path("message").path("content");
        if (text.isMissingNode() || !StringUtils.hasText(text.asText())) {
            log.warn("Nhà cung cấp AI dự phòng không trả về văn bản. Phản hồi: {}", abbreviate(raw));
            return null;
        }
        return text.asText();
    }

    private String abbreviate(String value) {
        if (value == null) {
            return "";
        }
        return value.length() <= 500 ? value : value.substring(0, 500) + "...";
    }

    private RestClient restClient() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        Duration timeout = Duration.ofSeconds(Math.max(5, properties.getTimeoutSeconds()));
        factory.setConnectTimeout(timeout);
        factory.setReadTimeout(timeout);
        return RestClient.builder()
                .requestFactory(factory)
                .build();
    }

    private String trimTrailingSlash(String value) {
        if (!StringUtils.hasText(value)) {
            return "";
        }
        return value.endsWith("/") ? value.substring(0, value.length() - 1) : value;
    }
}
