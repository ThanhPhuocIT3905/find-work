package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.Company;
import com.jobportal.backend.util.MediaUrls;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Thông tin công ty hiển thị công khai kèm số tin tuyển dụng đang mở
 * và tiêu đề vài vị trí nổi bật để hiển thị trên trang chủ.
 */
public record CompanyPublicResponse(
        UUID id,
        String name,
        String logoUrl,
        String bannerUrl,
        String website,
        String description,
        String location,
        String industry,
        String companySize,
        Integer foundedYear,
        Instant createdAt,
        long activeJobCount,
        List<String> topJobTitles,
        Boolean verified
) {
    public static CompanyPublicResponse fromEntity(Company company, long activeJobCount) {
        return fromEntity(company, activeJobCount, List.of());
    }

    public static CompanyPublicResponse fromEntity(
            Company company, long activeJobCount, List<String> topJobTitles) {
        return new CompanyPublicResponse(
                company.getId(),
                company.getName(),
                MediaUrls.normalize(company.getLogoUrl()),
                MediaUrls.normalize(company.getBannerUrl()),
                company.getWebsite(),
                company.getDescription(),
                company.getLocation(),
                company.getIndustry(),
                company.getCompanySize(),
                company.getFoundedYear(),
                company.getCreatedAt(),
                activeJobCount,
                topJobTitles == null ? List.of() : topJobTitles,
                Boolean.TRUE.equals(company.getVerified())
        );
    }
}
