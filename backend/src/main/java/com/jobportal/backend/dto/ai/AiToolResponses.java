package com.jobportal.backend.dto.ai;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Response DTO cho 8 công cụ AI mới. */
public final class AiToolResponses {

    private AiToolResponses() {
    }

    // ---------------------------------------------------------------- Interview

    public record InterviewQuestion(
            String id,
            String question,
            String intent,
            String suggestedAnswer,
            String category
    ) {
    }

    public record InterviewSession(
            UUID sessionId,
            String position,
            String language,
            List<InterviewQuestion> questions,
            String provider
    ) {
    }

    public record InterviewEvaluation(
            int score,
            List<String> strengths,
            List<String> improvements,
            String suggestion,
            String modelAnswer,
            String provider
    ) {
    }

    public record ImprovementAnswer(String question, String betterAnswer) {
    }

    public record InterviewSummary(
            int overallScore,
            int contentScore,
            int communicationScore,
            int problemSolvingScore,
            int fitScore,
            List<String> strengths,
            List<String> weaknesses,
            List<ImprovementAnswer> improvementAnswers,
            List<String> reviewTopics,
            String summary,
            String provider
    ) {
    }

    // ---------------------------------------------------------------- Skill gap

    public record SkillItem(
            String name,
            int currentLevel,
            int requiredLevel,
            String status,
            String evidence,
            String note
    ) {
    }

    public record SkillGapResult(
            UUID id,
            int score,
            String level,
            String targetPosition,
            List<SkillItem> skills,
            List<String> missing,
            List<String> strengths,
            List<String> suggestions,
            String summary,
            String provider
    ) {
    }

    // ------------------------------------------------------------ Career advisor

    public record MarketJob(
            UUID id,
            String title,
            String company,
            Integer salaryMin,
            Integer salaryMax
    ) {
    }

    public record MarketInfo(
            int jobCount,
            Integer salaryMin,
            Integer salaryMax,
            List<MarketJob> sampleJobs
    ) {
    }

    public record CareerRole(
            String title,
            int fit,
            List<String> requiredSkills,
            List<String> matchedSkills,
            List<String> missingSkills,
            String reason,
            String competition,
            String dailyWork,
            MarketInfo market
    ) {
    }

    public record CareerAdvisorResult(
            UUID id,
            List<CareerRole> roles,
            List<String> strengths,
            List<String> weaknesses,
            String summary,
            String provider
    ) {
    }

    // ---------------------------------------------------------- Learning roadmap

    public record RoadmapPhase(
            String title,
            int weeks,
            String focus,
            List<String> topics,
            String outcome
    ) {
    }

    public record LearningResource(String name, String platform) {
    }

    public record LearningRoadmapResult(
            UUID id,
            String title,
            int totalWeeks,
            List<RoadmapPhase> phases,
            List<LearningResource> resources,
            List<String> tips,
            String provider
    ) {
    }

    // --------------------------------------------------------- Job description

    public record JobDescriptionSections(
            String introduction,
            String description,
            List<String> responsibilities,
            List<String> requirements,
            List<String> requiredSkills,
            List<String> preferredSkills,
            List<String> benefits,
            String workingTime,
            String applicationProcess
    ) {
    }

    public record JobDescriptionResult(
            UUID id,
            String title,
            JobDescriptionSections sections,
            List<String> qualityWarnings,
            String provider
    ) {
    }

    // ------------------------------------------------------ Candidate screening

    public record ScreeningCandidate(
            UUID applicationId,
            UUID candidateId,
            String name,
            String email,
            String applicationStatus,
            Instant appliedAt,
            int score,
            List<String> matchedSkills,
            List<String> missingSkills,
            String experienceSummary,
            String reason,
            List<String> unverified
    ) {
    }

    public record CandidateScreeningResult(
            UUID id,
            UUID jobId,
            String jobTitle,
            List<ScreeningCandidate> candidates,
            String summary,
            String provider
    ) {
    }

    // ------------------------------------------------------------- Talent search

    public record TalentCandidate(
            UUID candidateId,
            String name,
            String title,
            List<String> skills,
            String location,
            Integer experienceYears,
            int score,
            List<String> matchedSkills,
            String reason
    ) {
    }

    public record TalentSearchCriteria(
            List<String> skills,
            String location,
            List<String> keywords
    ) {
    }

    public record TalentSearchResult(
            UUID id,
            TalentSearchCriteria criteria,
            List<TalentCandidate> candidates,
            String summary,
            String provider
    ) {
    }

    // ------------------------------------------------------- Interview questions

    public record QuestionItem(
            String question,
            String purpose,
            String goodAnswer,
            List<String> redFlags,
            String scoring,
            String followUp
    ) {
    }

    public record QuestionGroup(
            String type,
            List<QuestionItem> questions
    ) {
    }

    public record InterviewQuestionSet(
            UUID id,
            String title,
            List<QuestionGroup> groups,
            List<String> criteria,
            String provider
    ) {
    }

    // ------------------------------------------------------------------ History

    public record HistoryItem(
            UUID id,
            String tool,
            String title,
            Integer score,
            Instant createdAt
    ) {
    }

    public record HistoryDetail(
            UUID id,
            String tool,
            String title,
            Integer score,
            Instant createdAt,
            String payload
    ) {
    }
}
