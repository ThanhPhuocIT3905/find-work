package com.jobportal.backend.controller;

import com.jobportal.backend.dto.request.JobRequest;
import com.jobportal.backend.dto.response.JobResponse;
import com.jobportal.backend.service.JobService;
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
import java.util.UUID;

@RestController
@RequestMapping("/api/recruiter/jobs")
@RequiredArgsConstructor
public class RecruiterJobController {

    private final JobService jobService;

    // 1. Đăng tin tuyển dụng mới
    @PostMapping
    public ResponseEntity<JobResponse> createJob(
            @Valid @RequestBody JobRequest request,
            Principal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jobService.createJob(request, principal));
    }

    // 2. Chỉnh sửa tin tuyển dụng
    @PutMapping("/{id}")
    public ResponseEntity<JobResponse> updateJob(
            @PathVariable UUID id,
            @Valid @RequestBody JobRequest request,
            Principal principal
    ) {
        return ResponseEntity.ok(jobService.updateJob(id, request, principal));
    }

    // 3. Đóng tin tuyển dụng
    @PatchMapping("/{id}/close")
    public ResponseEntity<Void> closeJob(@PathVariable UUID id, Principal principal) {
        jobService.closeJob(id, principal);
        return ResponseEntity.noContent().build();
    }

    // 4. Danh sách tin của công ty mình (kèm phân trang)
    @GetMapping
    public ResponseEntity<Page<JobResponse>> getMyJobs(
            Principal principal,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(jobService.getMyCompanyJobs(principal, pageable));
    }
}