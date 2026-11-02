package com.jobportal.backend.dto.response;

public record AdminDashboardStats(
        long totalUsers,
        long totalCandidates,
        long totalRecruiters,
        long totalCompanies,
        long totalJobs,
        long totalActiveJobs,
        long totalApplications
) {}