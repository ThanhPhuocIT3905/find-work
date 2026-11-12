package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.JobRequest;
import com.jobportal.backend.dto.response.CategoryResponse;
import com.jobportal.backend.dto.response.JobResponse;
import com.jobportal.backend.dto.response.PublicStatsResponse;
import com.jobportal.backend.entity.*;
import com.jobportal.backend.exception.ForbiddenOperationException;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.ApplicationRepository;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.repository.specification.JobSpecification;
import com.jobportal.backend.service.JobService;
import com.jobportal.backend.service.NotificationService;
import com.jobportal.backend.util.JobCategories;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class JobServiceImpl implements JobService {

    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public JobResponse createJob(JobRequest request, Principal principal) {
        Company company = getCompanyOfUser(principal);
        validateSalary(request);
        validateDeadline(request.deadline(), true);

        JobStatus status = request.status() == null ? JobStatus.ACTIVE : request.status();
        if (status != JobStatus.ACTIVE && status != JobStatus.DRAFT) {
            status = JobStatus.ACTIVE;
        }

        Job job = Job.builder()
                .company(company)
                .title(request.title().trim())
                .description(request.description().trim())
                .requirements(trimToNull(request.requirements()))
                .benefits(trimToNull(request.benefits()))
                .experience(trimToNull(request.experience()))
                .level(trimToNull(request.level()))
                .education(trimToNull(request.education()))
                .quantity(normalizeQuantity(request.quantity()))
                .workMode(trimToNull(request.workMode()))
                .location(StringUtils.hasText(request.location()) ? request.location().trim() : company.getLocation())
                .category(normalizeCategory(request.category()))
                .salaryMin(request.isNegotiable() != null && request.isNegotiable() ? null : request.salaryMin())
                .salaryMax(request.isNegotiable() != null && request.isNegotiable() ? null : request.salaryMax())
                .isNegotiable(request.isNegotiable() != null ? request.isNegotiable() : false)
                .currency(StringUtils.hasText(request.currency()) ? request.currency().trim().toUpperCase() : "VND")
                .jobType(request.jobType())
                .status(status)
                .skills(normalizeSkills(request.skills()))
                .deadline(request.deadline())
                .build();

        Job saved = jobRepository.save(job);
        if (saved.getStatus() == JobStatus.ACTIVE) {
            notificationService.notifyAllAdmins(
                    NotificationType.JOB_STATUS_CHANGED,
                    "Tin tuyển dụng mới: " + saved.getTitle(),
                    "Doanh nghiệp \"" + company.getName() + "\" vừa đăng tin tuyển dụng mới: \"" + saved.getTitle() + "\".",
                    "/admin/jobs"
            );
        }
        return JobResponse.fromEntity(saved, 0L);
    }

    @Override
    @Transactional
    public JobResponse updateJob(UUID jobId, JobRequest request, Principal principal) {
        Company company = getCompanyOfUser(principal);
        Job job = getOwnedJob(jobId, company);
        validateSalary(request);
        validateDeadline(request.deadline(), false);

        job.setTitle(request.title().trim());
        job.setDescription(request.description().trim());
        job.setRequirements(trimToNull(request.requirements()));
        job.setBenefits(trimToNull(request.benefits()));
        job.setExperience(trimToNull(request.experience()));
        job.setLevel(trimToNull(request.level()));
        job.setEducation(trimToNull(request.education()));
        job.setQuantity(normalizeQuantity(request.quantity()));
        job.setWorkMode(trimToNull(request.workMode()));
        job.setLocation(trimToNull(request.location()));
        job.setCategory(normalizeCategory(request.category()));
        boolean negotiable = request.isNegotiable() != null
                ? request.isNegotiable()
                : Boolean.TRUE.equals(job.getIsNegotiable());
        job.setSalaryMin(negotiable ? null : request.salaryMin());
        job.setSalaryMax(negotiable ? null : request.salaryMax());
        job.setIsNegotiable(negotiable);
        job.setCurrency(StringUtils.hasText(request.currency())
                ? request.currency().trim().toUpperCase()
                : (StringUtils.hasText(job.getCurrency()) ? job.getCurrency() : "VND"));
        job.setJobType(request.jobType());
        job.setSkills(normalizeSkills(request.skills()));
        job.setDeadline(request.deadline());

        if (request.status() != null) {
            job.setStatus(request.status());
        }
        if (job.getStatus() == JobStatus.ACTIVE && isExpired(request.deadline())) {
            job.setStatus(JobStatus.EXPIRED);
        }

        Job updated = jobRepository.save(job);
        return JobResponse.fromEntity(updated, applicationRepository.countByJobId(updated.getId()));
    }

    @Override
    @Transactional
    public void closeJob(UUID jobId, Principal principal) {
        Company company = getCompanyOfUser(principal);
        Job job = getOwnedJob(jobId, company);
        job.setStatus(JobStatus.CLOSED);
        jobRepository.save(job);
    }

    @Override
    @Transactional
    public JobResponse updateJobStatus(UUID jobId, JobStatus status, Principal principal) {
        Company company = getCompanyOfUser(principal);
        Job job = getOwnedJob(jobId, company);

        if (status == null) {
            throw new IllegalArgumentException("Trạng thái tin tuyển dụng không được để trống");
        }
        if (status == JobStatus.EXPIRED) {
            throw new IllegalArgumentException("Không thể đặt thủ công trạng thái Hết hạn. Hãy cập nhật hạn nộp.");
        }
        if (status == JobStatus.ACTIVE && isExpired(job.getDeadline())) {
            throw new IllegalArgumentException("Tin tuyển dụng đã quá hạn nộp. Vui lòng cập nhật hạn nộp mới trước khi mở lại.");
        }

        job.setStatus(status);
        Job saved = jobRepository.save(job);
        return JobResponse.fromEntity(saved, applicationRepository.countByJobId(saved.getId()));
    }

    @Override
    @Transactional
    public void deleteJob(UUID jobId, Principal principal) {
        Company company = getCompanyOfUser(principal);
        Job job = getOwnedJob(jobId, company);

        long applicationCount = applicationRepository.countByJobId(jobId);
        if (applicationCount > 0) {
            throw new IllegalArgumentException(
                    "Không thể xóa tin tuyển dụng đã có " + applicationCount
                            + " hồ sơ ứng tuyển. Hãy đóng tin thay vì xóa."
            );
        }

        jobRepository.delete(job);
    }

    @Override
    @Transactional(readOnly = true)
    public JobResponse getMyJob(UUID jobId, Principal principal) {
        Company company = getCompanyOfUser(principal);
        Job job = getOwnedJob(jobId, company);
        return JobResponse.fromEntity(job, applicationRepository.countByJobId(jobId));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<JobResponse> getMyCompanyJobs(
            Principal principal, JobStatus status, String keyword, Pageable pageable) {
        Company company = getCompanyOfUser(principal);
        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : "";

        return jobRepository
                .findByCompanyAndFilters(company.getId(), status, normalizedKeyword, pageable)
                .map(job -> JobResponse.fromEntity(job, applicationRepository.countByJobId(job.getId())));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<JobResponse> searchJobs(
            String keyword, String location, String category, JobType jobType, Integer minSalary, String skill,
            UUID companyId, Pageable pageable) {
        Specification<Job> spec = JobSpecification.filterPublicJobs(
                keyword, location, category, jobType, minSalary, skill, companyId);
        return jobRepository.findAll(spec, sortSalaryNullsLast(pageable)).map(JobResponse::fromEntity);
    }

    /**
     * Tin thỏa thuận không có salaryMax; PostgreSQL mặc định đẩy NULL lên đầu khi
     * sắp xếp giảm dần, khiến "Lương cao nhất" hiển thị sai. Đưa các tin đó xuống cuối.
     */
    private Pageable sortSalaryNullsLast(Pageable pageable) {
        boolean hasSalarySort = pageable.getSort().stream()
                .anyMatch(order -> "salaryMax".equals(order.getProperty()));
        if (!hasSalarySort) {
            return pageable;
        }
        Sort sorted = Sort.by(pageable.getSort().stream()
                .map(order -> "salaryMax".equals(order.getProperty()) ? order.nullsLast() : order)
                .toList());
        return PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), sorted);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getCategories() {
        Map<String, Long> counts = new HashMap<>();
        for (Object[] row : jobRepository.countActiveJobsByCategory(JobStatus.ACTIVE, Instant.now())) {
            String name = row[0] == null ? JobCategories.OTHER : row[0].toString().trim();
            if (!StringUtils.hasText(name)) {
                name = JobCategories.OTHER;
            }
            long count = row[1] == null ? 0L : ((Number) row[1]).longValue();
            counts.merge(name, count, Long::sum);
        }

        long total = counts.values().stream().mapToLong(Long::longValue).sum();
        long known = 0L;
        List<CategoryResponse> result = new ArrayList<>();
        for (String name : JobCategories.ALL) {
            if (JobCategories.OTHER.equals(name)) {
                continue;
            }
            long count = counts.getOrDefault(name, 0L);
            known += count;
            result.add(new CategoryResponse(name, count));
        }
        result.add(new CategoryResponse(JobCategories.OTHER, Math.max(0L, total - known)));
        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public JobResponse getJobDetail(UUID id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tuyển dụng"));

        // Tin nháp chỉ hiển thị cho chủ doanh nghiệp hoặc Admin
        if (job.getStatus() == JobStatus.DRAFT && !canViewDraft(job)) {
            throw new ResourceNotFoundException("Không tìm thấy tin tuyển dụng");
        }

        return JobResponse.fromEntity(job, applicationRepository.countByJobId(id));
    }

    @Override
    @Transactional(readOnly = true)
    public PublicStatsResponse getPublicStats() {
        long totalJobs = jobRepository.count();
        long totalActiveJobs = jobRepository.countByStatus(JobStatus.ACTIVE);
        long totalCompanies = companyRepository.count();
        long totalCandidates = userRepository.countByRole(Role.ROLE_CANDIDATE);
        long totalApplications = applicationRepository.count();
        return new PublicStatsResponse(
                totalJobs,
                totalActiveJobs,
                totalCompanies,
                totalCandidates,
                totalApplications
        );
    }

    private boolean canViewDraft(Job job) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null
                || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            return false;
        }

        return userRepository.findByEmail(authentication.getName())
                .map(user -> {
                    if (user.getRole() == Role.ROLE_ADMIN) {
                        return true;
                    }
                    return companyRepository.findByUserId(user.getId())
                            .map(company -> company.getId().equals(job.getCompany().getId()))
                            .orElse(false);
                })
                .orElse(false);
    }

    private Job getOwnedJob(UUID jobId, Company company) {        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tuyển dụng"));

        if (!job.getCompany().getId().equals(company.getId())) {
            throw new ForbiddenOperationException("Bạn không có quyền thao tác trên tin tuyển dụng của công ty khác");
        }
        return job;
    }

    private void validateSalary(JobRequest request) {
        boolean negotiable = request.isNegotiable() != null && request.isNegotiable();
        if (negotiable) {
            return;
        }
        Integer min = request.salaryMin();
        Integer max = request.salaryMax();

        if (min != null && min < 0) {
            throw new IllegalArgumentException("Mức lương tối thiểu không được là số âm");
        }
        if (max != null && max < 0) {
            throw new IllegalArgumentException("Mức lương tối đa không được là số âm");
        }
        if (min != null && max != null && min > max) {
            throw new IllegalArgumentException("Mức lương tối thiểu không được lớn hơn mức lương tối đa");
        }
    }

    private void validateDeadline(Instant deadline, boolean creating) {
        if (creating && deadline != null && deadline.isBefore(Instant.now())) {
            throw new IllegalArgumentException("Hạn nộp hồ sơ phải ở trong tương lai");
        }
    }

    private boolean isExpired(Instant deadline) {
        return deadline != null && deadline.isBefore(Instant.now());
    }

    private Integer normalizeQuantity(Integer quantity) {
        if (quantity == null) {
            return null;
        }
        if (quantity <= 0) {
            throw new IllegalArgumentException("Số lượng tuyển phải lớn hơn 0");
        }
        return quantity;
    }

    private String trimToNull(String value) {
        if (!StringUtils.hasText(value)) {
            return null;
        }
        return value.trim();
    }

    private String normalizeCategory(String value) {
        if (!StringUtils.hasText(value)) {
            return null;
        }
        String trimmed = value.trim();
        return JobCategories.ALL.contains(trimmed) ? trimmed : JobCategories.OTHER;
    }

    private List<String> normalizeSkills(List<String> skills) {
        if (skills == null || skills.isEmpty()) {
            return new ArrayList<>();
        }
        LinkedHashSet<String> unique = new LinkedHashSet<>();
        for (String skill : skills) {
            if (StringUtils.hasText(skill)) {
                unique.add(skill.trim());
            }
            if (unique.size() >= 30) {
                break;
            }
        }
        return new ArrayList<>(unique);
    }

    private Company getCompanyOfUser(Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
        return companyRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Bạn chưa tạo hồ sơ doanh nghiệp! Hãy tạo công ty trước khi đăng tin."));
    }
}
