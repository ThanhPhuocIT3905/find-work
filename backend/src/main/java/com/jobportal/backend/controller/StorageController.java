package com.jobportal.backend.controller;

import com.jobportal.backend.dto.response.FileUploadResponse;
import com.jobportal.backend.exception.ForbiddenOperationException;
import com.jobportal.backend.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/storage")
@RequiredArgsConstructor
public class StorageController {

    private final StorageService storageService;

    // API Upload file dùng chung cho Candidate (CV) và Recruiter (Logo)
    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    public ResponseEntity<FileUploadResponse> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", required = false, defaultValue = "general") String folder,
            Authentication authentication
    ) {
        validateFolderPermission(folder, authentication);
        return ResponseEntity.ok(storageService.uploadFile(file, folder));
    }

    private void validateFolderPermission(String folder, Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ForbiddenOperationException("Vui lòng đăng nhập để tải file lên");
        }

        boolean isCandidate = hasRole(authentication, "ROLE_CANDIDATE");
        boolean isRecruiter = hasRole(authentication, "ROLE_RECRUITER");
        String normalized = folder == null ? "general" : folder.trim().toLowerCase();

        if ("resumes".equals(normalized) && !isCandidate) {
            throw new ForbiddenOperationException("Chỉ tài khoản Ứng viên mới được tải CV lên");
        }
        if ("logos".equals(normalized) && !isRecruiter) {
            throw new ForbiddenOperationException("Chỉ tài khoản Nhà tuyển dụng mới được tải logo công ty");
        }
    }

    private boolean hasRole(Authentication authentication, String role) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> role.equals(authority.getAuthority()));
    }
}
