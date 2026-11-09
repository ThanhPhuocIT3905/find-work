package com.jobportal.backend.controller;

import com.jobportal.backend.dto.request.CoverLetterCreateRequest;
import com.jobportal.backend.dto.request.CoverLetterUpdateRequest;
import com.jobportal.backend.dto.response.CoverLetterResponse;
import com.jobportal.backend.service.CoverLetterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.UUID;

@RestController
@RequestMapping("/api/candidate/cover-letters")
@RequiredArgsConstructor
public class CoverLetterController {

    private final CoverLetterService coverLetterService;

    @PostMapping
    public ResponseEntity<CoverLetterResponse> createCoverLetter(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CoverLetterCreateRequest request) {

        UUID userId = UUID.fromString(userDetails.getUsername());
        CoverLetterResponse response = coverLetterService.createCoverLetter(userId, request);

        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.id())
                .toUri();

        return ResponseEntity.created(location).body(response);
    }

    @GetMapping
    public ResponseEntity<Page<CoverLetterResponse>> getCoverLetters(
            @AuthenticationPrincipal UserDetails userDetails,
            Pageable pageable,
            @RequestParam(required = false) String keyword) {

        UUID userId = UUID.fromString(userDetails.getUsername());
        Pageable sorted = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(),
                Sort.by(Sort.Direction.DESC, "updatedAt"));
        Page<CoverLetterResponse> page = coverLetterService.getCoverLetters(userId, sorted, keyword);
        return ResponseEntity.ok(page);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CoverLetterResponse> getCoverLetter(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable UUID id) {

        UUID userId = UUID.fromString(userDetails.getUsername());
        CoverLetterResponse response = coverLetterService.getCoverLetter(id, userId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CoverLetterResponse> updateCoverLetter(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable UUID id,
            @Valid @RequestBody CoverLetterUpdateRequest request) {

        UUID userId = UUID.fromString(userDetails.getUsername());
        CoverLetterResponse response = coverLetterService.updateCoverLetter(id, userId, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCoverLetter(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable UUID id) {

        UUID userId = UUID.fromString(userDetails.getUsername());
        coverLetterService.deleteCoverLetter(id, userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/duplicate")
    public ResponseEntity<CoverLetterResponse> duplicateCoverLetter(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable UUID id) {

        UUID userId = UUID.fromString(userDetails.getUsername());
        CoverLetterResponse response = coverLetterService.duplicateCoverLetter(id, userId);
        return ResponseEntity.ok(response);
    }
}
