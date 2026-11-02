package com.jobportal.backend.controller;

import com.jobportal.backend.dto.request.ApplyJobRequest;
import com.jobportal.backend.dto.response.ApplicationResponse;
import com.jobportal.backend.service.ApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/candidate/applications")
@RequiredArgsConstructor
public class CandidateApplicationController {

    private final ApplicationService applicationService;

    // Nộp đơn ứng tuyển vào công việc
    @PostMapping
    public ResponseEntity<ApplicationResponse> applyJob(
            @Valid @RequestBody ApplyJobRequest request,
            Principal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(applicationService.applyJob(request, principal));
    }

    // Xem lịch sử các công việc đã nộp hồ sơ (có phân trang)
    @GetMapping
    public ResponseEntity<Page<ApplicationResponse>> getMyApplications(
            Principal principal,
            @PageableDefault(size = 10, sort = "appliedAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(applicationService.getMyApplications(principal, pageable));
    }
}
