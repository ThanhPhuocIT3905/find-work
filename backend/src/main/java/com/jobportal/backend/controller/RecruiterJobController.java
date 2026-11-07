package com.jobportal.backend.controller;

import com.jobportal.backend.dto.request.JobRequest;
import com.jobportal.backend.dto.response.JobResponse;
import com.jobportal.backend.entity.JobStatus;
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

    // 4. Mở lại / tạm dừng / đóng tin
    @PatchMapping("/{id}/status")
    public ResponseEntity<JobResponse> updateJobStatus(
            @PathVariable UUID id,
            @RequestParam JobStatus status,
            Principal principal
    ) {
        return ResponseEntity.ok(jobService.updateJobStatus(id, status, principal));
    }

    // 5. Xóa tin tuyển dụng (chỉ khi chưa có hồ sơ ứng tuyển)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJob(@PathVariable UUID id, Principal principal) {
        jobService.deleteJob(id, principal);
        return ResponseEntity.noContent().build();
    }

    // 6. Xem chi tiết tin của mình (dùng cho trang chỉnh sửa)
    @GetMapping("/{id}")
    public ResponseEntity<JobResponse> getMyJob(@PathVariable UUID id, Principal principal) {
        return ResponseEntity.ok(jobService.getMyJob(id, principal));
    }

    // 7. Danh sách tin của công ty mình (kèm phân trang, tìm kiếm, lọc trạng thái)
    @GetMapping
    public ResponseEntity<Page<JobResponse>> getMyJobs(
            @RequestParam(required = false) JobStatus status,
            @RequestParam(required = false) String keyword,
            Principal principal,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(jobService.getMyCompanyJobs(principal, status, keyword, pageable));
    }
}
