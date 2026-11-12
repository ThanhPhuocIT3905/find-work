package com.jobportal.backend.service;

import com.jobportal.backend.dto.response.*;
import com.jobportal.backend.entity.JobStatus;
import com.jobportal.backend.entity.JobType;
import com.jobportal.backend.entity.Role;
import com.jobportal.backend.entity.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface AdminService {
    AdminDashboardStats getDashboardStats();

    Page<UserResponse> getAllUsers(String keyword, Role role, UserStatus status, Pageable pageable);

    UserResponse updateUserStatus(UUID userId, UserStatus status);

    Page<CompanyResponse> getAllCompanies(String keyword, Boolean verified, Boolean hasOwner, Pageable pageable);

    Page<JobResponse> getAllJobs(String keyword, JobStatus status, JobType jobType, Pageable pageable);

    JobResponse updateJobStatus(UUID jobId, JobStatus status);

    JobResponse updateJobSourceUrl(UUID jobId, String sourceUrl);
}
