package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.*;
import com.jobportal.backend.util.MediaUrls;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record CvResponse(
        UUID id,
        String name,
        String templateCode,
        String accentColor,
        String fontFamily,
        String targetPosition,
        String targetCategory,
        String language,
        String status,
        CvPersonalInfoResponse personalInfo,
        List<CvExperienceResponse> experiences,
        List<CvEducationResponse> educations,
        List<CvProjectResponse> projects,
        List<CvSkillResponse> skills,
        Instant createdAt,
        Instant updatedAt
) {
    public static CvResponse fromEntity(Cv cv) {
        return new CvResponse(
                cv.getId(),
                cv.getName(),
                cv.getTemplateCode(),
                cv.getAccentColor(),
                cv.getFontFamily(),
                cv.getTargetPosition(),
                cv.getTargetCategory(),
                cv.getLanguage(),
                cv.getStatus(),
                cv.getPersonalInfo() != null
                        ? CvPersonalInfoResponse.fromEntity(cv.getPersonalInfo())
                        : null,
                cv.getExperiences().stream().map(CvExperienceResponse::fromEntity).toList(),
                cv.getEducations().stream().map(CvEducationResponse::fromEntity).toList(),
                cv.getProjects().stream().map(CvProjectResponse::fromEntity).toList(),
                cv.getSkills().stream().map(CvSkillResponse::fromEntity).toList(),
                cv.getCreatedAt(),
                cv.getUpdatedAt()
        );
    }

    public record CvPersonalInfoResponse(
            String fullName,
            String email,
            String phone,
            String address,
            String avatarUrl,
            String linkedin,
            String website,
            String desiredPosition,
            String summary
    ) {
        public static CvPersonalInfoResponse fromEntity(CvPersonalInfo info) {
            return new CvPersonalInfoResponse(
                    info.getFullName(),
                    info.getEmail(),
                    info.getPhone(),
                    info.getAddress(),
                    MediaUrls.normalize(info.getAvatarUrl()),
                    info.getLinkedin(),
                    info.getWebsite(),
                    info.getDesiredPosition(),
                    info.getSummary()
            );
        }
    }

    public record CvExperienceResponse(
            UUID id,
            String company,
            String position,
            String startDate,
            String endDate,
            Boolean current,
            String description,
            Integer orderIndex
    ) {
        public static CvExperienceResponse fromEntity(CvExperience item) {
            return new CvExperienceResponse(
                    item.getId(),
                    item.getCompany(),
                    item.getPosition(),
                    item.getStartDate(),
                    item.getEndDate(),
                    item.getCurrent(),
                    item.getDescription(),
                    item.getOrderIndex()
            );
        }
    }

    public record CvEducationResponse(
            UUID id,
            String school,
            String degree,
            String major,
            String startDate,
            String endDate,
            String description,
            Integer orderIndex
    ) {
        public static CvEducationResponse fromEntity(CvEducation item) {
            return new CvEducationResponse(
                    item.getId(),
                    item.getSchool(),
                    item.getDegree(),
                    item.getMajor(),
                    item.getStartDate(),
                    item.getEndDate(),
                    item.getDescription(),
                    item.getOrderIndex()
            );
        }
    }

    public record CvProjectResponse(
            UUID id,
            String name,
            String role,
            String startDate,
            String endDate,
            String description,
            String technologies,
            String link,
            Integer orderIndex
    ) {
        public static CvProjectResponse fromEntity(CvProject item) {
            return new CvProjectResponse(
                    item.getId(),
                    item.getName(),
                    item.getRole(),
                    item.getStartDate(),
                    item.getEndDate(),
                    item.getDescription(),
                    item.getTechnologies(),
                    item.getLink(),
                    item.getOrderIndex()
            );
        }
    }

    public record CvSkillResponse(
            UUID id,
            String name,
            String level,
            String category,
            Integer orderIndex
    ) {
        public static CvSkillResponse fromEntity(CvSkill item) {
            return new CvSkillResponse(
                    item.getId(),
                    item.getName(),
                    item.getLevel(),
                    item.getCategory(),
                    item.getOrderIndex()
            );
        }
    }
}
