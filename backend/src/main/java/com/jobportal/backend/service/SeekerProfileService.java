package com.jobportal.backend.service;

import com.jobportal.backend.dto.request.SeekerProfileRequest;
import com.jobportal.backend.dto.response.SeekerProfileResponse;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.UUID;

public interface SeekerProfileService {
    SeekerProfileResponse getProfile(Principal principal);
    SeekerProfileResponse createOrUpdateProfile(SeekerProfileRequest request, Principal principal);
    SeekerProfileResponse clearResume(Principal principal);
    SeekerProfileResponse getProfileByUserId(UUID userId);

    /**
     * Đọc file CV (PDF/DOCX), dùng AI trích xuất họ tên, SĐT, chức danh, giới thiệu,
     * kỹ năng và tự động điền + lưu vào hồ sơ ứng viên.
     */
    SeekerProfileResponse autofillFromCv(MultipartFile file, Principal principal);
}
