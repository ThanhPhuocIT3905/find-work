package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.Interview;
import com.jobportal.backend.entity.InterviewMode;
import com.jobportal.backend.entity.InterviewResult;
import com.jobportal.backend.entity.InterviewStatus;
import com.jobportal.backend.util.MediaUrls;

import java.time.Instant;
import java.util.UUID;

public record InterviewResponse(
        UUID id,
        UUID applicationId,
        UUID jobId,
        String jobTitle,
        String companyName,
        String companyLogoUrl,
        UUID candidateId,
        String candidateName,
        String candidateEmail,
        String candidatePhone,
        Instant scheduledAt,
        Integer durationMinutes,
        InterviewMode mode,
        String location,
        String meetingLink,
        String interviewerName,
        String notes,
        InterviewStatus status,
        InterviewResult result,
        Instant createdAt,
        Instant updatedAt
) {
    public static InterviewResponse fromEntity(Interview interview) {
        var application = interview.getApplication();
        var candidate = application.getUser();
        var job = application.getJob();
        var company = job.getCompany();
        return new InterviewResponse(
                interview.getId(),
                application.getId(),
                job.getId(),
                job.getTitle(),
                company != null ? company.getName() : null,
                company != null ? MediaUrls.normalize(company.getLogoUrl()) : null,
                candidate.getId(),
                candidate.getFullName(),
                candidate.getEmail(),
                candidate.getPhone(),
                interview.getScheduledAt(),
                interview.getDurationMinutes(),
                interview.getMode(),
                interview.getLocation(),
                interview.getMeetingLink(),
                interview.getInterviewerName(),
                interview.getNotes(),
                interview.getStatus(),
                interview.getResult(),
                interview.getCreatedAt(),
                interview.getUpdatedAt()
        );
    }
}
