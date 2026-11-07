package com.jobportal.backend.controller;

import com.jobportal.backend.dto.request.AiAnalyzeRequest;
import com.jobportal.backend.dto.request.AiCoverLetterRequest;
import com.jobportal.backend.dto.request.AiGenerateRequest;
import com.jobportal.backend.dto.request.AiImproveRequest;
import com.jobportal.backend.dto.request.AiMatchRequest;
import com.jobportal.backend.dto.response.AiStatusResponse;
import com.jobportal.backend.dto.response.AiTextResponse;
import com.jobportal.backend.dto.response.CvAiAnalysisResponse;
import com.jobportal.backend.dto.response.CvAiMatchResponse;
import com.jobportal.backend.dto.response.CvExtractResponse;
import com.jobportal.backend.service.CvAiService;
import com.jobportal.backend.service.CvTextExtractor;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;

@RestController
@RequestMapping("/api/cv/ai")
@RequiredArgsConstructor
public class CvAiController {

    private final CvAiService cvAiService;
    private final CvTextExtractor cvTextExtractor;

    @GetMapping("/status")
    public ResponseEntity<AiStatusResponse> status() {
        return ResponseEntity.ok(cvAiService.status());
    }

    /**
     * Trích xuất nội dung từ file CV (PDF/DOCX/TXT) để dùng cho các công cụ AI.
     * File không được lưu lại trên máy chủ.
     */
    @PostMapping(value = "/extract", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CvExtractResponse> extract(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(cvTextExtractor.extract(file));
    }

    @PostMapping("/generate")
    public ResponseEntity<AiTextResponse> generate(@Valid @RequestBody AiGenerateRequest request) {
        return ResponseEntity.ok(cvAiService.generate(request));
    }

    @PostMapping("/improve")
    public ResponseEntity<AiTextResponse> improve(@Valid @RequestBody AiImproveRequest request) {
        return ResponseEntity.ok(cvAiService.improve(request));
    }

    @PostMapping("/analyze")
    public ResponseEntity<CvAiAnalysisResponse> analyze(
            @Valid @RequestBody AiAnalyzeRequest request,
            Principal principal) {
        return ResponseEntity.ok(cvAiService.analyze(request, principal));
    }

    @PostMapping("/match")
    public ResponseEntity<CvAiMatchResponse> match(
            @Valid @RequestBody AiMatchRequest request,
            Principal principal) {
        return ResponseEntity.ok(cvAiService.match(request, principal));
    }

    @PostMapping("/cover-letter")
    public ResponseEntity<AiTextResponse> coverLetter(
            @Valid @RequestBody AiCoverLetterRequest request,
            Principal principal) {
        return ResponseEntity.ok(cvAiService.coverLetter(request, principal));
    }
}
