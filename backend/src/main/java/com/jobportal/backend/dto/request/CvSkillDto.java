package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CvSkillDto(
        @NotBlank(message = "Tên kỹ năng không được để trống")
        @Size(max = 100, message = "Tên kỹ năng tối đa 100 ký tự")
        String name,

        @Size(max = 50, message = "Mức độ tối đa 50 ký tự")
        String level,

        @Size(max = 20, message = "Nhóm kỹ năng tối đa 20 ký tự")
        String category,

        Integer orderIndex
) {
}
