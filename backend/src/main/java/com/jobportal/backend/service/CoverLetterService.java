package com.jobportal.backend.service;

import com.jobportal.backend.dto.request.CoverLetterCreateRequest;
import com.jobportal.backend.dto.request.CoverLetterUpdateRequest;
import com.jobportal.backend.dto.response.CoverLetterResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface CoverLetterService {

    CoverLetterResponse createCoverLetter(UUID userId, CoverLetterCreateRequest request);

    Page<CoverLetterResponse> getCoverLetters(UUID userId, Pageable pageable, String keyword);

    CoverLetterResponse getCoverLetter(UUID id, UUID userId);

    CoverLetterResponse updateCoverLetter(UUID id, UUID userId, CoverLetterUpdateRequest request);

    void deleteCoverLetter(UUID id, UUID userId);

    CoverLetterResponse duplicateCoverLetter(UUID id, UUID userId);
}
