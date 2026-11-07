package com.jobportal.backend.service;

import com.jobportal.backend.dto.request.JobRequest;
import com.jobportal.backend.dto.response.CategoryResponse;
import com.jobportal.backend.dto.response.JobResponse;
import com.jobportal.backend.dto.response.PublicStatsResponse;
import com.jobportal.backend.entity.JobStatus;
import com.jobportal.backend.entity.JobType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

public interface JobService {
    // Dành cho Recruiter
    JobResponse createJob(JobRequest request, Principal principal);

    JobResponse updateJob(UUID jobId, JobRequest request, Principal principal);

    void closeJob(UUID jobId, Principal principal);

    JobResponse updateJobStatus(UUID jobId, JobStatus status, Principal principal);

    void deleteJob(UUID jobId, Principal principal);

    JobResponse getMyJob(UUID jobId, Principal principal);

    Page<JobResponse> getMyCompanyJobs(Principal principal, JobStatus status, String keyword, Pageable pageable);

    // Public cho ứng viên
    Page<JobResponse> searchJobs(String keyword, String location, String category, JobType jobType, Integer minSalary, String skill, UUID companyId, Pageable pageable);

    List<CategoryResponse> getCategories();

    JobResponse getJobDetail(UUID id);

    PublicStatsResponse getPublicStats();
}
