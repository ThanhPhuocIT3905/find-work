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

    // API Upload file lên Cloudflare R2 dùng chung cho Candidate (CV, Avatar), Recruiter (Logo, Banner, Avatar) và Admin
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
        boolean isAdmin = hasRole(authentication, "ROLE_ADMIN");
        String normalized = folder == null ? "general" : folder.trim().toLowerCase();

        if ("resumes".equals(normalized) && !isCandidate && !isAdmin) {
            throw new ForbiddenOperationException("Chỉ tài khoản Ứng viên mới được tải CV lên");
        }
        if (("logos".equals(normalized) || "banners".equals(normalized)) && !isRecruiter && !isAdmin) {
            throw new ForbiddenOperationException("Chỉ Nhà tuyển dụng hoặc Quản trị viên mới được tải logo/banner công ty");
        }
    }

    private boolean hasRole(Authentication authentication, String role) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> role.equals(authority.getAuthority()));
    }
}
