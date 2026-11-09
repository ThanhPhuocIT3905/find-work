package com.jobportal.backend.dto.response;

import java.util.List;

public record RecruiterDashboardResponse(
        CompanyResponse company,
        RecruiterDashboardStats stats,
        List<ApplicationResponse> recentApplications,
        List<JobPerformance> topJobs,
        List<JobPerformance> expiringJobs,
        List<TrendPoint> applicationTrend,
        List<InterviewResponse> upcomingInterviews,
        int days
) {}
