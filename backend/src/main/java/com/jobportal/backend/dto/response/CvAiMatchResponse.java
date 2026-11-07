package com.jobportal.backend.dto.response;

import java.util.List;

public record CvAiMatchResponse(
        Integer score,
        List<String> matchedSkills,
        List<String> missingSkills,
        String summary,
        String provider
) {
}
