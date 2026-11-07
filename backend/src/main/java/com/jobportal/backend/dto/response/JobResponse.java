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
        String benefits,
        String experience,
        String level,
        String education,
        Integer quantity,
        String workMode,
        String location,
        String category,
        Integer salaryMin,
        Integer salaryMax,
        Boolean isNegotiable,
        String currency,
        JobType jobType,
        JobStatus status,
        List<String> skills,
        Instant deadline,
        Instant createdAt,
        Instant updatedAt,
        Long applicationCount,
        Boolean isExpired
) {
    public static JobResponse fromEntity(Job job) {
        return fromEntity(job, null);
    }

    public static JobResponse fromEntity(Job job, Long applicationCount) {
        boolean expired = job.getDeadline() != null && job.getDeadline().isBefore(Instant.now());
        return new JobResponse(
                job.getId(),
                CompanyResponse.fromEntity(job.getCompany()),
                job.getTitle(),
                job.getDescription(),
                job.getRequirements(),
                job.getBenefits(),
                job.getExperience(),
                job.getLevel(),
                job.getEducation(),
                job.getQuantity(),
                job.getWorkMode(),
                job.getLocation(),
                job.getCategory(),
                job.getSalaryMin(),
                job.getSalaryMax(),
                job.getIsNegotiable(),
                job.getCurrency(),
                job.getJobType(),
                job.getStatus(),
                job.getSkills(),
                job.getDeadline(),
                job.getCreatedAt(),
                job.getUpdatedAt(),
                applicationCount,
                expired
        );
    }
}
