package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.Application;
import com.jobportal.backend.entity.ApplicationStatus;

import java.time.Instant;
import java.util.UUID;

public record ApplicationResponse(
        UUID id,
        UUID jobId,
        String jobTitle,
        String companyName,
        UUID candidateId,
        String candidateName,
        String candidateEmail,
        String candidatePhone,
        String resumeUrl,
        String coverLetter,
        ApplicationStatus status,
        Instant appliedAt
) {
    public static ApplicationResponse fromEntity(Application app) {
        return new ApplicationResponse(
                app.getId(),
                app.getJob().getId(),
                app.getJob().getTitle(),
                app.getJob().getCompany().getName(),
                app.getUser().getId(),
                app.getUser().getFullName(),
                app.getUser().getEmail(),
                app.getUser().getPhone(),
                app.getResumeUrl(),
                app.getCoverLetter(),
                app.getStatus(),
                app.getAppliedAt()
        );
    }
}
