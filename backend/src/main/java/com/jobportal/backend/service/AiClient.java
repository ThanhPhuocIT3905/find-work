package com.jobportal.backend.service;

public interface AiClient {

    /**
     * Gọi AI và trả về nội dung văn bản.
     *
     * @param light true nếu dùng model nhẹ cho các tác vụ sửa câu chữ / rút gọn.
     */
    AiResult complete(String systemPrompt, String userPrompt, boolean light);

    boolean isConfigured();

    String primaryModel();

    String lightModel();

    record AiResult(String content, String provider) {
    }
}
