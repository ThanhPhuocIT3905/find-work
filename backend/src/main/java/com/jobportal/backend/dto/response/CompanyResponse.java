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
        Instant createdAt
) {
    public static CompanyResponse fromEntity(Company company) {
        return new CompanyResponse(
                company.getId(),
                company.getName(),
                company.getLogoUrl(),
                company.getWebsite(),
                company.getDescription(),
                company.getLocation(),
                company.getCreatedAt()
        );
    }
}