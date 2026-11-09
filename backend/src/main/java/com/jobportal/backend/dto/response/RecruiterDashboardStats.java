package com.jobportal.backend.dto.response;

public record RecruiterDashboardStats(
        long totalJobs,
        long activeJobs,
        long draftJobs,
        long closedJobs,
        long totalApplications,
        long newApplications,
        long reviewing,
        long shortlisted,
        long hired,
        long rejected
) {}
