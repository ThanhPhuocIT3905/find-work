package com.jobportal.backend.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CvRequest(
        @NotBlank(message = "Tên CV không được để trống")
        @Size(max = 150, message = "Tên CV tối đa 150 ký tự")
        String name,

        @Size(max = 50, message = "Mã mẫu CV tối đa 50 ký tự")
        String templateCode,

        @Size(max = 20, message = "Màu chủ đạo tối đa 20 ký tự")
        String accentColor,

        @Size(max = 50, message = "Font chữ tối đa 50 ký tự")
        String fontFamily,

        @Size(max = 150, message = "Vị trí ứng tuyển tối đa 150 ký tự")
        String targetPosition,

        @Size(max = 100, message = "Ngành nghề tối đa 100 ký tự")
        String targetCategory,

        @Size(max = 20, message = "Ngôn ngữ tối đa 20 ký tự")
        String language,

        @Valid
        CvPersonalInfoDto personalInfo,

        @Valid
        List<CvExperienceDto> experiences,

        @Valid
        List<CvEducationDto> educations,

        @Valid
        List<CvProjectDto> projects,

        @Valid
        List<CvSkillDto> skills
) {
}
