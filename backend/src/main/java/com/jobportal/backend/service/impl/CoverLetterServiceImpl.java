package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.CoverLetterCreateRequest;
import com.jobportal.backend.dto.request.CoverLetterUpdateRequest;
import com.jobportal.backend.dto.response.CoverLetterResponse;
import com.jobportal.backend.entity.CoverLetter;
import com.jobportal.backend.entity.Job;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.CoverLetterRepository;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.CoverLetterService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class CoverLetterServiceImpl implements CoverLetterService {

    private final CoverLetterRepository coverLetterRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;

    @Override
    @Transactional
    public CoverLetterResponse createCoverLetter(UUID userId, CoverLetterCreateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));

        Job job = null;
        if (request.jobId() != null) {
            job = jobRepository.findById(request.jobId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy công việc"));
        }

        String language = StringUtils.hasText(request.language()) ? request.language() : "vi";
        String style = StringUtils.hasText(request.style()) ? request.style() : "professional";
        String length = StringUtils.hasText(request.length()) ? request.length() : "standard";
        String status = StringUtils.hasText(request.status()) ? request.status() : "DRAFT";

        CoverLetter cl = CoverLetter.builder()
                .userId(userId)
                .job(job)
                .title(request.title())
                .position(request.position())
                .companyName(request.companyName())
                .content(request.content())
                .language(language)
                .style(style)
                .length(length)
                .version(1)
                .status(CoverLetter.CoverLetterStatus.valueOf(status.toUpperCase()))
                .build();

        CoverLetter saved = coverLetterRepository.save(cl);
        return CoverLetterResponse.fromEntity(saved);
    }

    @Override
    public Page<CoverLetterResponse> getCoverLetters(UUID userId, Pageable pageable, String keyword) {
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));

        if (StringUtils.hasText(keyword)) {
            return coverLetterRepository.findByUserAndFilters(userId, keyword, pageable)
                    .map(CoverLetterResponse::fromEntity);
        }
        return coverLetterRepository.findAllByUserIdOrderByUpdatedAtDesc(userId, pageable)
                .map(CoverLetterResponse::fromEntity);
    }

    @Override
    public CoverLetterResponse getCoverLetter(UUID id, UUID userId) {
        CoverLetter cl = coverLetterRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thư xin việc"));
        return CoverLetterResponse.fromEntity(cl);
    }

    @Override
    @Transactional
    public CoverLetterResponse updateCoverLetter(UUID id, UUID userId, CoverLetterUpdateRequest request) {
        CoverLetter cl = coverLetterRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thư xin việc"));

        Job job = null;
        if (request.jobId() != null) {
            job = jobRepository.findById(request.jobId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy công việc"));
        }

        cl.setJob(job);
        cl.setTitle(request.title());
        cl.setPosition(request.position());
        cl.setCompanyName(request.companyName());
        cl.setContent(request.content());
        cl.setLanguage(StringUtils.hasText(request.language()) ? request.language() : cl.getLanguage());
        cl.setStyle(StringUtils.hasText(request.style()) ? request.style() : cl.getStyle());
        cl.setLength(StringUtils.hasText(request.length()) ? request.length() : cl.getLength());
        cl.setStatus(StringUtils.hasText(request.status())
                ? CoverLetter.CoverLetterStatus.valueOf(request.status().toUpperCase())
                : cl.getStatus());
        cl.setVersion(cl.getVersion() + 1);

        CoverLetter saved = coverLetterRepository.save(cl);
        return CoverLetterResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public void deleteCoverLetter(UUID id, UUID userId) {
        if (!coverLetterRepository.existsByIdAndUserId(id, userId)) {
            throw new ResourceNotFoundException("Không tìm thấy thư xin việc");
        }
        coverLetterRepository.deleteByIdAndUserId(id, userId);
    }

    @Override
    @Transactional
    public CoverLetterResponse duplicateCoverLetter(UUID id, UUID userId) {
        CoverLetter original = coverLetterRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thư xin việc"));

        CoverLetter copy = CoverLetter.builder()
                .userId(userId)
                .job(original.getJob())
                .title(original.getTitle() + " (Bản sao)")
                .position(original.getPosition())
                .companyName(original.getCompanyName())
                .content(original.getContent())
                .language(original.getLanguage())
                .style(original.getStyle())
                .length(original.getLength())
                .version(1)
                .status(CoverLetter.CoverLetterStatus.DRAFT)
                .build();

        CoverLetter saved = coverLetterRepository.save(copy);
        return CoverLetterResponse.fromEntity(saved);
    }
}
