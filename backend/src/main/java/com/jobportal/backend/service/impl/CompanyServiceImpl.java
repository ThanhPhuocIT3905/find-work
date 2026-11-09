package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.CompanyRequest;
import com.jobportal.backend.dto.response.CompanyPublicResponse;
import com.jobportal.backend.dto.response.CompanyResponse;
import com.jobportal.backend.entity.Company;
import com.jobportal.backend.entity.JobStatus;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.CompanyService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CompanyServiceImpl implements CompanyService {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;

    @Override
    @Transactional
    public CompanyResponse createOrUpdateProfile(CompanyRequest request, Principal principal) {
        User user = getUser(principal);

        Company company = companyRepository.findByUserId(user.getId())
                .orElseGet(() -> Company.builder().user(user).build());

        company.setName(request.name().trim());
        company.setLogoUrl(StringUtils.hasText(request.logoUrl()) ? request.logoUrl().trim() : null);
        company.setWebsite(normalizeUrl(request.website()));
        company.setDescription(StringUtils.hasText(request.description()) ? request.description().trim() : null);
        company.setLocation(StringUtils.hasText(request.location()) ? request.location().trim() : null);
        company.setIndustry(StringUtils.hasText(request.industry()) ? request.industry().trim() : null);
        company.setTaxCode(normalizeTaxCode(request.taxCode()));
        company.setPhone(normalizePhone(request.phone()));
        company.setEmail(normalizeEmail(request.email()));
        company.setCompanySize(StringUtils.hasText(request.companySize()) ? request.companySize().trim() : null);
        company.setFoundedYear(normalizeFoundedYear(request.foundedYear()));
        company.setCulture(StringUtils.hasText(request.culture()) ? request.culture().trim() : null);
        company.setBenefits(StringUtils.hasText(request.benefits()) ? request.benefits().trim() : null);
        company.setBannerUrl(StringUtils.hasText(request.bannerUrl()) ? request.bannerUrl().trim() : null);

        Company saved = companyRepository.save(company);
        return CompanyResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyResponse getMyCompany(Principal principal) {
        User user = getUser(principal);
        Company company = companyRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Doanh nghiệp chưa tạo hồ sơ"));
        return CompanyResponse.fromEntity(company);
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyResponse getCompanyById(UUID id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy công ty"));
        return CompanyResponse.fromEntity(company);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CompanyPublicResponse> getPublicCompanies(String keyword, Pageable pageable) {
        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : "";
        return companyRepository.searchCompanies(normalizedKeyword, pageable)
                .map(company -> CompanyPublicResponse.fromEntity(
                        company,
                        jobRepository.countByCompanyIdAndStatus(company.getId(), JobStatus.ACTIVE),
                        jobRepository
                                .findTop2ByCompanyIdAndStatusOrderByCreatedAtDesc(company.getId(), JobStatus.ACTIVE)
                                .stream()
                                .map(job -> job.getTitle())
                                .toList()
                ));
    }

    private String normalizeTaxCode(String taxCode) {
        if (!StringUtils.hasText(taxCode)) {
            return null;
        }
        String normalized = taxCode.trim().replaceAll("\\s+", "");
        if (!normalized.matches("^[0-9][0-9-]{9,19}$")) {
            throw new IllegalArgumentException("Mã số thuế không hợp lệ");
        }
        return normalized;
    }

    private String normalizePhone(String phone) {
        if (!StringUtils.hasText(phone)) {
            return null;
        }
        String normalized = phone.trim();
        if (!normalized.matches("^[0-9+().\\-\\s]{8,20}$")) {
            throw new IllegalArgumentException("Số điện thoại công ty không hợp lệ");
        }
        return normalized;
    }

    private String normalizeEmail(String email) {
        if (!StringUtils.hasText(email)) {
            return null;
        }
        String normalized = email.trim().toLowerCase();
        if (!normalized.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new IllegalArgumentException("Email công ty không hợp lệ");
        }
        return normalized;
    }

    private Integer normalizeFoundedYear(Integer foundedYear) {
        if (foundedYear == null) {
            return null;
        }
        int currentYear = java.time.Year.now().getValue();
        if (foundedYear < 1900 || foundedYear > currentYear) {
            throw new IllegalArgumentException("Năm thành lập phải nằm trong khoảng 1900 - " + currentYear);
        }
        return foundedYear;
    }

    private String normalizeUrl(String url) {        if (!StringUtils.hasText(url)) {
            return null;
        }
        String trimmed = url.trim();
        if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
            throw new IllegalArgumentException("Website công ty phải bắt đầu bằng http:// hoặc https://");
        }
        if (trimmed.length() > 255) {
            throw new IllegalArgumentException("Website công ty tối đa 255 ký tự");
        }
        return trimmed;
    }

    private User getUser(Principal principal) {
        if (principal == null) {
            throw new ResourceNotFoundException("Người dùng không tồn tại");
        }
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
    }
}
