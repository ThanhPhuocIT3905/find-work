package com.jobportal.backend.dto.response;

import java.util.List;

public record CvAiAnalysisResponse(
        Integer score,
        List<String> strengths,
        List<String> missingKeywords,
        List<String> suggestions,
        String summary,
        String provider
) {
}
