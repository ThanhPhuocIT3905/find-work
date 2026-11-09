package com.jobportal.backend.controller;

import com.jobportal.backend.dto.response.CandidateSearchResponse;
import com.jobportal.backend.service.RecruiterCandidateService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/recruiter/candidates")
@RequiredArgsConstructor
public class RecruiterCandidateController {

    private final RecruiterCandidateService candidateService;

    @GetMapping
    public ResponseEntity<Page<CandidateSearchResponse>> searchCandidates(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String skill,
            @PageableDefault(size = 12) Pageable pageable
    ) {
        return ResponseEntity.ok(candidateService.searchCandidates(keyword, skill, pageable));
    }
}
