package com.jobportal.backend.service;

import com.jobportal.backend.dto.request.ApplyJobRequest;
import com.jobportal.backend.dto.response.ApplicationResponse;
import com.jobportal.backend.entity.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.security.Principal;
import java.util.Optional;
import java.util.UUID;

public interface ApplicationService {
    ApplicationResponse applyJob(ApplyJobRequest request, Principal principal);

    Page<ApplicationResponse> getMyApplications(Principal principal, ApplicationStatus status, Pageable pageable);

    Optional<ApplicationResponse> getMyApplicationForJob(UUID jobId, Principal principal);

    ApplicationResponse withdrawApplication(UUID applicationId, Principal principal);

    Page<ApplicationResponse> getJobApplications(
            UUID jobId, ApplicationStatus status, String keyword, Principal principal, Pageable pageable);

    Page<ApplicationResponse> getCompanyApplications(
            UUID jobId, ApplicationStatus status, String keyword, Principal principal, Pageable pageable);

    ApplicationResponse getCompanyApplication(UUID applicationId, Principal principal);

    ApplicationResponse updateCompanyApplicationNote(
            UUID applicationId, String note, Boolean favorite, Principal principal);

    ApplicationResponse updateApplicationStatus(UUID applicationId, ApplicationStatus newStatus, Principal principal);
}
