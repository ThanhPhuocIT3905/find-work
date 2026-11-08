package com.jobportal.backend.service;

import com.jobportal.backend.dto.ai.AiToolRequests;
import com.jobportal.backend.dto.ai.AiToolResponses;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

public interface AiToolsService {

    // Người tìm việc
    AiToolResponses.InterviewSession startInterview(AiToolRequests.StartInterview request, Principal principal);

    AiToolResponses.InterviewEvaluation evaluateAnswer(AiToolRequests.EvaluateAnswer request, Principal principal);

    AiToolResponses.InterviewSummary summarizeInterview(AiToolRequests.InterviewSummary request, Principal principal);

    AiToolResponses.SkillGapResult analyzeSkillGap(AiToolRequests.SkillGap request, Principal principal);

    AiToolResponses.CareerAdvisorResult adviseCareer(AiToolRequests.CareerAdvisor request, Principal principal);

    AiToolResponses.LearningRoadmapResult buildRoadmap(AiToolRequests.LearningRoadmap request, Principal principal);

    // Nhà tuyển dụng
    AiToolResponses.JobDescriptionResult generateJobDescription(
            AiToolRequests.JobDescription request, Principal principal);

    AiToolResponses.CandidateScreeningResult screenCandidates(
            AiToolRequests.CandidateScreening request, Principal principal);

    AiToolResponses.TalentSearchResult searchTalent(
            AiToolRequests.TalentSearch request, Principal principal);

    AiToolResponses.InterviewQuestionSet generateInterviewQuestions(
            AiToolRequests.InterviewQuestions request, Principal principal);

    // Lịch sử
    List<AiToolResponses.HistoryItem> history(String tool, Principal principal);

    AiToolResponses.HistoryDetail historyDetail(UUID id, Principal principal);
}
