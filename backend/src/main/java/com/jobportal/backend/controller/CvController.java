package com.jobportal.backend.controller;

import com.jobportal.backend.dto.request.CvRequest;
import com.jobportal.backend.dto.response.CvResponse;
import com.jobportal.backend.dto.response.CvSummaryResponse;
import com.jobportal.backend.dto.response.CvTemplateResponse;
import com.jobportal.backend.dto.response.CvVersionResponse;
import com.jobportal.backend.dto.response.FileUploadResponse;
import com.jobportal.backend.service.CvService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/cv")
@RequiredArgsConstructor
public class CvController {

    private final CvService cvService;

    @GetMapping
    public ResponseEntity<List<CvSummaryResponse>> list(Principal principal) {
        return ResponseEntity.ok(cvService.list(principal));
    }

    @PostMapping
    public ResponseEntity<CvResponse> create(
            @Valid @RequestBody CvRequest request,
            Principal principal) {
        return ResponseEntity.ok(cvService.create(request, principal));
    }

    @GetMapping("/templates")
    public ResponseEntity<List<CvTemplateResponse>> templates() {
        return ResponseEntity.ok(cvService.templates());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CvResponse> get(@PathVariable UUID id, Principal principal) {
        return ResponseEntity.ok(cvService.get(id, principal));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CvResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody CvRequest request,
            Principal principal) {
        return ResponseEntity.ok(cvService.update(id, request, principal));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Principal principal) {
        cvService.delete(id, principal);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/versions")
    public ResponseEntity<List<CvVersionResponse>> versions(@PathVariable UUID id, Principal principal) {
        return ResponseEntity.ok(cvService.versions(id, principal));
    }

    @GetMapping("/{id}/export")
    public ResponseEntity<byte[]> export(@PathVariable UUID id, Principal principal) {
        byte[] pdf = cvService.exportPdf(id, principal);
        ContentDisposition disposition = ContentDisposition.attachment()
                .filename("findwork-cv.pdf", StandardCharsets.UTF_8)
                .build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @PostMapping("/{id}/sync-profile")
    public ResponseEntity<FileUploadResponse> syncToProfile(@PathVariable UUID id, Principal principal) {
        return ResponseEntity.ok(cvService.syncToProfile(id, principal));
    }
}
