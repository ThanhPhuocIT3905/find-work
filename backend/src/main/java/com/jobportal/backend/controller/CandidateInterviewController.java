package com.jobportal.backend.controller;

import com.jobportal.backend.dto.response.InterviewResponse;
import com.jobportal.backend.service.InterviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/candidate/interviews")
@RequiredArgsConstructor
public class CandidateInterviewController {

    private final InterviewService interviewService;

    @GetMapping
    public ResponseEntity<List<InterviewResponse>> getMyInterviews(Principal principal) {
        return ResponseEntity.ok(interviewService.getMyCandidateInterviews(principal));
    }
}
