package com.jobportal.backend.controller;

import com.jobportal.backend.dto.ai.WebScrapeDtos;
import com.jobportal.backend.service.WebEnrichmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin nhập tin tuyển dụng từ một đường dẫn bên ngoài.
 * Bước 1 trả về bản nháp để admin kiểm tra, bước 2 lưu vào hệ thống.
 */
@RestController
@RequestMapping("/api/admin/jobs")
@RequiredArgsConstructor
public class AdminJobImportController {

    private final WebEnrichmentService webEnrichmentService;

    @PostMapping("/import-url")
    public ResponseEntity<WebScrapeDtos.JobDraft> preview(
            @Valid @RequestBody WebScrapeDtos.ScrapeRequest request) {
        return ResponseEntity.ok(webEnrichmentService.extractJobDraft(request.url()));
    }

    @PostMapping("/import-url/confirm")
    public ResponseEntity<WebScrapeDtos.JobImportResult> confirm(
            @Valid @RequestBody WebScrapeDtos.JobImportRequest request) {
        return ResponseEntity.ok(webEnrichmentService.saveJobDraft(request));
    }
}
