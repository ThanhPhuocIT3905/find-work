package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.Company;
import java.time.Instant;
import java.util.UUID;

public record CompanyResponse(
        UUID id,
        String name,
        String logoUrl,
        String website,
        String description,
        String location,
        String industry,
        String taxCode,
        String phone,
        String email,
        String companySize,
        Integer foundedYear,
        String culture,
        String benefits,
        String bannerUrl,
        Boolean verified,
        String verificationNote,
        Instant createdAt,
        Instant updatedAt
) {
    public static CompanyResponse fromEntity(Company company) {
        return new CompanyResponse(
                company.getId(),
                company.getName(),
                company.getLogoUrl(),
                company.getWebsite(),
                company.getDescription(),
                company.getLocation(),
                company.getIndustry(),
                company.getTaxCode(),
                company.getPhone(),
                company.getEmail(),
                company.getCompanySize(),
                company.getFoundedYear(),
                company.getCulture(),
                company.getBenefits(),
                company.getBannerUrl(),
                Boolean.TRUE.equals(company.getVerified()),
                company.getVerificationNote(),
                company.getCreatedAt(),
                company.getUpdatedAt()
        );
    }
}
