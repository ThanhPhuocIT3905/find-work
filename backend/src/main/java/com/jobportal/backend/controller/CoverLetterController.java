package com.jobportal.backend.controller;

import com.jobportal.backend.dto.request.CoverLetterCreateRequest;
import com.jobportal.backend.dto.request.CoverLetterUpdateRequest;
import com.jobportal.backend.dto.response.CoverLetterResponse;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.CoverLetterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.security.Principal;
import java.util.UUID;

@RestController
@RequestMapping("/api/candidate/cover-letters")
@RequiredArgsConstructor
public class CoverLetterController {

    private final CoverLetterService coverLetterService;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<CoverLetterResponse> createCoverLetter(
            Principal principal,
            @Valid @RequestBody CoverLetterCreateRequest request) {

        UUID userId = currentUserId(principal);
        CoverLetterResponse response = coverLetterService.createCoverLetter(userId, request);

        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.id())
                .toUri();

        return ResponseEntity.created(location).body(response);
    }

    @GetMapping
    public ResponseEntity<Page<CoverLetterResponse>> getCoverLetters(
            Principal principal,
            Pageable pageable,
            @RequestParam(required = false) String keyword) {

        UUID userId = currentUserId(principal);
        Pageable sorted = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(),
                Sort.by(Sort.Direction.DESC, "updatedAt"));
        Page<CoverLetterResponse> page = coverLetterService.getCoverLetters(userId, sorted, keyword);
        return ResponseEntity.ok(page);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CoverLetterResponse> getCoverLetter(
            Principal principal,
            @PathVariable UUID id) {

        UUID userId = currentUserId(principal);
        CoverLetterResponse response = coverLetterService.getCoverLetter(id, userId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CoverLetterResponse> updateCoverLetter(
            Principal principal,
            @PathVariable UUID id,
            @Valid @RequestBody CoverLetterUpdateRequest request) {

        UUID userId = currentUserId(principal);
        CoverLetterResponse response = coverLetterService.updateCoverLetter(id, userId, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCoverLetter(
            Principal principal,
            @PathVariable UUID id) {

        UUID userId = currentUserId(principal);
        coverLetterService.deleteCoverLetter(id, userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/duplicate")
    public ResponseEntity<CoverLetterResponse> duplicateCoverLetter(
            Principal principal,
            @PathVariable UUID id) {

        UUID userId = currentUserId(principal);
        CoverLetterResponse response = coverLetterService.duplicateCoverLetter(id, userId);
        return ResponseEntity.ok(response);
    }

    /**
     * JWT lưu email ở subject (principal name), không phải UUID. Vì vậy cần tra
     * người dùng theo email rồi lấy id thay vì parse trực tiếp principal name.
     */
    private UUID currentUserId(Principal principal) {
        if (principal == null) {
            throw new ResourceNotFoundException("Bạn cần đăng nhập để sử dụng tính năng này");
        }
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
        return user.getId();
    }
}
