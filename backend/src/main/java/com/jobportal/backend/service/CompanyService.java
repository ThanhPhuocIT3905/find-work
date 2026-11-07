package com.jobportal.backend.service;

import com.jobportal.backend.dto.request.CompanyRequest;
import com.jobportal.backend.dto.response.CompanyPublicResponse;
import com.jobportal.backend.dto.response.CompanyResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.security.Principal;
import java.util.UUID;

public interface CompanyService {
    CompanyResponse createOrUpdateProfile(CompanyRequest request, Principal principal);
    CompanyResponse getMyCompany(Principal principal);
    CompanyResponse getCompanyById(UUID id);
    Page<CompanyPublicResponse> getPublicCompanies(String keyword, Pageable pageable);
}