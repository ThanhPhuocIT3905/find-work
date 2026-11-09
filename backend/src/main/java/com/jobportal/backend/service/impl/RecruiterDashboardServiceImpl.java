package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.response.*;
import com.jobportal.backend.entity.*;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.*;
import com.jobportal.backend.service.RecruiterDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.Principal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecruiterDashboardServiceImpl implements RecruiterDashboardService {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;

    @Override
    @Transactional(readOnly = true)
    public RecruiterDashboardResponse getDashboard(Principal principal, int days) {
        Company company = getCompanyOfUser(principal);
        int safeDays = Math.min(Math.max(days, 7), 365);
        Instant now = Instant.now();

        List<Job> jobs = jobRepository.findAllByCompanyId(company.getId());
        List<Application> applications =
                applicationRepository.findAllByJobCompanyIdOrderByAppliedAtDesc(company.getId());

        Map<ApplicationStatus, Long> statusCounts = applications.stream()
                .collect(Collectors.groupingBy(Application::getStatus, Collectors.counting()));

        long activeJobs = jobs.stream().filter(j -> j.getStatus() == JobStatus.ACTIVE).count();
        long draftJobs = jobs.stream().filter(j -> j.getStatus() == JobStatus.DRAFT).count();
        long closedJobs = jobs.stream()
                .filter(j -> j.getStatus() == JobStatus.CLOSED || j.getStatus() == JobStatus.EXPIRED)
                .count();

        RecruiterDashboardStats stats = new RecruiterDashboardStats(
                jobs.size(),
                activeJobs,
                draftJobs,
                closedJobs,
                applications.size(),
                statusCounts.getOrDefault(ApplicationStatus.APPLIED, 0L),
                statusCounts.getOrDefault(ApplicationStatus.REVIEWING, 0L),
                statusCounts.getOrDefault(ApplicationStatus.SHORTLISTED, 0L),
                statusCounts.getOrDefault(ApplicationStatus.ACCEPTED, 0L),
                statusCounts.getOrDefault(ApplicationStatus.REJECTED, 0L)
        );

        List<ApplicationResponse> recentApplications = applications.stream()
                .limit(8)
                .map(ApplicationResponse::fromEntity)
                .toList();

        Map<UUID, Long> applicationsByJob = applications.stream()
                .collect(Collectors.groupingBy(a -> a.getJob().getId(), Collectors.counting()));

        List<JobPerformance> topJobs = jobs.stream()
                .map(job -> toJobPerformance(job, applicationsByJob.getOrDefault(job.getId(), 0L)))
                .sorted(Comparator.comparingLong(JobPerformance::applications).reversed()
                        .thenComparing(JobPerformance::createdAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .toList();

        Instant expiryLimit = now.plus(14, ChronoUnit.DAYS);
        List<JobPerformance> expiringJobs = jobs.stream()
                .filter(job -> job.getStatus() == JobStatus.ACTIVE)
                .filter(job -> job.getDeadline() != null
                        && !job.getDeadline().isBefore(now)
                        && job.getDeadline().isBefore(expiryLimit))
                .sorted(Comparator.comparing(Job::getDeadline))
                .limit(5)
                .map(job -> toJobPerformance(job, applicationsByJob.getOrDefault(job.getId(), 0L)))
                .toList();

        List<TrendPoint> trend = buildTrend(applications, safeDays, now);

        List<InterviewResponse> upcomingInterviews = interviewRepository
                .findTop5ByApplicationJobCompanyIdAndStatusAndScheduledAtAfterOrderByScheduledAtAsc(
                        company.getId(), InterviewStatus.SCHEDULED, now)
                .stream()
                .map(InterviewResponse::fromEntity)
                .toList();

        return new RecruiterDashboardResponse(
                CompanyResponse.fromEntity(company),
                stats,
                recentApplications,
                topJobs,
                expiringJobs,
                trend,
                upcomingInterviews,
                safeDays
        );
    }

    private List<TrendPoint> buildTrend(List<Application> applications, int days, Instant now) {
        ZoneId zone = ZoneId.systemDefault();
        LocalDate today = now.atZone(zone).toLocalDate();
        LocalDate start = today.minusDays(days - 1L);

        Map<LocalDate, Long> counts = applications.stream()
                .filter(a -> a.getAppliedAt() != null)
                .map(a -> a.getAppliedAt().atZone(zone).toLocalDate())
                .filter(date -> !date.isBefore(start) && !date.isAfter(today))
                .collect(Collectors.groupingBy(date -> date, Collectors.counting()));

        List<TrendPoint> points = new ArrayList<>(days);
        for (int i = 0; i < days; i++) {
            LocalDate date = start.plusDays(i);
            points.add(new TrendPoint(date.toString(), counts.getOrDefault(date, 0L)));
        }
        return points;
    }

    private JobPerformance toJobPerformance(Job job, long applications) {
        return new JobPerformance(
                job.getId(),
                job.getTitle(),
                job.getStatus(),
                applications,
                job.getDeadline(),
                job.getCreatedAt()
        );
    }

    private Company getCompanyOfUser(Principal principal) {
        if (principal == null) {
            throw new ResourceNotFoundException("Người dùng không tồn tại");
        }
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
        return companyRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Doanh nghiệp của bạn chưa tạo hồ sơ"));
    }
}
