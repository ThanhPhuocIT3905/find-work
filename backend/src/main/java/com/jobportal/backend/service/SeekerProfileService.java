package com.jobportal.backend.service;

import com.jobportal.backend.dto.request.SeekerProfileRequest;
import com.jobportal.backend.dto.response.SeekerProfileResponse;

import java.security.Principal;
import java.util.UUID;

public interface SeekerProfileService {
    SeekerProfileResponse getProfile(Principal principal);
    SeekerProfileResponse createOrUpdateProfile(SeekerProfileRequest request, Principal principal);
    SeekerProfileResponse getProfileByUserId(UUID userId);
}
