package com.jobportal.backend.controller;

import com.jobportal.backend.dto.request.UpdateUserStatusRequest;
import com.jobportal.backend.dto.response.*;
import com.jobportal.backend.entity.JobStatus;
import com.jobportal.backend.entity.Role;
import com.jobportal.backend.entity.UserStatus;
import com.jobportal.backend.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    // 1. Xem số liệu thống kê hệ thống
    @GetMapping("/dashboard/stats")
    public ResponseEntity<AdminDashboardStats> getDashboardStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    // 2. Danh sách tất cả người dùng (tìm kiếm + lọc)
    @GetMapping("/users")
    public ResponseEntity<Page<UserResponse>> getAllUsers(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) UserStatus status,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(adminService.getAllUsers(keyword, role, status, pageable));
    }

    // 3. Khóa hoặc Mở khóa tài khoản người dùng (ACTIVE / BANNED)
    @PatchMapping("/users/{id}/status")
    public ResponseEntity<UserResponse> updateUserStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateUserStatusRequest request
    ) {
        return ResponseEntity.ok(adminService.updateUserStatus(id, request.status()));
    }

    // 4. Danh sách tất cả công ty (tìm kiếm)
    @GetMapping("/companies")
    public ResponseEntity<Page<CompanyResponse>> getAllCompanies(
            @RequestParam(required = false) String keyword,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(adminService.getAllCompanies(keyword, pageable));
    }

    // 5. Danh sách tất cả tin tuyển dụng (tìm kiếm + lọc trạng thái)
    @GetMapping("/jobs")
    public ResponseEntity<Page<JobResponse>> getAllJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) JobStatus status,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(adminService.getAllJobs(keyword, status, pageable));
    }

    // 6. Ẩn hoặc đóng tin tuyển dụng vi phạm
    @PatchMapping("/jobs/{id}/status")
    public ResponseEntity<JobResponse> updateJobStatus(
            @PathVariable UUID id,
            @RequestParam JobStatus status
    ) {
        return ResponseEntity.ok(adminService.updateJobStatus(id, status));
    }
}
