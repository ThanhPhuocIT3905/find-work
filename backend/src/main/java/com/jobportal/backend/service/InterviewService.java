package com.jobportal.backend.service;

import com.jobportal.backend.dto.request.InterviewRequest;
import com.jobportal.backend.dto.request.UpdateInterviewStatusRequest;
import com.jobportal.backend.dto.response.InterviewResponse;
import com.jobportal.backend.entity.InterviewStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.security.Principal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface InterviewService {
    Page<InterviewResponse> getInterviews(
            InterviewStatus status, Instant from, Instant to, Principal principal, Pageable pageable);

    InterviewResponse getInterview(UUID id, Principal principal);

    InterviewResponse createInterview(InterviewRequest request, Principal principal);

    InterviewResponse updateInterview(UUID id, InterviewRequest request, Principal principal);

    InterviewResponse updateStatus(UUID id, UpdateInterviewStatusRequest request, Principal principal);

    void deleteInterview(UUID id, Principal principal);

    List<InterviewResponse> getUpcomingInterviews(Principal principal, int limit);

    List<InterviewResponse> getMyCandidateInterviews(Principal principal);
}
