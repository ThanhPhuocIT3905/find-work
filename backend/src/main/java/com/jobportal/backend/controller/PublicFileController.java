package com.jobportal.backend.controller;

import com.jobportal.backend.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.time.Duration;

/**
 * Phục vụ công khai các tệp (CV PDF, Avatar, Logo, Banner doanh nghiệp) được lưu trên Cloudflare R2
 * mà không yêu cầu người dùng phải mở quyền public bucket hay mua tên miền riêng cho R2.
 */
@RestController
@RequestMapping("/api/public/files")
@RequiredArgsConstructor
public class PublicFileController {

    private final StorageService storageService;

    @GetMapping("/{folder}/{fileName:.+}")
    public ResponseEntity<byte[]> serveFile(
            @PathVariable String folder,
            @PathVariable String fileName
    ) {
        StorageService.StoredFile stored = storageService.downloadFile(folder, fileName);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(stored.contentType()));
        headers.setContentDisposition(
                ContentDisposition.inline()
                        .filename(stored.fileName(), StandardCharsets.UTF_8)
                        .build()
        );
        headers.setCacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable());

        return ResponseEntity.ok()
                .headers(headers)
                .body(stored.bytes());
    }
}
