package com.jobportal.backend.service;

import com.jobportal.backend.dto.response.CvAiAnalysisResponse;
import com.jobportal.backend.dto.response.CvAiMatchResponse;
import com.jobportal.backend.dto.response.AiStatusResponse;
import com.jobportal.backend.dto.response.AiTextResponse;
import com.jobportal.backend.dto.request.AiAnalyzeRequest;
import com.jobportal.backend.dto.request.AiCoverLetterRequest;
import com.jobportal.backend.dto.request.AiGenerateRequest;
import com.jobportal.backend.dto.request.AiImproveRequest;
import com.jobportal.backend.dto.request.AiMatchRequest;

import java.security.Principal;

public interface CvAiService {

    AiStatusResponse status();

    AiTextResponse generate(AiGenerateRequest request);

    AiTextResponse improve(AiImproveRequest request);

    CvAiAnalysisResponse analyze(AiAnalyzeRequest request, Principal principal);

    CvAiMatchResponse match(AiMatchRequest request, Principal principal);

    AiTextResponse coverLetter(AiCoverLetterRequest request, Principal principal);
}
