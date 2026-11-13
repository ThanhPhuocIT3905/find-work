package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.Application;
import com.jobportal.backend.entity.ApplicationStatus;
import com.jobportal.backend.entity.JobStatus;
import com.jobportal.backend.util.MediaUrls;

import java.time.Instant;
import java.util.UUID;

public record ApplicationResponse(
        UUID id,
        UUID jobId,
        String jobTitle,
        String companyName,
        String companyLogoUrl,
        JobStatus jobStatus,
        Instant jobDeadline,
        UUID candidateId,
        String candidateName,
        String candidateEmail,
        String candidatePhone,
        String resumeUrl,
        String coverLetter,
        ApplicationStatus status,
        Instant appliedAt,
        String recruiterNote,
        Boolean favorite
) {
    public static ApplicationResponse fromEntity(Application app) {
        return new ApplicationResponse(
                app.getId(),
                app.getJob().getId(),
                app.getJob().getTitle(),
                app.getJob().getCompany().getName(),
                MediaUrls.normalize(app.getJob().getCompany().getLogoUrl()),
                app.getJob().getStatus(),
                app.getJob().getDeadline(),
                app.getUser().getId(),
                app.getUser().getFullName(),
                app.getUser().getEmail(),
                app.getUser().getPhone(),
                MediaUrls.normalize(app.getResumeUrl()),
                app.getCoverLetter(),
                app.getStatus(),
                app.getAppliedAt(),
                app.getRecruiterNote(),
                Boolean.TRUE.equals(app.getFavorite())
        );
    }
}
