package com.jobportal.backend.controller;

import com.jobportal.backend.dto.request.CompanyRequest;
import com.jobportal.backend.dto.response.CompanyPublicResponse;
import com.jobportal.backend.dto.response.CompanyResponse;
import com.jobportal.backend.service.CompanyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CompanyController {

    private final CompanyService companyService;

    // Recruiter tạo/cập nhật công ty của mình
    @PostMapping("/recruiter/company")
    public ResponseEntity<CompanyResponse> createOrUpdateCompany(
            @Valid @RequestBody CompanyRequest request,
            Principal principal
    ) {
        return ResponseEntity.ok(companyService.createOrUpdateProfile(request, principal));
    }

    // Recruiter xem hồ sơ công ty của mình
    @GetMapping("/recruiter/company")
    public ResponseEntity<CompanyResponse> getMyCompany(Principal principal) {
        return ResponseEntity.ok(companyService.getMyCompany(principal));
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