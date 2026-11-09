package com.jobportal.backend.service;

import com.jobportal.backend.dto.response.RecruiterDashboardResponse;

import java.security.Principal;

public interface RecruiterDashboardService {
    RecruiterDashboardResponse getDashboard(Principal principal, int days);
}
