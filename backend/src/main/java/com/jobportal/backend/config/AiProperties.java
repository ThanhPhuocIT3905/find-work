package com.jobportal.backend.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "app.ai")
@Getter
@Setter
public class AiProperties {

    private String geminiApiKey;
    private String geminiBaseUrl = "https://generativelanguage.googleapis.com/v1beta";
    private String primaryModel = "gemini-2.5-flash";
    private String lightModel = "gemini-2.5-flash-lite";
    private String fallbackBaseUrl = "https://integrate.api.nvidia.com/v1";
    private String fallbackApiKey;
    private String fallbackModel = "deepseek-ai/deepseek-v4.1-flash";
    private int timeoutSeconds = 45;
}
