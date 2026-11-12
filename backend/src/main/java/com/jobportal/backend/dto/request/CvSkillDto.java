package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CvSkillDto(
        @NotBlank(message = "Tên mục kỹ năng / chứng chỉ không được để trống")
        @Size(max = 255, message = "Tên mục tối đa 255 ký tự")
        String name,

        @Size(max = 255, message = "Mô tả / mức độ tối đa 255 ký tự")
        String level,

        @Size(max = 20, message = "Nhóm mục tối đa 20 ký tự")
        String category,

        Integer orderIndex
) {
}
