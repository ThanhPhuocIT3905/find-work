package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.Company;
import com.jobportal.backend.util.MediaUrls;

import java.util.UUID;

/** Công ty chưa có chủ sở hữu, nhà tuyển dụng có thể gửi yêu cầu nhận. */
public record ClaimableCompanyResponse(
        UUID id,
        String name,
        String logoUrl,
        String website,
        String location,
        String industry
) {
    public static ClaimableCompanyResponse fromEntity(Company company) {
        return new ClaimableCompanyResponse(
                company.getId(),
                company.getName(),
                MediaUrls.normalize(company.getLogoUrl()),
                company.getWebsite(),
                company.getLocation(),
                company.getIndustry()
        );
    }
}
