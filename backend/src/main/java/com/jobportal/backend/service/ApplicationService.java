package com.jobportal.backend.service;

import com.jobportal.backend.dto.request.ApplyJobRequest;
import com.jobportal.backend.dto.response.ApplicationResponse;
import com.jobportal.backend.entity.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.security.Principal;
import java.util.UUID;

public interface ApplicationService {
    ApplicationResponse applyJob(ApplyJobRequest request, Principal principal);
    Page<ApplicationResponse> getMyApplications(Principal principal, Pageable pageable);
    Page<ApplicationResponse> getJobApplications(UUID jobId, Principal principal, Pageable pageable);
    ApplicationResponse updateApplicationStatus(UUID applicationId, ApplicationStatus newStatus, Principal principal);
}
