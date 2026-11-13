package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.response.*;
import com.jobportal.backend.entity.*;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.*;
import com.jobportal.backend.service.AdminService;
import com.jobportal.backend.service.NotificationService;
import com.jobportal.backend.util.MediaUrls;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.net.URI;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardStats getDashboardStats() {
        long totalUsers = userRepository.count();
        long totalCandidates = userRepository.countByRole(Role.ROLE_CANDIDATE);
        long totalRecruiters = userRepository.countByRole(Role.ROLE_RECRUITER);
        long totalCompanies = companyRepository.count();
        long totalJobs = jobRepository.count();
        long totalActiveJobs = jobRepository.countByStatus(JobStatus.ACTIVE);
        long totalClosedJobs = jobRepository.countByStatus(JobStatus.CLOSED)
                + jobRepository.countByStatus(JobStatus.EXPIRED);
        long totalApplications = applicationRepository.count();
        long totalPendingApplications = applicationRepository.countByStatus(ApplicationStatus.APPLIED)
                + applicationRepository.countByStatus(ApplicationStatus.REVIEWING)
                + applicationRepository.countByStatus(ApplicationStatus.SHORTLISTED);
        long totalBannedUsers = userRepository.countByStatus(UserStatus.BANNED);

        return new AdminDashboardStats(
                totalUsers,
                totalCandidates,
                totalRecruiters,
                totalCompanies,
                totalJobs,
                totalActiveJobs,
                totalClosedJobs,
                totalApplications,
                totalPendingApplications,
                totalBannedUsers
        );
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserResponse> getAllUsers(
            String keyword, Role role, UserStatus status, Pageable pageable) {
        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : "";
        return userRepository.searchUsers(normalizedKeyword, role, status, pageable)
                .map(this::mapUser);
    }

    @Override
    @Transactional
    public UserResponse updateUserStatus(UUID userId, UserStatus status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));

        if (user.getRole() == Role.ROLE_ADMIN) {
            throw new IllegalArgumentException("Không thể thay đổi trạng thái của tài khoản Admin");
        }
        if (status == null) {
            throw new IllegalArgumentException("Trạng thái người dùng không được để trống");
        }

        user.setStatus(status);
        return mapUser(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CompanyResponse> getAllCompanies(
            String keyword, Boolean verified, Boolean hasOwner, Pageable pageable) {
        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : "";
        return companyRepository.searchAdminCompanies(normalizedKeyword, verified, hasOwner, pageable)
                .map(company -> CompanyResponse.fromEntityWithOwner(
                        company,
                        jobRepository.countByCompanyIdAndStatus(company.getId(), JobStatus.ACTIVE)
                ));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<JobResponse> getAllJobs(
            String keyword, JobStatus status, JobType jobType, Pageable pageable) {
        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : "";
        return jobRepository.searchAdminJobs(normalizedKeyword, status, jobType, pageable)
                .map(job -> JobResponse.fromEntity(job, applicationRepository.countByJobId(job.getId())));
    }

    @Override
    @Transactional
    public JobResponse updateJobStatus(UUID jobId, JobStatus status) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tuyển dụng"));

        if (status == null) {
            throw new IllegalArgumentException("Trạng thái tin tuyển dụng không được để trống");
        }

        job.setStatus(status);
        Job saved = jobRepository.save(job);
        if (saved.getCompany() != null && saved.getCompany().getUser() != null) {
            String statusText = switch (status) {
                case ACTIVE -> "Đang hiển thị (Đã duyệt)";
                case CLOSED -> "Đã đóng";
                case DRAFT -> "Bản nháp";
                case EXPIRED -> "Hết hạn";
            };
            notificationService.notifyUser(
                    saved.getCompany().getUser(),
                    NotificationType.JOB_STATUS_CHANGED,
                    "Cập nhật trạng thái tin tuyển dụng: " + saved.getTitle(),
                    "Quản trị viên đã chuyển trạng thái tin \"" + saved.getTitle() + "\" sang: " + statusText + ".",
                    "/recruiter/jobs",
                    true
            );
        }
        return JobResponse.fromEntity(saved, applicationRepository.countByJobId(saved.getId()));
    }

    @Override
    @Transactional
    public JobResponse updateJobSourceUrl(UUID jobId, String sourceUrl) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tuyển dụng"));

        job.setSourceUrl(normalizeSourceUrl(sourceUrl));
        Job saved = jobRepository.save(job);
        return JobResponse.fromEntity(saved, applicationRepository.countByJobId(saved.getId()));
    }

    /** Link tin gốc phải là URL http(s) tuyệt đối; chuỗi rỗng dùng để xóa link. */
    private String normalizeSourceUrl(String sourceUrl) {
        if (!StringUtils.hasText(sourceUrl)) {
            return null;
        }
        String trimmed = sourceUrl.trim();
        if (trimmed.length() > 1000) {
            throw new IllegalArgumentException("Link tin gốc tối đa 1000 ký tự.");
        }
        URI uri;
        try {
            uri = URI.create(trimmed);
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Link tin gốc không hợp lệ.");
        }
        String scheme = uri.getScheme();
        if (!("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme))
                || !StringUtils.hasText(uri.getHost())) {
            throw new IllegalArgumentException(
                    "Link tin gốc phải là URL http/https đầy đủ, ví dụ: https://career.company.vn/job/123");
        }
        return trimmed;
    }

    private UserResponse mapUser(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .avatarUrl(MediaUrls.normalize(user.getAvatarUrl()))
                .role(user.getRole())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
