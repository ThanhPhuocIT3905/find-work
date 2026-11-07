package com.jobportal.backend.controller;

import com.jobportal.backend.dto.request.UpdateApplicationStatusRequest;
import com.jobportal.backend.dto.response.ApplicationResponse;
import com.jobportal.backend.entity.ApplicationStatus;
import com.jobportal.backend.service.ApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.UUID;

@RestController
@RequestMapping("/api/recruiter")
@RequiredArgsConstructor
public class RecruiterApplicationController {

    private final ApplicationService applicationService;

    // Xem danh sách ứng viên nộp vào 1 tin tuyển dụng cụ thể
    @GetMapping("/jobs/{jobId}/applications")
    public ResponseEntity<Page<ApplicationResponse>> getJobApplications(
            @PathVariable UUID jobId,
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(required = false) String keyword,
            Principal principal,
            @PageableDefault(size = 10, sort = "appliedAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(
                applicationService.getJobApplications(jobId, status, keyword, principal, pageable)
        );
    }

    // Cập nhật trạng thái hồ sơ ứng viên (REVIEWING, SHORTLISTED, ACCEPTED, REJECTED)
    @PatchMapping("/applications/{id}/status")
    public ResponseEntity<ApplicationResponse> updateApplicationStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateApplicationStatusRequest request,
            Principal principal
    ) {
        return ResponseEntity.ok(applicationService.updateApplicationStatus(id, request.status(), principal));
    }
}
