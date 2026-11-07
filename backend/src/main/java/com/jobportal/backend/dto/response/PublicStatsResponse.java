package com.jobportal.backend.dto.response;

/**
 * Số liệu công khai hiển thị trên trang chủ.
 */
public record PublicStatsResponse(
        long totalJobs,
        long totalActiveJobs,
        long totalCompanies,
        long totalCandidates,
        long totalApplications
) {}
