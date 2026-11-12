package com.jobportal.backend.controller;

import com.jobportal.backend.dto.ai.WebScrapeDtos;
import com.jobportal.backend.dto.request.CompanyOwnershipRequests.AssignOwnerRequest;
import com.jobportal.backend.dto.request.CompanyRequest;
import com.jobportal.backend.dto.request.UpdateJobSourceUrlRequest;
import com.jobportal.backend.dto.request.UpdateUserStatusRequest;
import com.jobportal.backend.dto.response.*;
import com.jobportal.backend.entity.JobStatus;
import com.jobportal.backend.entity.JobType;
import com.jobportal.backend.entity.Role;
import com.jobportal.backend.entity.UserStatus;
import com.jobportal.backend.service.AdminService;
import com.jobportal.backend.service.CompanyService;
import com.jobportal.backend.service.WebEnrichmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final CompanyService companyService;
    private final WebEnrichmentService webEnrichmentService;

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

    // 4. Danh sách tất cả công ty (tìm kiếm + lọc xác minh / chủ sở hữu)
    @GetMapping("/companies")
    public ResponseEntity<Page<CompanyResponse>> getAllCompanies(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Boolean verified,
            @RequestParam(required = false) Boolean hasOwner,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(adminService.getAllCompanies(keyword, verified, hasOwner, pageable));
    }

    // 4b. Admin tạo nhanh hồ sơ công ty (chưa gắn tài khoản nhà tuyển dụng)
    @PostMapping("/companies")
    public ResponseEntity<CompanyResponse> createCompany(
            @Valid @RequestBody CompanyRequest request
    ) {
        return ResponseEntity.ok(companyService.createByAdmin(request));
    }

    // 4b-2. Admin cập nhật hồ sơ công ty
    @PutMapping("/companies/{id}")
    public ResponseEntity<CompanyResponse> updateCompany(
            @PathVariable UUID id,
            @Valid @RequestBody CompanyRequest request
    ) {
        return ResponseEntity.ok(companyService.updateByAdmin(id, request));
    }

    // 4b-3. Admin xác minh / hủy xác minh doanh nghiệp
    @PatchMapping("/companies/{id}/verify")
    public ResponseEntity<CompanyResponse> updateCompanyVerified(
            @PathVariable UUID id,
            @RequestParam boolean verified
    ) {
        return ResponseEntity.ok(companyService.updateVerifiedStatus(id, verified));
    }

    // 4c. Admin tự động lấy hồ sơ công ty từ website (WaterCrawl + AI)
    @PostMapping("/companies/autofill")
    public ResponseEntity<WebScrapeDtos.CompanyProfile> autofillCompany(
            @Valid @RequestBody WebScrapeDtos.ScrapeRequest request
    ) {
        return ResponseEntity.ok(webEnrichmentService.extractCompanyProfile(request.url()));
    }

    // 4d. Danh sách yêu cầu nhận công ty đang chờ duyệt
    @GetMapping("/companies/claims")
    public ResponseEntity<List<CompanyClaimResponse>> getPendingClaims() {
        return ResponseEntity.ok(companyService.getPendingClaims());
    }

    // 4e. Admin gán chủ sở hữu công ty cho tài khoản nhà tuyển dụng theo email
    @PostMapping("/companies/{id}/owner")
    public ResponseEntity<CompanyResponse> assignOwner(
            @PathVariable UUID id,
            @Valid @RequestBody AssignOwnerRequest request
    ) {
        return ResponseEntity.ok(companyService.assignOwner(id, request.email()));
    }

    // 4f. Admin duyệt yêu cầu nhận công ty
    @PostMapping("/companies/{id}/claim/approve")
    public ResponseEntity<CompanyResponse> approveClaim(@PathVariable UUID id) {
        return ResponseEntity.ok(companyService.approveClaim(id));
    }

    // 4g. Admin từ chối yêu cầu nhận công ty
    @DeleteMapping("/companies/{id}/claim")
    public ResponseEntity<Void> rejectClaim(@PathVariable UUID id) {
        companyService.rejectClaim(id);
        return ResponseEntity.noContent().build();
    }

    // 5. Danh sách tất cả tin tuyển dụng (tìm kiếm + lọc trạng thái / hình thức)
    @GetMapping("/jobs")
    public ResponseEntity<Page<JobResponse>> getAllJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) JobStatus status,
            @RequestParam(required = false) JobType jobType,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(adminService.getAllJobs(keyword, status, jobType, pageable));
    }

    // 6. Ẩn hoặc đóng tin tuyển dụng vi phạm
    @PatchMapping("/jobs/{id}/status")
    public ResponseEntity<JobResponse> updateJobStatus(
            @PathVariable UUID id,
            @RequestParam JobStatus status
    ) {
        return ResponseEntity.ok(adminService.updateJobStatus(id, status));
    }

    // 7. Bổ sung / sửa / xóa link tin gốc dùng cho nút "Ứng tuyển tại trang gốc"
    @PatchMapping("/jobs/{id}/source-url")
    public ResponseEntity<JobResponse> updateJobSourceUrl(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateJobSourceUrlRequest request
    ) {
        return ResponseEntity.ok(adminService.updateJobSourceUrl(id, request.sourceUrl()));
    }
}
