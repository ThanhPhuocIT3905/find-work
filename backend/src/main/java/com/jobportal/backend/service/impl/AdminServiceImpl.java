package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.response.*;
import com.jobportal.backend.entity.*;
import com.jobportal.backend.repository.*;
import com.jobportal.backend.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardStats getDashboardStats() {
        long totalUsers = userRepository.count();
        long totalCandidates = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.ROLE_CANDIDATE).count();
        long totalRecruiters = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.ROLE_RECRUITER).count();
        long totalCompanies = companyRepository.count();
        long totalJobs = jobRepository.count();
        long totalActiveJobs = jobRepository.findAll().stream()
                .filter(j -> j.getStatus() == JobStatus.ACTIVE).count();
        long totalApplications = applicationRepository.count();

        return new AdminDashboardStats(
                totalUsers,
                totalCandidates,
                totalRecruiters,
                totalCompanies,
                totalJobs,
                totalActiveJobs,
                totalApplications
        );
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserResponse> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable).map(user -> UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .avatarUrl(user.getAvatarUrl())
                .role(user.getRole())
                .status(user.getStatus())
                .build());
    }

    @Override
    @Transactional
    public UserResponse updateUserStatus(UUID userId, UserStatus status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng"));

        if (user.getRole() == Role.ROLE_ADMIN) {
            throw new IllegalArgumentException("Không thể thay đổi trạng thái của tài khoản Admin");
        }

        user.setStatus(status);
        User saved = userRepository.save(user);

        return UserResponse.builder()
                .id(saved.getId())
                .email(saved.getEmail())
                .fullName(saved.getFullName())
                .phone(saved.getPhone())
                .avatarUrl(saved.getAvatarUrl())
                .role(saved.getRole())
                .status(saved.getStatus())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CompanyResponse> getAllCompanies(Pageable pageable) {
        return companyRepository.findAll(pageable).map(CompanyResponse::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<JobResponse> getAllJobs(Pageable pageable) {
        return jobRepository.findAll(pageable).map(JobResponse::fromEntity);
    }

    @Override
    @Transactional
    public JobResponse updateJobStatus(UUID jobId, JobStatus status) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tin tuyển dụng"));

        job.setStatus(status);
        Job saved = jobRepository.save(job);
        return JobResponse.fromEntity(saved);
    }
}