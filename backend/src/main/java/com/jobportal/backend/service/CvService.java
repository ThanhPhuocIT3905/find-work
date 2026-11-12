package com.jobportal.backend.service;

import com.jobportal.backend.dto.request.CvRequest;
import com.jobportal.backend.dto.response.CvResponse;
import com.jobportal.backend.dto.response.CvSummaryResponse;
import com.jobportal.backend.dto.response.CvTemplateResponse;
import com.jobportal.backend.dto.response.CvVersionResponse;
import com.jobportal.backend.dto.response.FileUploadResponse;
import com.jobportal.backend.entity.User;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

public interface CvService {

    List<CvSummaryResponse> list(Principal principal);

    CvResponse get(UUID id, Principal principal);

    CvResponse create(CvRequest request, Principal principal);

    CvResponse update(UUID id, CvRequest request, Principal principal);

    void delete(UUID id, Principal principal);

    List<CvTemplateResponse> templates();

    List<CvVersionResponse> versions(UUID id, Principal principal);

    byte[] exportPdf(UUID id, Principal principal);

    FileUploadResponse syncToProfile(UUID id, Principal principal);

    FileUploadResponse exportPdfToStorage(UUID id, User owner);
}
