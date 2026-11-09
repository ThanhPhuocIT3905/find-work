package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.response.CandidateSearchResponse;
import com.jobportal.backend.repository.SeekerProfileRepository;
import com.jobportal.backend.service.RecruiterCandidateService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class RecruiterCandidateServiceImpl implements RecruiterCandidateService {

    private final SeekerProfileRepository seekerProfileRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<CandidateSearchResponse> searchCandidates(String keyword, String skill, Pageable pageable) {
        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : "";
        String normalizedSkill = StringUtils.hasText(skill) ? skill.trim() : "";
        return seekerProfileRepository
                .searchCandidates(normalizedKeyword, normalizedSkill, pageable)
                .map(CandidateSearchResponse::fromEntity);
    }
}
