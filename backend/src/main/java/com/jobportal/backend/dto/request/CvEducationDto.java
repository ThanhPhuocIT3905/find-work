package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.Size;

public record CvEducationDto(
        @Size(max = 200, message = "Tên trường tối đa 200 ký tự")
        String school,

        @Size(max = 150, message = "Bằng cấp tối đa 150 ký tự")
        String degree,

        @Size(max = 150, message = "Chuyên ngành tối đa 150 ký tự")
        String major,

        @Size(max = 30, message = "Thời gian bắt đầu tối đa 30 ký tự")
        String startDate,

        @Size(max = 30, message = "Thời gian kết thúc tối đa 30 ký tự")
        String endDate,

        @Size(max = 2000, message = "Mô tả học vấn tối đa 2000 ký tự")
        String description,

        Integer orderIndex
) {
}
