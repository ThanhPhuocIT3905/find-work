package com.jobportal.backend.service;

import com.jobportal.backend.dto.response.CandidateSearchResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface RecruiterCandidateService {
    Page<CandidateSearchResponse> searchCandidates(String keyword, String skill, Pageable pageable);
}
