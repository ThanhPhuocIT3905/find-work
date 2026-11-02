package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.Job;
import com.jobportal.backend.entity.JobStatus;
import com.jobportal.backend.entity.JobType;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record JobResponse(
        UUID id,
        CompanyResponse company,
        String title,
        String description,
        String requirements,
        String location,
        Integer salaryMin,
        Integer salaryMax,
        Boolean isNegotiable,
        String currency,
        JobType jobType,
        JobStatus status,
        List<String> skills,
        Instant deadline,
        Instant createdAt
) {
    public static JobResponse fromEntity(Job job) {
        return new JobResponse(
                job.getId(),
                CompanyResponse.fromEntity(job.getCompany()),
                job.getTitle(),
                job.getDescription(),
                job.getRequirements(),
                job.getLocation(),
                job.getSalaryMin(),
                job.getSalaryMax(),
                job.getIsNegotiable(),
                job.getCurrency(),
                job.getJobType(),
                job.getStatus(),
                job.getSkills(),
                job.getDeadline(),
                job.getCreatedAt()
        );
    }
}