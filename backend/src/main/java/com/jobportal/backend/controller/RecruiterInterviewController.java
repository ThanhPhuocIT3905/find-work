package com.jobportal.backend.controller;

import com.jobportal.backend.dto.request.InterviewRequest;
import com.jobportal.backend.dto.request.UpdateInterviewStatusRequest;
import com.jobportal.backend.dto.response.InterviewResponse;
import com.jobportal.backend.entity.InterviewStatus;
import com.jobportal.backend.service.InterviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/recruiter/interviews")
@RequiredArgsConstructor
public class RecruiterInterviewController {

    private final InterviewService interviewService;

    @GetMapping
    public ResponseEntity<Page<InterviewResponse>> getInterviews(
            @RequestParam(required = false) InterviewStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant to,
            Principal principal,
            @PageableDefault(size = 10, sort = "scheduledAt", direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ResponseEntity.ok(interviewService.getInterviews(status, from, to, principal, pageable));
    }

    @GetMapping("/upcoming")
    public ResponseEntity<List<InterviewResponse>> getUpcoming(
            @RequestParam(defaultValue = "5") int limit,
            Principal principal
    ) {
        return ResponseEntity.ok(interviewService.getUpcomingInterviews(principal, limit));
    }

    @GetMapping("/{id}")
    public ResponseEntity<InterviewResponse> getInterview(
            @PathVariable UUID id,
            Principal principal
    ) {
        return ResponseEntity.ok(interviewService.getInterview(id, principal));
    }

    @PostMapping
    public ResponseEntity<InterviewResponse> createInterview(
            @Valid @RequestBody InterviewRequest request,
            Principal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(interviewService.createInterview(request, principal));
    }

    @PutMapping("/{id}")
    public ResponseEntity<InterviewResponse> updateInterview(
            @PathVariable UUID id,
            @Valid @RequestBody InterviewRequest request,
            Principal principal
    ) {
        return ResponseEntity.ok(interviewService.updateInterview(id, request, principal));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<InterviewResponse> updateStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateInterviewStatusRequest request,
            Principal principal
    ) {
        return ResponseEntity.ok(interviewService.updateStatus(id, request, principal));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteInterview(
            @PathVariable UUID id,
            Principal principal
    ) {
        interviewService.deleteInterview(id, principal);
        return ResponseEntity.noContent().build();
    }
}
