package com.jobportal.backend.controller;

import com.jobportal.backend.dto.response.JobResponse;
import com.jobportal.backend.entity.JobType;
import com.jobportal.backend.service.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/public/jobs")
@RequiredArgsConstructor
public class PublicJobController {

    private final JobService jobService;

    // API Tìm kiếm & Phân trang việc làm công khai cho Ứng viên & Khách
    // Ví dụ: /api/public/jobs?keyword=java&location=Hanoi&page=0&size=10
    @GetMapping
    public ResponseEntity<Page<JobResponse>> searchJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) JobType jobType,
            @RequestParam(required = false) Integer minSalary,
            @RequestParam(required = false) String skill,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(jobService.searchJobs(keyword, location, jobType, minSalary, skill, pageable));
    }

    // Chi tiết việc làm
    @GetMapping("/{id}")
    public ResponseEntity<JobResponse> getJobDetail(@PathVariable UUID id) {
        return ResponseEntity.ok(jobService.getJobDetail(id));
    }
}