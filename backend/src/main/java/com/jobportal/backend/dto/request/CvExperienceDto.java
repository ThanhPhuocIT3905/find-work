package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.Size;

public record CvExperienceDto(
        @Size(max = 150, message = "Tên công ty tối đa 150 ký tự")
        String company,

        @Size(max = 150, message = "Chức danh tối đa 150 ký tự")
        String position,

        @Size(max = 30, message = "Thời gian bắt đầu tối đa 30 ký tự")
        String startDate,

        @Size(max = 30, message = "Thời gian kết thúc tối đa 30 ký tự")
        String endDate,

        Boolean current,

        @Size(max = 4000, message = "Mô tả kinh nghiệm tối đa 4000 ký tự")
        String description,

        Integer orderIndex
) {
}
