package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.InterviewRequest;
import com.jobportal.backend.dto.request.UpdateInterviewStatusRequest;
import com.jobportal.backend.dto.response.InterviewResponse;
import com.jobportal.backend.entity.*;
import com.jobportal.backend.exception.ForbiddenOperationException;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.ApplicationRepository;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.InterviewRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.EmailNotificationService;
import com.jobportal.backend.service.InterviewService;
import com.jobportal.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InterviewServiceImpl implements InterviewService {

    private static final Instant FAR_FUTURE = Instant.parse("9999-12-31T23:59:59Z");
    private static final DateTimeFormatter VN_DATE_TIME =
            DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy").withZone(ZoneId.of("Asia/Ho_Chi_Minh"));

    private final InterviewRepository interviewRepository;
    private final ApplicationRepository applicationRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final EmailNotificationService emailNotificationService;

    @Override
    @Transactional(readOnly = true)
    public Page<InterviewResponse> getInterviews(
            InterviewStatus status, Instant from, Instant to, Principal principal, Pageable pageable) {
        Company company = getCompanyOfUser(principal);
        return interviewRepository
                .findByCompanyAndFilters(
                        company.getId(),
                        status,
                        from == null ? Instant.EPOCH : from,
                        to == null ? FAR_FUTURE : to,
                        pageable)
                .map(InterviewResponse::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public InterviewResponse getInterview(UUID id, Principal principal) {
        Company company = getCompanyOfUser(principal);
        return interviewRepository.findByIdAndApplicationJobCompanyId(id, company.getId())
                .map(InterviewResponse::fromEntity)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch phỏng vấn"));
    }

    @Override
    @Transactional
    public InterviewResponse createInterview(InterviewRequest request, Principal principal) {
        Company company = getCompanyOfUser(principal);
        User recruiter = getUser(principal);
        Application application = getOwnedApplication(request.applicationId(), company);

        validateRequest(request);
        Interview interview = Interview.builder()
                .application(application)
                .recruiter(recruiter)
                .scheduledAt(request.scheduledAt())
                .durationMinutes(request.durationMinutes() == null ? 60 : request.durationMinutes())
                .mode(request.mode())
                .location(clean(request.location()))
                .meetingLink(clean(request.meetingLink()))
                .interviewerName(clean(request.interviewerName()))
                .notes(clean(request.notes()))
                .status(InterviewStatus.SCHEDULED)
                .result(InterviewResult.PENDING)
                .build();

        // Khi nhà tuyển dụng lên lịch phỏng vấn, tự động chuyển hồ sơ sang trạng thái Hồ sơ phù hợp (SHORTLISTED)
        if (application.getStatus() == ApplicationStatus.APPLIED
                || application.getStatus() == ApplicationStatus.REVIEWING) {
            application.setStatus(ApplicationStatus.SHORTLISTED);
            applicationRepository.save(application);
        }

        Interview saved = interviewRepository.save(interview);
        notifyCandidateInterviewScheduled(saved, false);
        return InterviewResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public InterviewResponse updateInterview(UUID id, InterviewRequest request, Principal principal) {
        Company company = getCompanyOfUser(principal);
        Interview interview = interviewRepository.findByIdAndApplicationJobCompanyId(id, company.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch phỏng vấn"));

        Application application = getOwnedApplication(request.applicationId(), company);
        validateRequest(request);

        interview.setApplication(application);
        interview.setScheduledAt(request.scheduledAt());
        interview.setDurationMinutes(request.durationMinutes() == null ? 60 : request.durationMinutes());
        interview.setMode(request.mode());
        interview.setLocation(clean(request.location()));
        interview.setMeetingLink(clean(request.meetingLink()));
        interview.setInterviewerName(clean(request.interviewerName()));
        interview.setNotes(clean(request.notes()));

        Interview saved = interviewRepository.save(interview);
        notifyCandidateInterviewScheduled(saved, true);
        return InterviewResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public InterviewResponse updateStatus(UUID id, UpdateInterviewStatusRequest request, Principal principal) {
        Company company = getCompanyOfUser(principal);
        Interview interview = interviewRepository.findByIdAndApplicationJobCompanyId(id, company.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch phỏng vấn"));

        interview.setStatus(request.status());
        if (request.result() != null) {
            interview.setResult(request.result());
        }
        if (request.status() == InterviewStatus.COMPLETED && interview.getResult() == null) {
            interview.setResult(InterviewResult.PENDING);
        }
        Interview saved = interviewRepository.save(interview);
        notifyCandidateInterviewStatus(saved);
        return InterviewResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public void deleteInterview(UUID id, Principal principal) {
        Company company = getCompanyOfUser(principal);
        Interview interview = interviewRepository.findByIdAndApplicationJobCompanyId(id, company.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch phỏng vấn"));
        interviewRepository.delete(interview);
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterviewResponse> getUpcomingInterviews(Principal principal, int limit) {
        Company company = getCompanyOfUser(principal);
        int safeLimit = Math.min(Math.max(limit, 1), 20);
        return interviewRepository
                .findByCompanyAndFilters(
                        company.getId(),
                        InterviewStatus.SCHEDULED,
                        Instant.now(),
                        FAR_FUTURE,
                        PageRequest.of(0, safeLimit))
                .stream()
                .map(InterviewResponse::fromEntity)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterviewResponse> getMyCandidateInterviews(Principal principal) {
        User candidate = getUser(principal);
        return interviewRepository.findByApplicationUserIdOrderByScheduledAtAsc(candidate.getId())
                .stream()
                .map(InterviewResponse::fromEntity)
                .toList();
    }

    private void notifyCandidateInterviewScheduled(Interview interview, boolean isUpdate) {
        var app = interview.getApplication();
        var candidate = app.getUser();
        var job = app.getJob();
        var company = job.getCompany();

        String timeStr = VN_DATE_TIME.format(interview.getScheduledAt());
        String modeStr = interview.getMode() == InterviewMode.ONLINE ? "Trực tuyến" : "Trực tiếp";
        String place = interview.getMode() == InterviewMode.ONLINE
                ? (StringUtils.hasText(interview.getMeetingLink()) ? interview.getMeetingLink() : "Phòng họp trực tuyến")
                : (StringUtils.hasText(interview.getLocation()) ? interview.getLocation() : company.getLocation());

        String title = isUpdate
                ? "Cập nhật lịch phỏng vấn: " + job.getTitle()
                : "Thư mời phỏng vấn: " + job.getTitle();
        String message = company.getName() + " đã " + (isUpdate ? "cập nhật lịch" : "lên lịch")
                + " phỏng vấn vị trí \"" + job.getTitle() + "\" vào lúc " + timeStr
                + " (" + modeStr + " — " + (place != null ? place : "Chi tiết trong đơn") + ").";

        notificationService.notifyUser(
                candidate,
                isUpdate ? NotificationType.INTERVIEW_UPDATED : NotificationType.INTERVIEW_SCHEDULED,
                title,
                message,
                "/candidate/applications",
                false
        );
        if (company.getUser() != null) {
            notificationService.notifyUser(
                    company.getUser(),
                    isUpdate ? NotificationType.INTERVIEW_UPDATED : NotificationType.INTERVIEW_SCHEDULED,
                    (isUpdate ? "Đã cập nhật lịch PV: " : "Đã lên lịch PV: ") + candidate.getFullName(),
                    "Phỏng vấn vị trí \"" + job.getTitle() + "\" với ứng viên " + candidate.getFullName()
                            + " vào lúc " + timeStr + " (" + modeStr + " — "
                            + (place != null ? place : "Chi tiết trong lịch") + ").",
                    "/recruiter/interviews",
                    false
            );
        }
        emailNotificationService.sendInterviewScheduledEmail(interview, isUpdate);
    }

    private void notifyCandidateInterviewStatus(Interview interview) {
        var app = interview.getApplication();
        var candidate = app.getUser();
        var job = app.getJob();
        var company = job.getCompany();
        String timeStr = VN_DATE_TIME.format(interview.getScheduledAt());

        if (interview.getStatus() == InterviewStatus.CANCELLED) {
            notificationService.notifyUser(
                    candidate,
                    NotificationType.INTERVIEW_CANCELLED,
                    "Lịch phỏng vấn đã hủy: " + job.getTitle(),
                    "Buổi phỏng vấn vị trí \"" + job.getTitle() + "\" tại " + company.getName()
                            + " (dự kiến " + timeStr + ") đã được nhà tuyển dụng hủy.",
                    "/candidate/applications",
                    true
            );
        } else if (interview.getStatus() == InterviewStatus.COMPLETED) {
            String resultText = switch (interview.getResult() == null ? InterviewResult.PENDING : interview.getResult()) {
                case PASS -> "Đạt phỏng vấn";
                case FAIL -> "Chưa phù hợp";
                case PENDING -> "Đã hoàn thành buổi phỏng vấn (đang chờ đánh giá cuối cùng)";
            };
            notificationService.notifyUser(
                    candidate,
                    NotificationType.INTERVIEW_COMPLETED,
                    "Cập nhật phỏng vấn: " + job.getTitle(),
                    "Buổi phỏng vấn vị trí \"" + job.getTitle() + "\" tại " + company.getName()
                            + " đã được ghi nhận: " + resultText + ".",
                    "/candidate/applications",
                    true
            );
        }
    }

    private Application getOwnedApplication(UUID applicationId, Company company) {
        return applicationRepository.findByIdAndJobCompanyId(applicationId, company.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ ứng tuyển"));
    }

    private void validateRequest(InterviewRequest request) {
        if (request.scheduledAt() == null) {
            throw new IllegalArgumentException("Vui lòng chọn thời gian phỏng vấn");
        }
        if (request.durationMinutes() != null
                && (request.durationMinutes() < 15 || request.durationMinutes() > 480)) {
            throw new IllegalArgumentException("Thời lượng phỏng vấn phải từ 15 đến 480 phút");
        }
        if (request.mode() == InterviewMode.ONLINE && !StringUtils.hasText(request.meetingLink())) {
            throw new IllegalArgumentException("Phỏng vấn trực tuyến cần có link họp");
        }
        if (request.mode() == InterviewMode.ONSITE && !StringUtils.hasText(request.location())) {
            throw new IllegalArgumentException("Phỏng vấn trực tiếp cần có địa điểm");
        }
    }

    private String clean(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    private User getUser(Principal principal) {
        if (principal == null) {
            throw new ResourceNotFoundException("Người dùng không tồn tại");
        }
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
    }

    private Company getCompanyOfUser(Principal principal) {
        User user = getUser(principal);
        return companyRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Doanh nghiệp của bạn chưa tạo hồ sơ"));
    }
}
