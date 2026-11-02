package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.SeekerProfileRequest;
import com.jobportal.backend.dto.response.SeekerProfileResponse;
import com.jobportal.backend.entity.SeekerProfile;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.repository.SeekerProfileRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.SeekerProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.Principal;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SeekerProfileServiceImpl implements SeekerProfileService {

    private final SeekerProfileRepository profileRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public SeekerProfileResponse getProfile(Principal principal) {
        User user = getUser(principal);
        SeekerProfile profile = profileRepository.findByUserId(user.getId())
                .orElseGet(() -> SeekerProfile.builder()
                        .user(user)
                        .fullName(user.getFullName())
                        .phone(user.getPhone())
                        .build());

        if (profile.getId() == null) {
            profile = profileRepository.save(profile);
        }

        return SeekerProfileResponse.fromEntity(profile);
    }

    @Override
    @Transactional
    public SeekerProfileResponse createOrUpdateProfile(SeekerProfileRequest request, Principal principal) {
        User user = getUser(principal);

        SeekerProfile profile = profileRepository.findByUserId(user.getId())
                .orElseGet(() -> SeekerProfile.builder().user(user).build());

        if (request.fullName() != null) profile.setFullName(request.fullName().trim());
        if (request.phone() != null) profile.setPhone(request.phone().trim());
        if (request.title() != null) profile.setTitle(request.title().trim());
        if (request.bio() != null) profile.setBio(request.bio());
        if (request.resumeUrl() != null) profile.setResumeUrl(request.resumeUrl().trim());
        if (request.skills() != null) profile.setSkills(request.skills());

        SeekerProfile saved = profileRepository.save(profile);
        return SeekerProfileResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public SeekerProfileResponse getProfileByUserId(UUID userId) {
        SeekerProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy hồ sơ ứng viên"));
        return SeekerProfileResponse.fromEntity(profile);
    }

    private User getUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalArgumentException("Người dùng không tồn tại"));
    }
}
