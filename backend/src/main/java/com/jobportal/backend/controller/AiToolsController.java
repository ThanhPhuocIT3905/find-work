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

/** Công cụ AI dành cho người tìm việc. */
@RestController
@RequestMapping("/api/tools")
@RequiredArgsConstructor
public class AiToolsController {

    private final AiToolsService aiToolsService;

    @PostMapping("/interview-coach/start")
    public ResponseEntity<AiToolResponses.InterviewSession> startInterview(
            @Valid @RequestBody AiToolRequests.StartInterview request,
            Principal principal) {
        return ResponseEntity.ok(aiToolsService.startInterview(request, principal));
    }

    @PostMapping("/interview-coach/evaluate")
    public ResponseEntity<AiToolResponses.InterviewEvaluation> evaluateAnswer(
            @Valid @RequestBody AiToolRequests.EvaluateAnswer request,
            Principal principal) {
        return ResponseEntity.ok(aiToolsService.evaluateAnswer(request, principal));
    }

    @PostMapping("/interview-coach/summary")
    public ResponseEntity<AiToolResponses.InterviewSummary> summarizeInterview(
            @Valid @RequestBody AiToolRequests.InterviewSummary request,
            Principal principal) {
        return ResponseEntity.ok(aiToolsService.summarizeInterview(request, principal));
    }

    @PostMapping("/skill-gap")
    public ResponseEntity<AiToolResponses.SkillGapResult> skillGap(
            @Valid @RequestBody AiToolRequests.SkillGap request,
            Principal principal) {
        return ResponseEntity.ok(aiToolsService.analyzeSkillGap(request, principal));
    }

    @PostMapping("/career-advisor")
    public ResponseEntity<AiToolResponses.CareerAdvisorResult> careerAdvisor(
            @Valid @RequestBody AiToolRequests.CareerAdvisor request,
            Principal principal) {
        return ResponseEntity.ok(aiToolsService.adviseCareer(request, principal));
    }

    @PostMapping("/learning-roadmap")
    public ResponseEntity<AiToolResponses.LearningRoadmapResult> learningRoadmap(
            @Valid @RequestBody AiToolRequests.LearningRoadmap request,
            Principal principal) {
        return ResponseEntity.ok(aiToolsService.buildRoadmap(request, principal));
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
