package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.ApplyJobRequest;
import com.jobportal.backend.dto.response.ApplicationResponse;
import com.jobportal.backend.entity.*;
import com.jobportal.backend.repository.ApplicationRepository;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.ApplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.Principal;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;

    @Override
    @Transactional
    public ApplicationResponse applyJob(ApplyJobRequest request, Principal principal) {
        User candidate = getUser(principal);

        Job job = jobRepository.findById(request.jobId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tin tuyển dụng"));

        if (job.getStatus() != JobStatus.ACTIVE) {
            throw new IllegalArgumentException("Tin tuyển dụng này hiện không còn nhận hồ sơ ứng tuyển");
        }

        if (applicationRepository.existsByJobIdAndUserId(job.getId(), candidate.getId())) {
            throw new IllegalArgumentException("Bạn đã nộp hồ sơ ứng tuyển cho vị trí này rồi!");
        }

        Application application = Application.builder()
                .job(job)
                .user(candidate)
                .resumeUrl(request.resumeUrl().trim())
                .coverLetter(request.coverLetter())
                .status(ApplicationStatus.APPLIED)
                .build();

        Application saved = applicationRepository.save(application);
        return ApplicationResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ApplicationResponse> getMyApplications(Principal principal, Pageable pageable) {
        User candidate = getUser(principal);
        return applicationRepository.findAllByUserId(candidate.getId(), pageable).map(ApplicationResponse::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ApplicationResponse> getJobApplications(UUID jobId, Principal principal, Pageable pageable) {
        Company recruiterCompany = getCompanyOfUser(principal);

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tin tuyển dụng"));

        if (!job.getCompany().getId().equals(recruiterCompany.getId())) {
            throw new IllegalArgumentException("Bạn không có quyền xem hồ sơ ứng tuyển của công ty khác!");
        }

        return applicationRepository.findAllByJobId(jobId, pageable).map(ApplicationResponse::fromEntity);
    }

    @Override
    @Transactional
    public ApplicationResponse updateApplicationStatus(UUID applicationId, ApplicationStatus newStatus, Principal principal) {
        Company recruiterCompany = getCompanyOfUser(principal);

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy hồ sơ ứng tuyển"));

        if (!application.getJob().getCompany().getId().equals(recruiterCompany.getId())) {
            throw new IllegalArgumentException("Bạn không có quyền cập nhật trạng thái hồ sơ của công ty khác!");
        }

        application.setStatus(newStatus);
        Application updated = applicationRepository.save(application);
        return ApplicationResponse.fromEntity(updated);
    }

    private User getUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalArgumentException("Người dùng không tồn tại"));
    }

    private Company getCompanyOfUser(Principal principal) {
        User user = getUser(principal);
        return companyRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Doanh nghiệp của bạn chưa tạo hồ sơ"));
    }
}
