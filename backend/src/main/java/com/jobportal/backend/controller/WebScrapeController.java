package com.jobportal.backend.controller;

import com.jobportal.backend.dto.ai.WebScrapeDtos;
import com.jobportal.backend.service.WebEnrichmentService;
import com.jobportal.backend.service.WebScraperService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * Cho ứng viên dán link tin tuyển dụng và đọc nội dung JD bằng WaterCrawl.
 * Nội dung trả về chỉ để hiển thị/xem trước; các công cụ AI nhận {@code jobUrl}
 * và tự đọc lại khi cần.
 */
@RestController
@RequestMapping("/api/tools")
@RequiredArgsConstructor
@Slf4j
public class WebScrapeController {

    private final WebScraperService webScraperService;
    private final WebEnrichmentService webEnrichmentService;

    @PostMapping("/scrape-job")
    public ResponseEntity<WebScrapeDtos.ScrapedContent> scrapeJob(
            @Valid @RequestBody WebScrapeDtos.ScrapeRequest request) {
        WebScraperService.ScrapedPage page = webScraperService.scrape(request.url());
        return ResponseEntity.ok(new WebScrapeDtos.ScrapedContent(
                page.url(),
                page.title(),
                page.content(),
                page.content() == null ? 0 : page.content().length(),
                page.truncated()
        ));
    }

    /**
     * Làm đẹp văn bản tin tuyển dụng bằng AI (mô tả, yêu cầu, phúc lợi).
     * Chỉ sửa khoảng cách/xuống dòng, không đổi nghĩa.
     */
    @PostMapping("/ai/format-text")
    public ResponseEntity<WebScrapeDtos.FormatTextResponse> formatText(
            @Valid @RequestBody WebScrapeDtos.FormatTextRequest request) {
        String type = org.springframework.util.StringUtils.hasText(request.type())
                ? request.type().trim()
                : "description";
        String formatted = webEnrichmentService.formatText(request.text(), type);
        return ResponseEntity.ok(new WebScrapeDtos.FormatTextResponse(formatted));
    }
}
