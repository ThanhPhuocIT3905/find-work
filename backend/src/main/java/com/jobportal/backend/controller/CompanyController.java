package com.jobportal.backend.controller;

import com.jobportal.backend.dto.ai.WebScrapeDtos;
import com.jobportal.backend.dto.request.CompanyOwnershipRequests.ClaimCompanyRequest;
import com.jobportal.backend.dto.request.CompanyRequest;
import com.jobportal.backend.dto.response.ClaimableCompanyResponse;
import com.jobportal.backend.dto.response.CompanyClaimResponse;
import com.jobportal.backend.dto.response.CompanyClaimResult;
import com.jobportal.backend.dto.response.CompanyPublicResponse;
import com.jobportal.backend.dto.response.CompanyResponse;
import com.jobportal.backend.service.CompanyService;
import com.jobportal.backend.service.WebEnrichmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CompanyController {

    private final CompanyService companyService;
    private final WebEnrichmentService webEnrichmentService;

    // Recruiter tạo/cập nhật công ty của mình
    @PostMapping("/recruiter/company")
    public ResponseEntity<CompanyResponse> createOrUpdateCompany(
            @Valid @RequestBody CompanyRequest request,
            Principal principal
    ) {
        return ResponseEntity.ok(companyService.createOrUpdateProfile(request, principal));
    }

    // Tự động điền hồ sơ công ty từ website bằng WaterCrawl + AI
    @PostMapping("/recruiter/company/autofill")
    public ResponseEntity<WebScrapeDtos.CompanyProfile> autofillCompany(
            @Valid @RequestBody WebScrapeDtos.ScrapeRequest request
    ) {
        return ResponseEntity.ok(webEnrichmentService.extractCompanyProfile(request.url()));
    }

    // Recruiter xem hồ sơ công ty của mình
    @GetMapping("/recruiter/company")
    public ResponseEntity<CompanyResponse> getMyCompany(Principal principal) {
        return ResponseEntity.ok(companyService.getMyCompany(principal));
    }

    // Recruiter tìm công ty chưa có chủ sở hữu để gửi yêu cầu nhận
    @GetMapping("/recruiter/company/claimable")
    public ResponseEntity<List<ClaimableCompanyResponse>> getClaimableCompanies(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "20") int limit
    ) {
        return ResponseEntity.ok(companyService.searchClaimable(keyword, limit));
    }

    // Recruiter gửi yêu cầu nhận công ty (khớp tên miền email -> duyệt ngay)
    @PostMapping("/recruiter/company/claim")
    public ResponseEntity<CompanyClaimResult> claimCompany(
            @Valid @RequestBody ClaimCompanyRequest request,
            Principal principal
    ) {
        return ResponseEntity.ok(companyService.claimCompany(request, principal));
    }

    // Recruiter xem yêu cầu nhận công ty đang chờ duyệt của mình
    @GetMapping("/recruiter/company/claim")
    public ResponseEntity<CompanyClaimResponse> getMyClaim(Principal principal) {
        return ResponseEntity.ok(companyService.getMyClaim(principal));
    }

    // Public danh sách công ty (tìm kiếm + phân trang)
    @GetMapping("/public/companies")
    public ResponseEntity<Page<CompanyPublicResponse>> getPublicCompanies(
            @RequestParam(required = false) String keyword,
            Pageable pageable
    ) {
        return ResponseEntity.ok(companyService.getPublicCompanies(keyword, pageable));
    }

    // Public xem thông tin công ty bất kỳ
    @GetMapping("/public/companies/{id}")
    public ResponseEntity<CompanyResponse> getCompanyById(@PathVariable UUID id) {
        return ResponseEntity.ok(companyService.getCompanyById(id));
    }
}