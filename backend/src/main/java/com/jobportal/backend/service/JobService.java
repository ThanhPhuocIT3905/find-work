package com.jobportal.backend.service;

import com.jobportal.backend.dto.request.JobRequest;
import com.jobportal.backend.dto.response.JobResponse;
import com.jobportal.backend.entity.JobType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.security.Principal;
import java.util.UUID;

public interface JobService {
    // Dành cho Recruiter
    JobResponse createJob(JobRequest request, Principal principal);
    JobResponse updateJob(UUID jobId, JobRequest request, Principal principal);
    void closeJob(UUID jobId, Principal principal);
    Page<JobResponse> getMyCompanyJobs(Principal principal, Pageable pageable);

    // Public cho ứng viên
    Page<JobResponse> searchJobs(String keyword, String location, JobType jobType, Integer minSalary, String skill, Pageable pageable);
    JobResponse getJobDetail(UUID id);
}