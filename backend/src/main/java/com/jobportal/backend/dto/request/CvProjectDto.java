package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.Size;

public record CvProjectDto(
        @Size(max = 200, message = "Tên dự án tối đa 200 ký tự")
        String name,

        @Size(max = 150, message = "Vai trò tối đa 150 ký tự")
        String role,

        @Size(max = 30, message = "Thời gian bắt đầu tối đa 30 ký tự")
        String startDate,

        @Size(max = 30, message = "Thời gian kết thúc tối đa 30 ký tự")
        String endDate,

        @Size(max = 4000, message = "Mô tả dự án tối đa 4000 ký tự")
        String description,

        @Size(max = 500, message = "Công nghệ tối đa 500 ký tự")
        String technologies,

        @Size(max = 500, message = "Liên kết dự án tối đa 500 ký tự")
        String link,

        Integer orderIndex
) {
}
