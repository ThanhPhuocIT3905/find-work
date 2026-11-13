package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.Company;
import com.jobportal.backend.util.MediaUrls;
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
        String ownerEmail,
        Long activeJobCount,
        Instant createdAt,
        Instant updatedAt
) {
    public static CompanyResponse fromEntity(Company company) {
        return fromEntity(company, null, 0L);
    }

    /**
     * Dùng cho màn hình admin/quản lý: kèm email tài khoản đang sở hữu công ty.
     * Phải gọi trong transaction vì quan hệ {@code user} là lazy.
     */
    public static CompanyResponse fromEntityWithOwner(Company company) {
        return fromEntityWithOwner(company, 0L);
    }

    public static CompanyResponse fromEntityWithOwner(Company company, long activeJobCount) {
        String ownerEmail = company.getUser() != null ? company.getUser().getEmail() : null;
        return fromEntity(company, ownerEmail, activeJobCount);
    }

    private static CompanyResponse fromEntity(Company company, String ownerEmail, long activeJobCount) {
        return new CompanyResponse(
                company.getId(),
                company.getName(),
                MediaUrls.normalize(company.getLogoUrl()),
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
                MediaUrls.normalize(company.getBannerUrl()),
                Boolean.TRUE.equals(company.getVerified()),
                company.getVerificationNote(),
                ownerEmail,
                activeJobCount,
                company.getCreatedAt(),
                company.getUpdatedAt()
        );
    }
}
