package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.JobRequest;
import com.jobportal.backend.dto.response.JobResponse;
import com.jobportal.backend.entity.*;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.repository.specification.JobSpecification;
import com.jobportal.backend.service.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.Principal;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class JobServiceImpl implements JobService {

    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public JobResponse createJob(JobRequest request, Principal principal) {
        Company company = getCompanyOfUser(principal);

        Job job = Job.builder()
                .company(company)
                .title(request.title().trim())
                .description(request.description())
                .requirements(request.requirements())
                .location(request.location() != null ? request.location().trim() : company.getLocation())
                .salaryMin(request.salaryMin())
                .salaryMax(request.salaryMax())
                .isNegotiable(request.isNegotiable() != null ? request.isNegotiable() : false)
                .currency(request.currency() != null ? request.currency() : "VND")
                .jobType(request.jobType())
                .status(request.status() != null ? request.status() : JobStatus.ACTIVE)
                .skills(request.skills())
                .deadline(request.deadline())
                .build();

        Job saved = jobRepository.save(job);
        return JobResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public JobResponse updateJob(UUID jobId, JobRequest request, Principal principal) {
        Company company = getCompanyOfUser(principal);
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tin tuyển dụng"));

        if (!job.getCompany().getId().equals(company.getId())) {
            throw new IllegalArgumentException("Bạn không có quyền chỉnh sửa tin tuyển dụng của công ty khác!");
        }

        job.setTitle(request.title().trim());
        job.setDescription(request.description());
        job.setRequirements(request.requirements());
        job.setLocation(request.location());
        job.setSalaryMin(request.salaryMin());
        job.setSalaryMax(request.salaryMax());
        job.setIsNegotiable(request.isNegotiable());
        job.setCurrency(request.currency());
        job.setJobType(request.jobType());
        if (request.status() != null) job.setStatus(request.status());
        job.setSkills(request.skills());
        job.setDeadline(request.deadline());

        Job updated = jobRepository.save(job);
        return JobResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public void closeJob(UUID jobId, Principal principal) {
        Company company = getCompanyOfUser(principal);
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tin tuyển dụng"));

        if (!job.getCompany().getId().equals(company.getId())) {
            throw new IllegalArgumentException("Bạn không có quyền đóng tin tuyển dụng của công ty khác!");
        }

        job.setStatus(JobStatus.CLOSED);
        jobRepository.save(job);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<JobResponse> getMyCompanyJobs(Principal principal, Pageable pageable) {
        Company company = getCompanyOfUser(principal);
        return jobRepository.findAllByCompanyId(company.getId(), pageable).map(JobResponse::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<JobResponse> searchJobs(String keyword, String location, JobType jobType, Integer minSalary, String skill, Pageable pageable) {
        Specification<Job> spec = JobSpecification.filterPublicJobs(keyword, location, jobType, minSalary, skill);
        return jobRepository.findAll(spec, pageable).map(JobResponse::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public JobResponse getJobDetail(UUID id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tin tuyển dụng"));
        return JobResponse.fromEntity(job);
    }

    private Company getCompanyOfUser(Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalArgumentException("Người dùng không tồn tại"));
        return companyRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Bạn chưa tạo hồ sơ doanh nghiệp! Hãy tạo công ty trước khi đăng tin."));
    }
}