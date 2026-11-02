package com.jobportal.backend.service;

import com.jobportal.backend.dto.response.*;
import com.jobportal.backend.entity.JobStatus;
import com.jobportal.backend.entity.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface AdminService {
    AdminDashboardStats getDashboardStats();

    Page<UserResponse> getAllUsers(Pageable pageable);
    UserResponse updateUserStatus(UUID userId, UserStatus status);

    Page<CompanyResponse> getAllCompanies(Pageable pageable);

    Page<JobResponse> getAllJobs(Pageable pageable);
    JobResponse updateJobStatus(UUID jobId, JobStatus status);
}
