package com.jobportal.backend.controller;

import com.jobportal.backend.dto.response.FileUploadResponse;
import com.jobportal.backend.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/storage")
@RequiredArgsConstructor
public class StorageController {

    private final StorageService storageService;

    // API Upload file dùng chung cho cả Candidate (upload CV) và Recruiter (upload Logo)
    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    public ResponseEntity<FileUploadResponse> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", required = false, defaultValue = "general") String folder
    ) {
        return ResponseEntity.ok(storageService.uploadFile(file, folder));
    }
}