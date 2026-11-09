package com.jobportal.backend.controller;

import com.jobportal.backend.dto.response.RecruiterDashboardResponse;
import com.jobportal.backend.service.RecruiterDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/recruiter/dashboard")
@RequiredArgsConstructor
public class RecruiterDashboardController {

    private final RecruiterDashboardService dashboardService;

    @GetMapping
    public ResponseEntity<RecruiterDashboardResponse> getDashboard(
            @RequestParam(defaultValue = "30") int days,
            Principal principal
    ) {
        return ResponseEntity.ok(dashboardService.getDashboard(principal, days));
    }
}
