package com.jobportal.backend.controller;

import com.jobportal.backend.dto.request.SeekerProfileRequest;
import com.jobportal.backend.dto.response.SeekerProfileResponse;
import com.jobportal.backend.service.SeekerProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/candidate/profile")
@RequiredArgsConstructor
public class CandidateProfileController {

    private final SeekerProfileService profileService;

    // Lấy thông tin hồ sơ của ứng viên đang đăng nhập
    @GetMapping
    public ResponseEntity<SeekerProfileResponse> getMyProfile(Principal principal) {
        return ResponseEntity.ok(profileService.getProfile(principal));
    }

    // Tạo mới hoặc cập nhật hồ sơ ứng viên
    @PutMapping
    public ResponseEntity<SeekerProfileResponse> updateProfile(
            @Valid @RequestBody SeekerProfileRequest request,
            Principal principal
    ) {
        return ResponseEntity.ok(profileService.createOrUpdateProfile(request, principal));
    }
}
