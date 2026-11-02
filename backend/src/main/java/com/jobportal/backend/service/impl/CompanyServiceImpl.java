package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.CompanyRequest;
import com.jobportal.backend.dto.response.CompanyResponse;
import com.jobportal.backend.entity.Company;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.CompanyService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.Principal;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CompanyServiceImpl implements CompanyService {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public CompanyResponse createOrUpdateProfile(CompanyRequest request, Principal principal) {
        User user = getUser(principal);

        Company company = companyRepository.findByUserId(user.getId())
                .orElseGet(() -> Company.builder().user(user).build());

        company.setName(request.name().trim());
        company.setLogoUrl(request.logoUrl());
        company.setWebsite(request.website());
        company.setDescription(request.description());
        company.setLocation(request.location());

        Company saved = companyRepository.save(company);
        return CompanyResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyResponse getMyCompany(Principal principal) {
        User user = getUser(principal);
        Company company = companyRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Doanh nghiệp chưa tạo hồ sơ"));
        return CompanyResponse.fromEntity(company);
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyResponse getCompanyById(UUID id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy công ty với ID: " + id));
        return CompanyResponse.fromEntity(company);
    }

    private User getUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalArgumentException("Người dùng không tồn tại"));
    }
}