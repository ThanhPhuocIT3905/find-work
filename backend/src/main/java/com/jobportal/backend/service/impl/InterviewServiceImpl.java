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
import com.jobportal.backend.service.InterviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InterviewServiceImpl implements InterviewService {

    private static final Instant FAR_FUTURE = Instant.parse("9999-12-31T23:59:59Z");

    private final InterviewRepository interviewRepository;
    private final ApplicationRepository applicationRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;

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

        return InterviewResponse.fromEntity(interviewRepository.save(interview));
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

        return InterviewResponse.fromEntity(interviewRepository.save(interview));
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
        return InterviewResponse.fromEntity(interviewRepository.save(interview));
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
