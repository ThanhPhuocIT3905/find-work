package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.ApplyJobRequest;
import com.jobportal.backend.dto.response.ApplicationResponse;
import com.jobportal.backend.entity.*;
import com.jobportal.backend.exception.ForbiddenOperationException;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.ApplicationRepository;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.repository.SeekerProfileRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.ApplicationService;
import com.jobportal.backend.service.CvService;
import com.jobportal.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.time.Instant;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    private static final Set<ApplicationStatus> WITHDRAWABLE_STATUSES = Set.of(
            ApplicationStatus.APPLIED,
            ApplicationStatus.REVIEWING,
            ApplicationStatus.SHORTLISTED
    );

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final SeekerProfileRepository seekerProfileRepository;
    private final CvService cvService;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public ApplicationResponse applyJob(ApplyJobRequest request, Principal principal) {
        User candidate = getUser(principal);

        Job job = jobRepository.findById(request.jobId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tuyển dụng"));

        if (job.getStatus() == JobStatus.ACTIVE
                && job.getDeadline() != null
                && job.getDeadline().isBefore(Instant.now())) {
            job.setStatus(JobStatus.EXPIRED);
            jobRepository.save(job);
        }

        if (job.getStatus() != JobStatus.ACTIVE) {
            throw new IllegalArgumentException("Tin tuyển dụng này hiện không còn nhận hồ sơ ứng tuyển");
        }

        // Công ty do Admin nhập tin nhưng chưa có tài khoản HR sẽ không có ai
        // nhận hồ sơ trong hệ thống. Chuyển ứng viên sang trang gốc thay vì
        // lưu một đơn ứng tuyển không có người xử lý.
        if (job.getCompany() == null || job.getCompany().getUser() == null) {
            throw new IllegalArgumentException(
                    "Tin tuyển dụng này được tổng hợp từ nguồn bên ngoài. "
                            + "Vui lòng ứng tuyển trên trang gốc của tin tuyển dụng.");
        }

        if (job.getDeadline() != null && job.getDeadline().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Tin tuyển dụng đã hết hạn nộp hồ sơ");
        }

        if (applicationRepository.existsByJobIdAndUserId(job.getId(), candidate.getId())) {
            throw new IllegalArgumentException("Bạn đã nộp hồ sơ ứng tuyển cho vị trí này rồi!");
        }

        String resumeUrl = resolveResumeUrl(request.cvId(), request.resumeUrl(), candidate);
        String coverLetter = StringUtils.hasText(request.coverLetter())
                ? request.coverLetter().trim()
                : null;

        if (coverLetter != null && coverLetter.length() > 5000) {
            throw new IllegalArgumentException("Thư giới thiệu tối đa 5000 ký tự");
        }

        Application application = Application.builder()
                .job(job)
                .user(candidate)
                .resumeUrl(resumeUrl)
                .coverLetter(coverLetter)
                .status(ApplicationStatus.APPLIED)
                .build();

        Application saved = applicationRepository.save(application);
        if (job.getCompany() != null && job.getCompany().getUser() != null) {
            notificationService.notifyUser(
                    job.getCompany().getUser(),
                    NotificationType.APPLICATION_RECEIVED,
                    "Hồ sơ ứng tuyển mới: " + job.getTitle(),
                    "Ứng viên " + candidate.getFullName() + " vừa nộp hồ sơ ứng tuyển vào vị trí \"" + job.getTitle() + "\".",
                    "/recruiter/applications?jobId=" + job.getId(),
                    true
            );
        }
        return ApplicationResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ApplicationResponse> getMyApplications(
            Principal principal, ApplicationStatus status, Pageable pageable) {
        User candidate = getUser(principal);
        return applicationRepository
                .findByUserAndStatus(candidate.getId(), status, pageable)
                .map(ApplicationResponse::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<ApplicationResponse> getMyApplicationForJob(UUID jobId, Principal principal) {
        User candidate = getUser(principal);
        return applicationRepository.findByJobIdAndUserId(jobId, candidate.getId())
                .map(ApplicationResponse::fromEntity);
    }

    @Override
    @Transactional
    public ApplicationResponse withdrawApplication(UUID applicationId, Principal principal) {
        User candidate = getUser(principal);
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ ứng tuyển"));

        if (!application.getUser().getId().equals(candidate.getId())) {
            throw new ForbiddenOperationException("Bạn không có quyền rút hồ sơ ứng tuyển của người khác");
        }

        if (!WITHDRAWABLE_STATUSES.contains(application.getStatus())) {
            throw new IllegalArgumentException(
                    "Không thể rút hồ sơ khi nhà tuyển dụng đã đưa ra kết quả cuối cùng");
        }

        ApplicationResponse response = ApplicationResponse.fromEntity(application);
        applicationRepository.delete(application);
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ApplicationResponse> getJobApplications(
            UUID jobId, ApplicationStatus status, String keyword, Principal principal, Pageable pageable) {
        Company recruiterCompany = getCompanyOfUser(principal);
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tuyển dụng"));

        if (!job.getCompany().getId().equals(recruiterCompany.getId())) {
            throw new ForbiddenOperationException("Bạn không có quyền xem hồ sơ ứng tuyển của công ty khác");
        }

        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : "";
        return applicationRepository
                .findByJobAndFilters(jobId, status, normalizedKeyword, pageable)
                .map(ApplicationResponse::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ApplicationResponse> getCompanyApplications(
            UUID jobId, ApplicationStatus status, String keyword, Principal principal, Pageable pageable) {
        Company recruiterCompany = getCompanyOfUser(principal);
        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : "";
        return applicationRepository
                .findByCompanyAndFilters(recruiterCompany.getId(), jobId, status, normalizedKeyword, pageable)
                .map(ApplicationResponse::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public ApplicationResponse getCompanyApplication(UUID applicationId, Principal principal) {
        Company recruiterCompany = getCompanyOfUser(principal);
        Application application = applicationRepository
                .findByIdAndJobCompanyId(applicationId, recruiterCompany.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ ứng tuyển"));
        return ApplicationResponse.fromEntity(application);
    }

    @Override
    @Transactional
    public ApplicationResponse updateCompanyApplicationNote(
            UUID applicationId, String note, Boolean favorite, Principal principal) {
        Company recruiterCompany = getCompanyOfUser(principal);
        Application application = applicationRepository
                .findByIdAndJobCompanyId(applicationId, recruiterCompany.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ ứng tuyển"));

        if (note != null) {
            String normalized = note.trim();
            application.setRecruiterNote(normalized.isEmpty() ? null : normalized);
        }
        if (favorite != null) {
            application.setFavorite(favorite);
        }
        return ApplicationResponse.fromEntity(applicationRepository.save(application));
    }

    @Override
    @Transactional
    public ApplicationResponse updateApplicationStatus(
            UUID applicationId, ApplicationStatus newStatus, Principal principal) {
        Company recruiterCompany = getCompanyOfUser(principal);
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ ứng tuyển"));

        if (!application.getJob().getCompany().getId().equals(recruiterCompany.getId())) {
            throw new ForbiddenOperationException("Bạn không có quyền cập nhật trạng thái hồ sơ của công ty khác");
        }

        if (newStatus == null) {
            throw new IllegalArgumentException("Trạng thái hồ sơ không được để trống");
        }

        application.setStatus(newStatus);
        Application updated = applicationRepository.save(application);

        String statusLabel = switch (newStatus) {
            case APPLIED -> "Đã nộp";
            case REVIEWING -> "Nhà tuyển dụng đang xem xét hồ sơ";
            case SHORTLISTED -> "Hồ sơ phù hợp / Mời phỏng vấn";
            case ACCEPTED -> "Chúc mừng! Bạn đã trúng tuyển";
            case REJECTED -> "Chưa phù hợp trong đợt tuyển này";
        };
        notificationService.notifyUser(
                updated.getUser(),
                NotificationType.APPLICATION_STATUS_CHANGED,
                "Cập nhật hồ sơ: " + updated.getJob().getTitle(),
                recruiterCompany.getName() + " đã cập nhật trạng thái hồ sơ vị trí \""
                        + updated.getJob().getTitle() + "\" của bạn sang: " + statusLabel + ".",
                "/candidate/applications",
                true
        );

        return ApplicationResponse.fromEntity(updated);
    }

    private String resolveResumeUrl(UUID cvId, String requestedResumeUrl, User candidate) {
        if (cvId != null) {
            String exportedUrl = cvService.exportPdfToStorage(cvId, candidate).fileUrl();
            seekerProfileRepository.findByUserId(candidate.getId()).ifPresent(profile -> {
                if (!StringUtils.hasText(profile.getResumeUrl())
                        || profile.getResumeUrl().contains("supabase.co")) {
                    profile.setResumeUrl(exportedUrl);
                    seekerProfileRepository.save(profile);
                }
            });
            return exportedUrl;
        }
        if (StringUtils.hasText(requestedResumeUrl)) {
            return requestedResumeUrl.trim();
        }
        return seekerProfileRepository.findByUserId(candidate.getId())
                .map(SeekerProfile::getResumeUrl)
                .filter(StringUtils::hasText)
                .map(String::trim)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Vui lòng chọn CV từ mẫu, tải lên CV hoặc cập nhật CV trong hồ sơ trước khi ứng tuyển"));
    }

    private User getUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
    }

    private Company getCompanyOfUser(Principal principal) {
        User user = getUser(principal);
        return companyRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Doanh nghiệp của bạn chưa tạo hồ sơ"));
    }
}
