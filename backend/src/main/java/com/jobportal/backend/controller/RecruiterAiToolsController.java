package com.jobportal.backend.controller;

import com.jobportal.backend.dto.ai.AiToolRequests;
import com.jobportal.backend.dto.ai.AiToolResponses;
import com.jobportal.backend.service.AiToolsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

/** Công cụ AI dành riêng cho nhà tuyển dụng. */
@RestController
@RequestMapping("/api/recruiter/tools")
@RequiredArgsConstructor
public class RecruiterAiToolsController {

    private final AiToolsService aiToolsService;

    @PostMapping("/job-description")
    public ResponseEntity<AiToolResponses.JobDescriptionResult> jobDescription(
            @Valid @RequestBody AiToolRequests.JobDescription request,
            Principal principal) {
        return ResponseEntity.ok(aiToolsService.generateJobDescription(request, principal));
    }

    @PostMapping("/candidate-screening")
    public ResponseEntity<AiToolResponses.CandidateScreeningResult> candidateScreening(
            @Valid @RequestBody AiToolRequests.CandidateScreening request,
            Principal principal) {
        return ResponseEntity.ok(aiToolsService.screenCandidates(request, principal));
    }

    @PostMapping("/talent-search")
    public ResponseEntity<AiToolResponses.TalentSearchResult> talentSearch(
            @Valid @RequestBody AiToolRequests.TalentSearch request,
            Principal principal) {
        return ResponseEntity.ok(aiToolsService.searchTalent(request, principal));
    }

    @PostMapping("/interview-questions")
    public ResponseEntity<AiToolResponses.InterviewQuestionSet> interviewQuestions(
            @Valid @RequestBody AiToolRequests.InterviewQuestions request,
            Principal principal) {
        return ResponseEntity.ok(aiToolsService.generateInterviewQuestions(request, principal));
    }

    @GetMapping("/history")
    public ResponseEntity<List<AiToolResponses.HistoryItem>> history(
            @RequestParam(required = false) String tool,
            Principal principal) {
        return ResponseEntity.ok(aiToolsService.history(tool, principal));
    }

    @GetMapping("/history/{id}")
    public ResponseEntity<AiToolResponses.HistoryDetail> historyDetail(
            @PathVariable UUID id,
            Principal principal) {
        return ResponseEntity.ok(aiToolsService.historyDetail(id, principal));
    }
}
