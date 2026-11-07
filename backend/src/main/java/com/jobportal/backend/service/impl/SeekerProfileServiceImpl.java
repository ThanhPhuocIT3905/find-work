package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.SeekerProfileRequest;
import com.jobportal.backend.dto.response.SeekerProfileResponse;
import com.jobportal.backend.entity.SeekerProfile;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.SeekerProfileRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.SeekerProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SeekerProfileServiceImpl implements SeekerProfileService {

    private final SeekerProfileRepository profileRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public SeekerProfileResponse getProfile(Principal principal) {
        User user = getUser(principal);
        SeekerProfile profile = profileRepository.findByUserId(user.getId())
                .orElseGet(() -> SeekerProfile.builder()
                        .user(user)
                        .fullName(user.getFullName())
                        .phone(user.getPhone())
                        .skills(new ArrayList<>())
                        .build());

        // Đảm bảo hồ sơ luôn tồn tại để ứng viên có thể cập nhật ngay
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

        if (request.fullName() != null) {
            String fullName = request.fullName().trim();
            profile.setFullName(fullName);
            if (StringUtils.hasText(fullName)) {
                user.setFullName(fullName);
            }
        }
        if (request.phone() != null) {
            String phone = request.phone().trim();
            profile.setPhone(StringUtils.hasText(phone) ? phone : null);
            user.setPhone(StringUtils.hasText(phone) ? phone : null);
        }
        if (request.title() != null) {
            profile.setTitle(StringUtils.hasText(request.title()) ? request.title().trim() : null);
        }
        if (request.bio() != null) {
            profile.setBio(StringUtils.hasText(request.bio()) ? request.bio().trim() : null);
        }
        if (request.resumeUrl() != null) {
            profile.setResumeUrl(StringUtils.hasText(request.resumeUrl()) ? request.resumeUrl().trim() : null);
        }
        if (request.skills() != null) {
            profile.setSkills(normalizeSkills(request.skills()));
        }

        userRepository.save(user);
        SeekerProfile saved = profileRepository.save(profile);
        return SeekerProfileResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public SeekerProfileResponse getProfileByUserId(UUID userId) {
        SeekerProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ ứng viên"));
        return SeekerProfileResponse.fromEntity(profile);
    }

    private List<String> normalizeSkills(List<String> skills) {
        if (skills == null) {
            return new ArrayList<>();
        }
        LinkedHashSet<String> unique = new LinkedHashSet<>();
        for (String skill : skills) {
            if (StringUtils.hasText(skill)) {
                unique.add(skill.trim());
            }
            if (unique.size() >= 30) {
                break;
            }
        }
        return new ArrayList<>(unique);
    }

    private User getUser(Principal principal) {
        if (principal == null) {
            throw new ResourceNotFoundException("Người dùng không tồn tại");
        }
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
    }
}
